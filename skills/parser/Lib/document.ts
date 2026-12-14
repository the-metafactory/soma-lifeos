import type {
  Analysis, Company, ContentSchema, ContentType, Link, Person, ProcessingMethod, Source, SourceType, Topics,
} from "../Schema/schema.ts";
import { SCHEMA_VERSION } from "../Schema/schema.ts";
import type { ModelAnalysis } from "./analyze.ts";
import type { Input } from "./detect.ts";
import { detectPlatform } from "./detect.ts";
import type { EntityIndex } from "./entities.ts";
import { companyId, contentIdFor, linkId, personId, sourceId } from "./entities.ts";
import type { RawContent } from "./extract.ts";
import { extractiveSummary, linkPosition, wordCount } from "./extract.ts";

export interface BuildInput {
  origin: Input;
  sourceUrl: string;
  type: ContentType;
  raw: RawContent;
  analysis: ModelAnalysis | null;
  method: ProcessingMethod;
  warnings: string[];
  index: EntityIndex;
  now?: Date;
}

const SOURCE_TYPE: Partial<Record<ContentType, SourceType>> = {
  video: "video", tweet_thread: "twitter_thread", pdf: "research_paper", podcast: "podcast", article: "blog_post", newsletter: "blog_post",
};

const domainOf = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch (error) {
    if (error instanceof TypeError) return "";
    throw error;
  }
};

export const clampScore = (value: unknown, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(10, Math.max(1, Math.round(value))) : fallback;

export function buildDocument(input: BuildInput): ContentSchema {
  const { raw, analysis, index } = input;
  const now = (input.now ?? new Date()).toISOString();
  const warnings = [...input.warnings];
  const { id: contentId, known } = contentIdFor(input.sourceUrl, index);
  if (known) warnings.push("This URL was parsed before; its content id and entity GUIDs were reused.");

  const people: Person[] = (analysis?.people ?? []).filter((p) => p.name).map((p) => ({
    id: "", name: p.name!, role: p.role ?? "mentioned", title: p.title ?? null, company: p.company ?? null,
    social: { twitter: null, linkedin: null, email: null, website: null, ...p.social },
    context: p.context ?? "", importance: p.importance ?? "minor",
  }));
  if (raw.author && !people.some((p) => p.name.toLowerCase() === raw.author!.toLowerCase())) {
    people.push({
      id: "", name: raw.author, role: "author", title: null, company: null,
      social: { twitter: null, linkedin: null, email: null, website: null },
      context: "Named as the author of this content.", importance: "primary",
    });
  }

  const companies: Company[] = (analysis?.companies ?? []).filter((c) => c.name).map((c) => ({
    id: "", name: c.name!, domain: c.domain ?? null, industry: c.industry ?? null, context: c.context ?? "",
    mentioned_as: c.mentioned_as ?? "other", sentiment: c.sentiment ?? "neutral",
  }));

  const modelLinks = analysis?.links ?? [];
  const linkRows = new Map<string, Partial<Link>>();
  raw.links.forEach((l, i) => {
    linkRows.set(l.url, { url: l.url, title: l.title, position: linkPosition(i, raw.links.length) });
  });
  for (const l of modelLinks) if (l.url) linkRows.set(l.url, { ...linkRows.get(l.url), ...l });
  const links: Link[] = [...linkRows.values()].map((l) => ({
    id: "", url: l.url!, domain: l.domain ?? domainOf(l.url!), title: l.title ?? null, description: l.description ?? null,
    link_type: l.link_type ?? "other", context: l.context ?? "Linked in the content.", position: l.position ?? "middle",
  }));

  const canonical = raw.canonicalUrl ?? input.sourceUrl;
  const sources: Source[] = (analysis?.sources ?? []).map((s) => ({
    id: "", publication: s.publication ?? null, author: s.author ?? null, url: s.url ?? null,
    published_date: s.published_date ?? null, source_type: s.source_type ?? "other",
  }));
  if (!sources.some((s) => s.url === canonical)) {
    sources.push({
      id: "", publication: raw.publication ?? (input.origin.kind === "url" ? domainOf(input.sourceUrl) : null),
      author: raw.author, url: canonical, published_date: raw.published, source_type: SOURCE_TYPE[input.type] ?? "other",
    });
  }

  const assign = <T extends { id: string }>(rows: T[], idOf: (row: T) => string): T[] => {
    const seen = new Set<string>();
    return rows.flatMap((row) => {
      const id = idOf(row);
      if (seen.has(id)) return [];
      seen.add(id);
      return [{ ...row, id }];
    });
  };

  const baseline = extractiveSummary(raw.text);
  const topics: Topics = {
    primary_category: analysis?.topics?.primary_category ?? "uncategorized",
    secondary_categories: analysis?.topics?.secondary_categories ?? [],
    tags: analysis?.topics?.tags ?? [],
    keywords: analysis?.topics?.keywords ?? [],
    themes: analysis?.topics?.themes ?? [],
  };
  const a = analysis?.analysis ?? {};
  const scored: Analysis = {
    sentiment: a.sentiment ?? "neutral",
    importance_score: clampScore(a.importance_score, 5),
    novelty_score: clampScore(a.novelty_score, 5),
    controversy_score: clampScore(a.controversy_score, 1),
    relevance_to_audience: a.relevance_to_audience ?? ["other"],
    key_insights: a.key_insights ?? [],
    related_content_ids: a.related_content_ids ?? [],
    trending_potential: a.trending_potential ?? "low",
  };
  if (!analysis) warnings.push("No model analysis: summaries are extractive and only the byline, links and the source itself became entities.");

  const words = wordCount(raw.text);
  return {
    content: {
      id: contentId,
      type: input.type,
      title: raw.title,
      summary: { short: analysis?.summary?.short ?? baseline.short, medium: analysis?.summary?.medium ?? baseline.medium, long: analysis?.summary?.long ?? baseline.long },
      content: {
        full_text: input.type === "video" ? null : raw.text,
        transcript: input.type === "video" ? raw.text : null,
        excerpts: analysis?.excerpts ?? [],
      },
      metadata: {
        source_url: input.sourceUrl,
        canonical_url: raw.canonicalUrl,
        published_date: raw.published,
        accessed_date: now,
        language: raw.language,
        word_count: words,
        read_time_minutes: Math.max(1, Math.ceil(words / 200)),
        author_platform: detectPlatform(input.origin),
      },
    },
    people: assign(people, (p) => personId(p, index, contentId)),
    companies: assign(companies, (c) => companyId(c, index, contentId)),
    topics,
    links: assign(links, (l) => linkId(l, index, contentId)),
    sources: assign(sources, (s) => sourceId(s, index, contentId)),
    analysis: scored,
    extraction_metadata: {
      processed_date: now,
      processing_method: input.method,
      confidence_score: analysis ? (input.method === "gemini" ? 0.8 : 0.75) : 0.4,
      warnings,
      version: SCHEMA_VERSION,
    },
  };
}
