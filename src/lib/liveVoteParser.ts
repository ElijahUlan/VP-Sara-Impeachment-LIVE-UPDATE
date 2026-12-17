import { SENATORS } from '../data/senatorsData';
import type { SenatorVote } from './types';
import { formatPhilippineDateTime } from './time';

export interface LiveCenterPost {
  id: string;
  title: string;
  summary: string;
}

export interface ParsedFinalTally {
  guilty: number;
  notGuilty: number;
  mistrial: number;
}

function parseWordOrInt(token: string): number {
  const words: Record<string, number> = {
    zero: 0,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
  };
  const lower = token.toLowerCase();
  if (lower in words) return words[lower];
  const n = Number.parseInt(lower, 10);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Extracts a reported overall roll-call tally (e.g. "15 senators voting to convict,
 * four voting to acquit and one abstaining") from Philstar live-blog posts.
 */
export function extractFinalTallyFromPosts(
  posts: LiveCenterPost[],
): ParsedFinalTally | null {
  for (const post of posts) {
    const text = `${post.title} ${post.summary}`;
    const fullMatch =
      /(\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten)\s+senators?\s+voting\s+to\s+convict,\s*(\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten)\s+voting\s+to\s+acquit(?:\s+and\s+(\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten)\s+abstaining)?/i.exec(
        text,
      );
    if (fullMatch) {
      const guilty = parseWordOrInt(fullMatch[1]);
      const acquit = parseWordOrInt(fullMatch[2]);
      const abstain = fullMatch[3] ? parseWordOrInt(fullMatch[3]) : 0;
      return {
        guilty,
        notGuilty: acquit + abstain,
        mistrial: abstain,
      };
    }
  }
  return null;
}

const PHILSTAR_LIVE_URL =
  'https://www.philstar.com/headlines/2026/12/17/2577321/live-coverage-verdict-sara-dutertes-impeachment-trial';

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/gi, "'")
    .replace(/&rdquo;|&ldquo;/gi, '"')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ' '));
}

/**
 * Parses server-rendered Norkon Live Center HTML posts from Philstar's live blog.
 */
export function parsePhilstarLiveCenterHtml(html: string): LiveCenterPost[] {
  const posts: LiveCenterPost[] = [];
  const blockRegex =
    /<div class="ncpost-container" data-ncpost-id="(\d+)">([\s\S]*?)(?=<div class="ncpost-list-post">|<\/div><\/div><\/div>\s*<script|$)/g;

  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(html)) !== null) {
    const id = match[1];
    const body = match[2];

    const titleMatch = /<div class="ncpost-title[^"]*">([\s\S]*?)<\/div>/i.exec(
      body,
    );
    const contentMatch = /<div class="ncpost-content">([\s\S]*?)<\/div>/i.exec(
      body,
    );

    const title = titleMatch ? stripTags(titleMatch[1]) : '';
    const summary = contentMatch ? stripTags(contentMatch[1]) : '';

    if (!title && !summary) continue;
    posts.push({
      id,
      title: title || summary.slice(0, 110),
      summary: summary || title,
    });
  }

  return posts;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectPostVoteType(text: string): SenatorVote['vote'] | null {
  if (/\b(continuing objection|dissenting vote|asked only to decide)\b/i.test(text)) {
    return null;
  }

  if (/\b(votes?\s+for\s+a?\s*mistrial|voted\s+for\s+a?\s*mistrial|i\s+vote\s+for\s+a?\s*mistrial)\b/i.test(text)) {
    return 'MISTRIAL';
  }
  if (
    /\b(votes?\s+to\s+acquit|votes?\s+not\s+guilty|voted\s+not\s+guilty|votes?\s+against\s+conviction)\b/i.test(
      text,
    )
  ) {
    return 'NOT_GUILTY';
  }
  if (
    /\b(votes?\s+to\s+convict|votes?\s+guilty|voted\s+guilty|casts?\s+guilty\s+vote)\b/i.test(
      text,
    )
  ) {
    return 'GUILTY';
  }
  if (/\b(votes?\s+to\s+abstain|abstains?|abstained)\b/i.test(text)) {
    return 'ABSTAIN';
  }
  return null;
}

function matchesSenatorInText(
  normalizedText: string,
  senator: (typeof SENATORS)[number],
  allowUniqueFirstName = false,
): boolean {
  const full = normalizeText(senator.fullName);
  const short = normalizeText(senator.shortName);
  const surname = normalizeText(senator.surname);

  if (normalizedText.includes(full) || normalizedText.includes(short)) {
    return true;
  }

  // Avoid surname-only ambiguity for shared surnames (Cayetano, Tulfo, Villar)
  const sharedSurnames = new Set(['cayetano', 'tulfo', 'villar']);
  if (sharedSurnames.has(surname)) {
    const firstToken = full.split(' ')[0];
    if (
      normalizedText.includes(surname) &&
      normalizedText.includes(firstToken)
    ) {
      return true;
    }
    if (allowUniqueFirstName && firstToken.length >= 3) {
      return new RegExp(`\\b${firstToken}\\b`).test(normalizedText);
    }
    return false;
  }

  if (new RegExp(`\\b${surname}\\b`).test(normalizedText)) {
    return true;
  }

  if (allowUniqueFirstName) {
    const firstToken = full.split(' ')[0];
    const shortFirst = short.split(' ')[0];
    if (
      firstToken.length >= 3 &&
      new RegExp(`\\b${firstToken}\\b`).test(normalizedText)
    ) {
      return true;
    }
    if (
      shortFirst.length >= 3 &&
      new RegExp(`\\b${shortFirst}\\b`).test(normalizedText)
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Extracts individual senator votes from Philstar live-blog posts and merges
 * them with any previously confirmed votes so earlier roll-call votes persist.
 */
export function mergeSenatorVotesFromPosts(
  posts: LiveCenterPost[],
  existingVotes: SenatorVote[],
  nowIso: string,
): SenatorVote[] {
  const bySenator = new Map<string, SenatorVote>();
  for (const vote of existingVotes) {
    bySenator.set(normalizeText(vote.senatorName), vote);
  }

  const recordedAtPht = formatPhilippineDateTime(nowIso);

  // Process oldest to newest so newer posts win if a senator's entry is updated
  for (const post of [...posts].reverse()) {
    const combined = `${post.title} ${post.summary}`.trim();
    const detectedVote = detectPostVoteType(combined);
    if (!detectedVote) continue;

    const normalizedHeadline = normalizeText(
      post.title || post.summary.slice(0, 140),
    );
    const matchedSenators = SENATORS.filter((s) =>
      matchesSenatorInText(normalizedHeadline, s, true),
    );

    // Fall back to full combined text only if headline didn't name a senator
    const targets =
      matchedSenators.length === 1
        ? matchedSenators
        : SENATORS.filter((s) => matchesSenatorInText(normalizeText(combined), s));

    // Only record when a single senator is unambiguously identified
    if (targets.length !== 1) continue;

    const senator = targets[0];
    const key = normalizeText(senator.fullName);
    const existing = bySenator.get(key);
    bySenator.set(key, {
      senatorName: senator.fullName,
      vote: detectedVote,
      recordedAtPht: existing?.recordedAtPht ?? recordedAtPht,
      sourceName: 'Philstar.com',
      sourceUrl: PHILSTAR_LIVE_URL,
    });
  }

  return Array.from(bySenator.values());
}
