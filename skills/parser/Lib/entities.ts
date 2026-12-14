import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

interface Seen {
  id: string;
  first_seen: string;
  occurrences: number;
  content_ids: string[];
}
export interface PersonRecord extends Seen { name: string }
export interface CompanyRecord extends Seen { name: string; domain: string | null }
export interface LinkRecord extends Seen { url: string }
export interface SourceRecord extends Seen { url: string | null; author: string | null; publication: string | null }
export interface ContentRecord { id: string; url: string; first_seen: string }

export interface EntityIndex {
  version: string;
  last_updated: string;
  contents: Record<string, ContentRecord>;
  people: Record<string, PersonRecord>;
  companies: Record<string, CompanyRecord>;
  links: Record<string, LinkRecord>;
  sources: Record<string, SourceRecord>;
}

export const INDEX_VERSION = "2.0.0";

export function defaultIndexPath(env: Record<string, string | undefined> = process.env): string {
  if (env.PARSER_ENTITY_INDEX) return env.PARSER_ENTITY_INDEX;
  return join(env.SOMA_HOME ?? join(homedir(), ".soma"), "memory", "SKILLS", "parser", "entity-index.json");
}

const table = <T>(rows?: Record<string, T>): Record<string, T> => Object.assign(Object.create(null), rows);

export function emptyIndex(): EntityIndex {
  return { version: INDEX_VERSION, last_updated: new Date().toISOString(), contents: table(), people: table(), companies: table(), links: table(), sources: table() };
}

export function loadIndex(path: string): EntityIndex {
  let raw: string;
  try {
    raw = readFileSync(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return emptyIndex();
    throw error;
  }
  let parsed: Partial<EntityIndex>;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Entity index ${path} is not valid JSON; fix or remove it before parsing`, { cause: error });
  }
  const index = emptyIndex();
  index.last_updated = parsed.last_updated ?? index.last_updated;
  for (const key of ["contents", "people", "companies", "links", "sources"] as const) {
    (index[key] as Record<string, unknown>) = table(parsed[key] as Record<string, unknown> | undefined);
  }
  return index;
}

export function saveIndex(path: string, index: EntityIndex): void {
  index.last_updated = new Date().toISOString();
  index.version = INDEX_VERSION;
  mkdirSync(dirname(path), { recursive: true });
  const temporary = `${path}.${process.pid}.tmp`;
  writeFileSync(temporary, JSON.stringify(index, null, 2) + "\n");
  renameSync(temporary, path);
}

const normalizeName = (name: string): string => name.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
const normalizeDomain = (domain: string): string => domain.toLowerCase().trim().replace(/^www\./, "");
export const normalizeUrl = (url: string): string => url.toLowerCase().trim().replace(/\/+$/, "");

function touch(record: Seen, contentId: string): string {
  if (!record.content_ids.includes(contentId)) {
    record.occurrences++;
    record.content_ids.push(contentId);
  }
  return record.id;
}

const fresh = (contentId: string): Seen => ({
  id: randomUUID(),
  first_seen: new Date().toISOString(),
  occurrences: 1,
  content_ids: [contentId],
});

export function contentIdFor(url: string, index: EntityIndex): { id: string; known: boolean } {
  const key = normalizeUrl(url);
  const known = index.contents[key];
  if (known) return { id: known.id, known: true };
  const id = randomUUID();
  index.contents[key] = { id, url, first_seen: new Date().toISOString() };
  return { id, known: false };
}

function upsert<T extends Seen>(rows: Record<string, T>, key: string, contentId: string, extra: Omit<T, keyof Seen>): string {
  const found = rows[key];
  if (found) return touch(found, contentId);
  const created = { ...fresh(contentId), ...extra } as T;
  rows[key] = created;
  return created.id;
}

export function personId(person: { name: string }, index: EntityIndex, contentId: string): string {
  return upsert(index.people, normalizeName(person.name), contentId, { name: person.name });
}

export function companyId(company: { name: string; domain: string | null }, index: EntityIndex, contentId: string): string {
  const nameKey = normalizeName(company.name);
  const domainKey = company.domain ? normalizeDomain(company.domain) : null;
  const known = Object.values(index.companies);
  const found =
    (domainKey && known.find((c) => c.domain && normalizeDomain(c.domain) === domainKey)) ||
    known.find((c) => normalizeName(c.name) === nameKey);
  if (found) {
    if (!found.domain && company.domain) found.domain = company.domain;
    return touch(found, contentId);
  }
  return upsert(index.companies, domainKey ?? nameKey, contentId, { name: company.name, domain: company.domain });
}

export function linkId(link: { url: string }, index: EntityIndex, contentId: string): string {
  return upsert(index.links, normalizeUrl(link.url), contentId, { url: link.url });
}

export function sourceId(
  source: { url: string | null; author: string | null; publication: string | null },
  index: EntityIndex,
  contentId: string,
): string {
  const key = source.url
    ? normalizeUrl(source.url)
    : `${source.author ? normalizeName(source.author) : ""}|${source.publication ? normalizeName(source.publication) : ""}`;
  return upsert(index.sources, key, contentId, { url: source.url, author: source.author, publication: source.publication });
}
