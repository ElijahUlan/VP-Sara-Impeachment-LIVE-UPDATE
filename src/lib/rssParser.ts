export interface ParsedFeedEntry {
  title: string;
  link: string;
  publishedAt: string;
  summary: string;
  sourceUrl?: string | null;
  sourceTitle?: string;
}

const NAMED_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&ndash;': '–',
  '&mdash;': '—',
  '&lsquo;': '‘',
  '&rsquo;': '’',
  '&ldquo;': '“',
  '&rdquo;': '”',
};

/**
 * Validates that a URL uses strictly http: or https: to prevent javascript:/data: injection.
 */
export function sanitizeHttpUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Decodes common XML/HTML entities and strips HTML markup into clean plain text.
 */
export function stripHtmlAndDecode(input: string): string {
  if (!input) return '';
  let text = input.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');

  text = text.replace(/&#(\d+);/g, (_match, dec: string) => {
    const code = Number.parseInt(dec, 10);
    return Number.isFinite(code) && code > 0 && code < 0x10ffff
      ? String.fromCodePoint(code)
      : '';
  });

  text = text.replace(/&#x([0-9a-fA-F]+);/g, (_match, hex: string) => {
    const code = Number.parseInt(hex, 16);
    return Number.isFinite(code) && code > 0 && code < 0x10ffff
      ? String.fromCodePoint(code)
      : '';
  });

  for (const [entity, replacement] of Object.entries(NAMED_ENTITIES)) {
    text = text.split(entity).join(replacement);
  }

  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTagContent(block: string, tagName: string): string {
  const regex = new RegExp(
    `<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`,
    'i',
  );
  const match = block.match(regex);
  return match ? match[1] : '';
}

function extractAtomLink(block: string): string {
  const hrefMatch = block.match(
    /<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\/?>/i,
  );
  if (hrefMatch) return hrefMatch[1];
  return extractTagContent(block, 'link');
}

function normalizeDateIso(rawDate: string): string {
  const cleaned = stripHtmlAndDecode(rawDate);
  if (!cleaned) return new Date().toISOString();
  const parsed = new Date(cleaned);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString();
  }
  return parsed.toISOString();
}

/**
 * Pure TypeScript RSS 2.0 and Atom XML parser that never executes scripts or HTML.
 */
export function parseRssOrAtomXml(xml: string): ParsedFeedEntry[] {
  if (!xml || typeof xml !== 'string') return [];

  const entries: ParsedFeedEntry[] = [];

  // RSS 2.0 <item> blocks
  const itemMatches = xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) ?? [];
  for (const block of itemMatches) {
    const title = stripHtmlAndDecode(extractTagContent(block, 'title'));
    const rawLink = stripHtmlAndDecode(extractTagContent(block, 'link'));
    const link = sanitizeHttpUrl(rawLink);
    const pubDate =
      extractTagContent(block, 'pubDate') ||
      extractTagContent(block, 'dc:date') ||
      extractTagContent(block, 'updated');
    const summary = stripHtmlAndDecode(
      extractTagContent(block, 'description') ||
        extractTagContent(block, 'content:encoded'),
    ).slice(0, 280);

    const sourceTagMatch = block.match(
      /<source\b(?:[^>]*\burl=["']([^"']+)["'])?[^>]*>([\s\S]*?)<\/source>/i,
    );
    const sourceUrl = sourceTagMatch?.[1]
      ? sanitizeHttpUrl(stripHtmlAndDecode(sourceTagMatch[1]))
      : null;
    const sourceTitle = sourceTagMatch?.[2]
      ? stripHtmlAndDecode(sourceTagMatch[2])
      : undefined;

    if (title && link) {
      entries.push({
        title,
        link,
        publishedAt: normalizeDateIso(pubDate),
        summary,
        sourceUrl,
        sourceTitle,
      });
    }
  }

  if (entries.length > 0) {
    return entries;
  }

  // Atom <entry> blocks
  const atomMatches = xml.match(/<entry\b[^>]*>[\s\S]*?<\/entry>/gi) ?? [];
  for (const block of atomMatches) {
    const title = stripHtmlAndDecode(extractTagContent(block, 'title'));
    const rawLink = stripHtmlAndDecode(extractAtomLink(block));
    const link = sanitizeHttpUrl(rawLink);
    const pubDate =
      extractTagContent(block, 'published') ||
      extractTagContent(block, 'updated');
    const summary = stripHtmlAndDecode(
      extractTagContent(block, 'summary') ||
        extractTagContent(block, 'content'),
    ).slice(0, 280);

    if (title && link) {
      entries.push({
        title,
        link,
        publishedAt: normalizeDateIso(pubDate),
        summary,
      });
    }
  }

  return entries;
}
