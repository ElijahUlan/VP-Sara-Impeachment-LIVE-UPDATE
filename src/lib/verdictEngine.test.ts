import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectVerdictSignal,
  evaluateVerdictSnapshot,
  isRelevantToSaraImpeachment,
  shouldShowCountdown,
  type RawSourceReport,
} from './verdictEngine';
import { parseRssOrAtomXml, sanitizeHttpUrl } from './rssParser';
import { computeCountdown, formatPhilippineDateTime } from './time';
import { MONITORED_SOURCES } from './verdictData';
import type { SourceCheckStatus } from './types';

function makeHealthySources(nowIso: string): SourceCheckStatus[] {
  return MONITORED_SOURCES.map((s) => ({
    id: s.id,
    priority: s.priority,
    name: s.name,
    shortName: s.shortName,
    tier: s.tier,
    tierLabel: s.tierLabel,
    homepageUrl: s.homepageUrl,
    description: s.description,
    status: 'ok',
    itemsFound: 2,
    lastCheckedAt: nowIso,
    via: 'direct',
  }));
}

test('rejects speculative and hypothetical headlines from triggering a verdict', () => {
  const speculativeHeadlines = [
    'Senate could convict VP Sara Duterte in Thursday impeachment vote',
    'What happens if Sara Duterte is convicted by the Senate?',
    'Ahead of verdict: Sara Duterte camp braces for Senate vote',
    'Analysts say Senate may acquit Sara Duterte on unexplained wealth charge',
    'LIVE UPDATES: Senate impeachment trial of VP Sara Duterte',
    'Groups urge Senate to convict Sara Duterte',
    'Will the Senate delay Sara Duterte impeachment verdict?',
  ];

  for (const headline of speculativeHeadlines) {
    assert.equal(
      detectVerdictSignal(headline),
      null,
      `Expected null signal for speculative headline: "${headline}"`,
    );
  }
});

test('detects unambiguous verdict headlines accurately without confusing not guilty with guilty', () => {
  assert.equal(
    detectVerdictSignal('Senate votes to convict Vice President Sara Duterte'),
    'CONVICTED',
  );
  assert.equal(
    detectVerdictSignal('Senate finds Sara Duterte not guilty in impeachment trial'),
    'ACQUITTED',
  );
  assert.equal(
    detectVerdictSignal('Senate acquits VP Sara Duterte in historic impeachment trial'),
    'ACQUITTED',
  );
  assert.equal(
    detectVerdictSignal('Senate postpones impeachment verdict on Sara Duterte'),
    'VERDICT_DELAYED',
  );
});

test('never flips verdict from a single non-official newsroom report alone', () => {
  const nowIso = '2026-12-17T16:00:00+08:00';
  const singleReport: RawSourceReport[] = [
    {
      id: 'r1',
      title: 'Senate votes to convict VP Sara Duterte',
      summary: 'Breaking report from Senate floor.',
      link: 'https://www.rappler.com/nation/test-single',
      publishedAt: '2026-12-17T15:55:00+08:00',
      sourceId: 'rappler',
      sourceName: 'Rappler',
      sourceTier: 3,
    },
  ];

  const snapshot = evaluateVerdictSnapshot({
    rawReports: singleReport,
    sourceChecks: makeHealthySources(nowIso),
    nowIso,
  });

  assert.equal(snapshot.verdictState, 'AWAITING_VERDICT');
  assert.equal(snapshot.liveReports[0].classification, 'developing');
});

test('confirms CONVICTED when two independent reliable sources corroborate the outcome', () => {
  const nowIso = '2026-12-17T16:10:00+08:00';
  const corroboratedReports: RawSourceReport[] = [
    {
      id: 'r1',
      title: 'Senate votes to convict VP Sara Duterte in impeachment trial',
      summary: 'Two-thirds threshold reached.',
      link: 'https://www.gmanetwork.com/news/test-convict',
      publishedAt: '2026-12-17T16:05:00+08:00',
      sourceId: 'gma',
      sourceName: 'GMA News Online',
      sourceTier: 3,
    },
    {
      id: 'r2',
      title: 'Sara Duterte convicted by the Senate in impeachment trial',
      summary: 'Roll call voting concluded.',
      link: 'https://www.abs-cbn.com/news/test-convict',
      publishedAt: '2026-12-17T16:06:00+08:00',
      sourceId: 'abs_cbn',
      sourceName: 'ABS-CBN News',
      sourceTier: 3,
    },
  ];

  const snapshot = evaluateVerdictSnapshot({
    rawReports: corroboratedReports,
    sourceChecks: makeHealthySources(nowIso),
    nowIso,
  });

  assert.equal(snapshot.verdictState, 'CONVICTED');
  assert.equal(snapshot.votingPhase, 'COMPLETED');
  assert.equal(shouldShowCountdown(snapshot), false);
  assert.equal(snapshot.conflictAlert.active, false);
});

test('detects conflicting verdict claims, warns user, and retains AWAITING_VERDICT', () => {
  const nowIso = '2026-12-17T16:15:00+08:00';
  const conflictingReports: RawSourceReport[] = [
    {
      id: 'c1',
      title: 'Senate votes to convict VP Sara Duterte',
      summary: 'Initial flash report.',
      link: 'https://www.gmanetwork.com/news/conflict-1',
      publishedAt: '2026-12-17T16:10:00+08:00',
      sourceId: 'gma',
      sourceName: 'GMA News Online',
      sourceTier: 3,
    },
    {
      id: 'c2',
      title: 'Senate votes to acquit VP Sara Duterte',
      summary: 'Contradictory flash report.',
      link: 'https://www.abs-cbn.com/news/conflict-2',
      publishedAt: '2026-12-17T16:11:00+08:00',
      sourceId: 'abs_cbn',
      sourceName: 'ABS-CBN News',
      sourceTier: 3,
    },
  ];

  const snapshot = evaluateVerdictSnapshot({
    rawReports: conflictingReports,
    sourceChecks: makeHealthySources(nowIso),
    nowIso,
  });

  assert.equal(snapshot.verdictState, 'AWAITING_VERDICT');
  assert.equal(snapshot.conflictAlert.active, true);
  assert.equal(snapshot.conflictAlert.conflictingSources.length, 2);
  assert.equal(snapshot.liveReports[0].classification, 'unverified_conflict');
  assert.equal(snapshot.liveReports[1].classification, 'unverified_conflict');
});

test('retains last confirmed status when all external feed fetches fail', () => {
  const nowIso = '2026-12-16T18:00:00+08:00';
  const failedSources: SourceCheckStatus[] = MONITORED_SOURCES.map((s) => ({
    id: s.id,
    priority: s.priority,
    name: s.name,
    shortName: s.shortName,
    tier: s.tier,
    tierLabel: s.tierLabel,
    homepageUrl: s.homepageUrl,
    description: s.description,
    status: 'unavailable',
    itemsFound: 0,
    lastCheckedAt: nowIso,
    via: 'none',
  }));

  const snapshot = evaluateVerdictSnapshot({
    rawReports: [],
    sourceChecks: failedSources,
    nowIso,
  });

  assert.equal(snapshot.verdictState, 'AWAITING_VERDICT');
  assert.equal(snapshot.verificationHealthy, false);
  assert.equal(snapshot.lastCheckedAtIso, nowIso);
  assert.ok(snapshot.verificationNotice?.includes('Retaining the last confirmed status'));
});

test('hides countdown automatically when voting starts or verdict is finalized', () => {
  assert.equal(
    shouldShowCountdown({
      verdictState: 'AWAITING_VERDICT',
      votingPhase: 'NOT_STARTED',
      scheduledVoteIso: '2026-12-17T13:00:00+08:00',
    }),
    true,
  );
  assert.equal(
    shouldShowCountdown({
      verdictState: 'AWAITING_VERDICT',
      votingPhase: 'IN_PROGRESS',
      scheduledVoteIso: '2026-12-17T13:00:00+08:00',
    }),
    false,
  );
  assert.equal(
    shouldShowCountdown({
      verdictState: 'ACQUITTED',
      votingPhase: 'COMPLETED',
      scheduledVoteIso: '2026-12-17T13:00:00+08:00',
    }),
    false,
  );
});

test('RSS parser strips HTML, decodes entities, extracts source URL, and rejects dangerous URL schemes', () => {
  const xml = `
    <rss version="2.0">
      <channel>
        <item>
          <title><![CDATA[Senate holds closing arguments in <b>Sara Duterte</b> &amp; impeachment trial]]></title>
          <link>https://www.pna.gov.ph/articles/12345</link>
          <pubDate>Wed, 16 Dec 2026 07:00:00 GMT</pubDate>
          <description>&lt;p&gt;Trial Day 50 wraps up.&lt;/p&gt;</description>
          <source url="https://www.pna.gov.ph">Philippine News Agency</source>
        </item>
        <item>
          <title>Malicious link item</title>
          <link>javascript:alert(1)</link>
          <pubDate>Wed, 16 Dec 2026 07:00:00 GMT</pubDate>
        </item>
      </channel>
    </rss>
  `;

  const parsed = parseRssOrAtomXml(xml);
  assert.equal(parsed.length, 1);
  assert.equal(
    parsed[0].title,
    'Senate holds closing arguments in Sara Duterte & impeachment trial',
  );
  assert.equal(parsed[0].summary, 'Trial Day 50 wraps up.');
  assert.equal(parsed[0].sourceUrl, 'https://www.pna.gov.ph/');
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeHttpUrl('data:text/html,hi'), null);
  assert.equal(
    isRelevantToSaraImpeachment(parsed[0].title, parsed[0].summary),
    true,
  );
  assert.equal(
    isRelevantToSaraImpeachment(
      'Palace: House should probe Toby Tiangco checks claim',
      'Mentions Sara Duterte impeachment in passing.',
    ),
    false,
  );
});

test('formats Philippine Time (UTC+8) and computes countdown accurately', () => {
  const formatted = formatPhilippineDateTime('2026-12-17T05:00:00.000Z');
  assert.ok(formatted.includes('December 17, 2026'));
  assert.ok(formatted.includes('1:00'));
  assert.ok(formatted.includes('PHT'));

  const cd = computeCountdown(
    '2026-12-17T13:00:00+08:00',
    new Date('2026-12-16T13:00:00+08:00'),
  );
  assert.equal(cd.isExpired, false);
  assert.equal(cd.days, 1);
  assert.equal(cd.hours, 0);
});
