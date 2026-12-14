// TypeScript types for Content Schema v2.0.0. Keep in step with content-schema.json.

export interface ContentSchema {
  content: Content;
  people: Person[];
  companies: Company[];
  topics: Topics;
  links: Link[];
  sources: Source[];
  analysis: Analysis;
  extraction_metadata: ExtractionMetadata;
}

export interface Content {
  id: string;
  type: ContentType;
  title: string;
  summary: Summary;
  content: ContentBody;
  metadata: ContentMetadata;
}

export const CONTENT_TYPES = ["article", "video", "pdf", "newsletter", "podcast", "tweet_thread", "generic"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

export interface Summary {
  short: string;
  medium: string;
  long: string;
}

export interface ContentBody {
  full_text: string | null;
  transcript: string | null;
  excerpts: string[];
}

export interface ContentMetadata {
  source_url: string;
  canonical_url: string | null;
  published_date: string | null;
  accessed_date: string;
  language: string;
  word_count: number | null;
  read_time_minutes: number | null;
  author_platform: AuthorPlatform;
}

export type AuthorPlatform = "youtube" | "substack" | "blog" | "news_site" | "twitter" | "arxiv" | "medium" | "linkedin" | "other";

export interface Person {
  id: string;
  name: string;
  role: PersonRole;
  title: string | null;
  company: string | null;
  social: SocialHandles;
  context: string;
  importance: Importance;
}

export type PersonRole = "author" | "subject" | "mentioned" | "quoted" | "expert" | "interviewer" | "interviewee";

export interface SocialHandles {
  twitter: string | null;
  linkedin: string | null;
  email: string | null;
  website: string | null;
}

export type Importance = "primary" | "secondary" | "minor";

export interface Company {
  id: string;
  name: string;
  domain: string | null;
  industry: string | null;
  context: string;
  mentioned_as: MentionType;
  sentiment: Sentiment;
}

export type MentionType = "subject" | "source" | "example" | "competitor" | "partner" | "acquisition" | "product" | "other";

export type Sentiment = "positive" | "neutral" | "negative" | "mixed";

export interface Topics {
  primary_category: string;
  secondary_categories: string[];
  tags: string[];
  keywords: string[];
  themes: string[];
}

export interface Link {
  id: string;
  url: string;
  domain: string;
  title: string | null;
  description: string | null;
  link_type: LinkType;
  context: string;
  position: Position;
}

export type LinkType = "reference" | "source" | "related" | "tool" | "research" | "product" | "social" | "other";

export type Position = "beginning" | "middle" | "end" | "sidebar" | "footer";

export interface Source {
  id: string;
  publication: string | null;
  author: string | null;
  url: string | null;
  published_date: string | null;
  source_type: SourceType;
}

export type SourceType = "research_paper" | "news_article" | "blog_post" | "twitter_thread" | "podcast" | "video" | "book" | "other";

export interface Analysis {
  sentiment: Sentiment;
  importance_score: number;
  novelty_score: number;
  controversy_score: number;
  relevance_to_audience: AudienceSegment[];
  key_insights: string[];
  related_content_ids: string[];
  trending_potential: TrendingPotential;
}

export type AudienceSegment = "security_professionals" | "ai_researchers" | "technologists" | "executives" | "entrepreneurs" | "general_tech" | "other";

export type TrendingPotential = "low" | "medium" | "high";

export interface ExtractionMetadata {
  processed_date: string;
  processing_method: ProcessingMethod;
  confidence_score: number;
  warnings: string[];
  version: string;
}

export type ProcessingMethod = "gemini" | "fabric" | "hybrid" | "manual";

export const SCHEMA_VERSION = "2.0.0";
