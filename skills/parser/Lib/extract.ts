import type { Position } from "../Schema/schema.ts";

export interface RawContent {
  title: string;
  text: string;
  author: string | null;
  publication: string | null;
  published: string | null;
  canonicalUrl: string | null;
  language: string;
  links: { url: string; title: string | null }[];
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const point = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(point) && point > 0 && point < 0x110000 ? String.fromCodePoint(point) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

export function toIso(value: string | null | undefined): string | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : new Date(time).toISOString();
}

export function frontMatter(text: string): { data: Record<string, string>; body: string } {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: text };
  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const pair = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (pair) data[pair[1].toLowerCase()] = pair[2].trim().replace(/^["']|["']$/g, "");
  }
  return { data, body: text.slice(match[0].length) };
}

function meta(html: string, key: string): string | null {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const name = tag.match(/\b(?:property|name|itemprop)=["']([^"']+)["']/i)?.[1];
    if (name?.toLowerCase() !== key) continue;
    const content = tag.match(/\bcontent=["']([^"']*)["']/i)?.[1];
    if (content) return decodeEntities(content).trim();
  }
  return null;
}

export function htmlToText(html: string): string {
  const withoutNoise = html
    .replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const blocks = withoutNoise.replace(/<\/?(p|div|br|li|ul|ol|h[1-6]|tr|section|article|header|footer|blockquote|pre)\b[^>]*>/gi, "\n");
  return decodeEntities(blocks.replace(/<[^>]+>/g, " "))
    .replace(/[ \t\f\v\xa0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function extractLinks(source: string): { url: string; title: string | null }[] {
  const found = new Map<string, string | null>();
  const add = (raw: string, title: string | null) => {
    const url = raw.replace(/[).,;:!?]+$/, "");
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return;
    } catch (error) {
      if (error instanceof TypeError) return;
      throw error;
    }
    const cleaned = title ? decodeEntities(title.replace(/<[^>]+>/g, "")).trim() : null;
    if (!found.has(url) || (!found.get(url) && cleaned)) found.set(url, cleaned || null);
  };
  for (const m of source.matchAll(/<a\b[^>]*\bhref=["'](https?:\/\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) add(decodeEntities(m[1]), m[2]);
  for (const m of source.matchAll(/\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g)) add(m[2], m[1]);
  for (const m of source.matchAll(/(?<![("'=])https?:\/\/[^\s<>"')\]]+/g)) add(m[0], null);
  return [...found].map(([url, title]) => ({ url, title }));
}

export function fromHtml(html: string): RawContent {
  const title =
    meta(html, "og:title") ?? decodeEntities(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim();
  return {
    title: title || "Untitled",
    text: htmlToText(html.match(/<body\b[\s\S]*<\/body>/i)?.[0] ?? html),
    author: meta(html, "author") ?? meta(html, "article:author"),
    publication: meta(html, "og:site_name"),
    published: toIso(meta(html, "article:published_time") ?? meta(html, "datepublished") ?? meta(html, "uploaddate")),
    canonicalUrl: html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1] ?? null,
    language: html.match(/<html\b[^>]*\blang=["']([A-Za-z-]+)["']/i)?.[1]?.slice(0, 2).toLowerCase() ?? "en",
    links: extractLinks(html),
  };
}

export function fromText(raw: string, fallbackTitle: string): RawContent {
  if (/<html\b|<body\b/i.test(raw.slice(0, 2000))) return fromHtml(raw);
  const { data, body } = frontMatter(raw);
  const text = body.trim();
  const heading = text.match(/^#\s+(.+)$/m)?.[1]?.trim();
  const byline = text.match(/^(?:by|author:)\s+([^\n|,]+?)\s*$/im)?.[1]?.trim();
  return {
    title: data.title || heading || fallbackTitle,
    text,
    author: data.author || byline || null,
    publication: data.publication || data.site || null,
    published: toIso(data.date || data.published),
    canonicalUrl: data.canonical_url || data.url || null,
    language: data.lang || data.language || "en",
    links: extractLinks(text),
  };
}

export const wordCount = (text: string): number => text.split(/\s+/).filter(Boolean).length;

export function extractiveSummary(text: string): { short: string; medium: string; long: string } {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/^#+\s.*$/gm, "").replace(/\s+/g, " ").trim())
    .filter((p) => p.length > 40);
  const sentences = (paragraphs[0] ?? text).match(/[^.!?]+[.!?]+/g) ?? [paragraphs[0] ?? text];
  const clip = (value: string, max: number) => (value.length <= max ? value : value.slice(0, max - 1).trimEnd() + "...");
  return {
    short: clip(sentences.slice(0, 2).map((s) => s.trim()).join(" "), 280),
    medium: clip(paragraphs[0] ?? text.trim(), 700),
    long: clip(paragraphs.slice(0, 3).join("\n\n") || text.trim(), 2500),
  };
}

export function linkPosition(index: number, total: number): Position {
  const share = total <= 1 ? 0 : index / (total - 1);
  return share < 1 / 3 ? "beginning" : share < 2 / 3 ? "middle" : "end";
}
