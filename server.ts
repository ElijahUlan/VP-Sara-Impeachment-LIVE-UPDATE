import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { MONITORED_SOURCES, createBaselineSnapshot } from './src/lib/verdictData';
import { parseRssOrAtomXml } from './src/lib/rssParser';
import {
  evaluateVerdictSnapshot,
  isRelevantToSaraImpeachment,
  type RawSourceReport,
} from './src/lib/verdictEngine';
import type {
  SenatorVote,
  SourceCheckStatus,
  SourceDefinition,
  VerdictSnapshot,
} from './src/lib/types';
import {
  extractFinalTallyFromPosts,
  mergeSenatorVotesFromPosts,
  parsePhilstarLiveCenterHtml,
  type ParsedFinalTally,
} from './src/lib/liveVoteParser';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const CACHE_TTL_MS = 35_000;
const MANUAL_REFRESH_COOLDOWN_MS = 10_000;
const FETCH_TIMEOUT_MS = 6_500;

const USER_AGENT =
  'HasSaraBeenImpeachedTracker/1.0 (+https://web.senate.gov.ph; Philippine Public Interest Monitor)';

const PHILSTAR_LIVE_CENTER_URL =
  'https://livecenter.norkon.net/frame/philstarkey/99988/default';

let cachedSnapshot: VerdictSnapshot = createBaselineSnapshot(
  new Date().toISOString(),
);
let confirmedSenatorVotes: SenatorVote[] = [...cachedSnapshot.senatorVotes];
let latestReportedTally: ParsedFinalTally | null = null;
let lastConfirmedSnapshot: VerdictSnapshot | null = cachedSnapshot;
let lastFetchCompletedAt = 0;
let inflightRefresh: Promise<VerdictSnapshot> | null = null;

function buildGoogleNewsRssUrl(query: string): string {
  const encoded = encodeURIComponent(query);
  return `https://news.google.com/rss/search?q=${encoded}&hl=en-PH&gl=PH&ceid=PH:en`;
}

async function fetchXmlText(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.5',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!response.ok) {
      return null;
    }

    const text = await response.text();
    if (!text || text.length < 40) {
      return null;
    }
    return text;
  } catch {
    return null;
  }
}

function matchesSourceDomain(
  candidateUrl: string | null | undefined,
  expectedDomain: string,
): boolean {
  if (!candidateUrl) return false;
  try {
    const host = new URL(candidateUrl).hostname.toLowerCase();
    const target = expectedDomain.toLowerCase();
    return host === target || host.endsWith(`.${target}`);
  } catch {
    return false;
  }
}

function cleanNewsTitle(rawTitle: string): string {
  return rawTitle
    .replace(
      /\s+[-–—]\s+(ABS-CBN(\s+News)?|GMA\s+News(\s+Online)?|GMA\s+Network|Rappler|Philstar\.com|The\s+Philippine\s+Star|Philippine\s+News\s+Agency|PNA|Senate\s+of\s+the\s+Philippines|Supreme\s+Court\s+of\s+the\s+Philippines)\s*$/i,
      '',
    )
    .trim();
}

async function fetchSourceReports(
  source: SourceDefinition,
  nowIso: string,
): Promise<{
  check: SourceCheckStatus;
  reports: RawSourceReport[];
}> {
  const collected: RawSourceReport[] = [];
  let via: SourceCheckStatus['via'] = 'none';
  let reachable = false;

  // 1. Try official/direct RSS endpoints first when configured
  for (const feedUrl of source.feedUrls) {
    const xml = await fetchXmlText(feedUrl);
    if (!xml) continue;

    const entries = parseRssOrAtomXml(xml);
    if (entries.length > 0) {
      reachable = true;
      via = 'direct';
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const cleanTitle = cleanNewsTitle(entry.title);
        if (!isRelevantToSaraImpeachment(cleanTitle, entry.summary)) {
          continue;
        }
        collected.push({
          id: `${source.id}-direct-${i}-${Buffer.from(entry.link).toString('base64url').slice(0, 16)}`,
          title: cleanTitle,
          summary: entry.summary,
          link: entry.link,
          publishedAt: entry.publishedAt,
          sourceId: source.id,
          sourceName: source.name,
          sourceTier: source.tier,
        });
      }
      break;
    }
  }

  // 1b. Fetch Philstar Norkon Live Center HTML for live-blog updates & roll-call votes
  if (source.id === 'philstar') {
    const liveHtml = await fetchXmlText(PHILSTAR_LIVE_CENTER_URL);
    if (liveHtml) {
      const posts = parsePhilstarLiveCenterHtml(liveHtml);
      if (posts.length > 0) {
        reachable = true;
        via = 'direct';
        confirmedSenatorVotes = mergeSenatorVotesFromPosts(
          posts,
          confirmedSenatorVotes,
          nowIso,
        );
        const parsedTally = extractFinalTallyFromPosts(posts);
        if (parsedTally) {
          latestReportedTally = parsedTally;
        }
        for (let i = 0; i < Math.min(posts.length, 10); i++) {
          const post = posts[i];
          collected.push({
            id: `philstar-live-${post.id}`,
            title: post.title,
            summary: post.summary,
            link: source.homepageUrl,
            publishedAt: nowIso,
            sourceId: source.id,
            sourceName: source.name,
            sourceTier: source.tier,
          });
        }
      }
    }
  }

  // 2. Fallback / supplement via site-scoped Google News RSS for targeted impeachment queries.
  // Strictly verifies the RSS <source url> domain matches the monitored institution/newsroom
  // so third-party outlets are never misattributed to the Senate or Supreme Court.
  if (collected.length === 0) {
    const gnewsUrl = buildGoogleNewsRssUrl(source.googleNewsQuery);
    const xml = await fetchXmlText(gnewsUrl);
    if (xml) {
      const entries = parseRssOrAtomXml(xml);
      reachable = true;
      if (via === 'none') {
        via = 'google_news_rss';
      }
      for (let i = 0; i < Math.min(entries.length, 12); i++) {
        const entry = entries[i];
        if (!matchesSourceDomain(entry.sourceUrl, source.domain)) {
          continue;
        }
        const cleanTitle = cleanNewsTitle(entry.title);
        if (!isRelevantToSaraImpeachment(cleanTitle, entry.summary)) {
          continue;
        }
        collected.push({
          id: `${source.id}-gn-${i}-${Buffer.from(entry.link).toString('base64url').slice(0, 16)}`,
          title: cleanTitle,
          summary: entry.summary,
          link: entry.link,
          publishedAt: entry.publishedAt,
          sourceId: source.id,
          sourceName: source.name,
          sourceTier: source.tier,
        });
      }
    }
  }

  const check: SourceCheckStatus = {
    id: source.id,
    priority: source.priority,
    name: source.name,
    shortName: source.shortName,
    tier: source.tier,
    tierLabel: source.tierLabel,
    homepageUrl: source.homepageUrl,
    description: source.description,
    status: reachable ? 'ok' : 'unavailable',
    itemsFound: collected.length,
    lastCheckedAt: nowIso,
    via,
  };

  return { check, reports: collected };
}

async function performLiveRefresh(): Promise<VerdictSnapshot> {
  const nowIso = new Date().toISOString();

  const results = await Promise.all(
    MONITORED_SOURCES.map((source) => fetchSourceReports(source, nowIso)),
  );

  const sourceChecks = results
    .map((r) => r.check)
    .sort((a, b) => a.priority - b.priority);
  const rawReports = results.flatMap((r) => r.reports);

  const evaluated = evaluateVerdictSnapshot({
    rawReports,
    sourceChecks,
    previousConfirmed: lastConfirmedSnapshot,
    nowIso,
    senatorVotes: confirmedSenatorVotes,
    reportedTally: latestReportedTally,
  });

  cachedSnapshot = evaluated;
  if (evaluated.verificationHealthy && !evaluated.conflictAlert.active) {
    lastConfirmedSnapshot = evaluated;
  }
  lastFetchCompletedAt = Date.now();
  return evaluated;
}

async function getVerdictStatus(forceRefresh: boolean): Promise<VerdictSnapshot> {
  const now = Date.now();
  const age = now - lastFetchCompletedAt;

  const shouldRefresh =
    lastFetchCompletedAt === 0 ||
    age >= CACHE_TTL_MS ||
    (forceRefresh && age >= MANUAL_REFRESH_COOLDOWN_MS);

  if (!shouldRefresh) {
    return cachedSnapshot;
  }

  if (!inflightRefresh) {
    inflightRefresh = performLiveRefresh().finally(() => {
      inflightRefresh = null;
    });
  }

  return inflightRefresh;
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/status', async (req, res) => {
    try {
      const forceRefresh = req.query.refresh === '1';
      const snapshot = await getVerdictStatus(forceRefresh);
      res.setHeader('Cache-Control', 'no-store, max-age=0');
      res.json(snapshot);
    } catch {
      res.status(200).json({
        ...cachedSnapshot,
        lastCheckedAtIso: new Date().toISOString(),
        verificationHealthy: false,
        verificationNotice:
          'Temporary verification issue on the server. Retaining the last confirmed status.',
      });
    }
  });

  app.get('/api/sources', (_req, res) => {
    res.json({
      sources: MONITORED_SOURCES.map((s) => ({
        id: s.id,
        priority: s.priority,
        name: s.name,
        shortName: s.shortName,
        tier: s.tier,
        tierLabel: s.tierLabel,
        homepageUrl: s.homepageUrl,
        description: s.description,
      })),
    });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
    // Warm the cache in the background without blocking startup
    void getVerdictStatus(false);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
