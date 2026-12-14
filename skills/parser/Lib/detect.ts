import { isIP } from "node:net";
import type { AuthorPlatform, ContentType } from "../Schema/schema.ts";
import { isBlockedAddress } from "./address.ts";

export type Input =
  | { kind: "url"; url: URL }
  | { kind: "file"; path: string };

const LOCAL_NAME = /^(localhost|.*\.localhost|.*\.local|.*\.internal)$/i;

export function resolveSource(input: string, fileExists: (path: string) => boolean): Input {
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(input)) return { kind: "url", url: validateUrl(input) };
  if (fileExists(input)) return { kind: "file", path: input };
  throw new Error(`Not a URL and no such file: ${input}`);
}

/** Scheme and host-name checks that need no network. Addresses a name resolves to are checked in safe-fetch.ts. */
export function validateUrl(input: string): URL {
  let url: URL;
  try {
    url = new URL(input);
  } catch (error) {
    throw new Error(`Invalid URL: ${input}`, { cause: error });
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`Only http and https URLs can be parsed, got ${url.protocol}`);
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const literal = isIP(host) !== 0;
  if (LOCAL_NAME.test(host) || (literal && isBlockedAddress(host)) || (!literal && !host.includes("."))) {
    throw new Error(`Refusing a local or private host: ${url.hostname}`);
  }
  return url;
}

const hostOf = (url: URL): string => url.hostname.replace(/^www\./, "").toLowerCase();
const onDomain = (host: string, domain: string): boolean => host === domain || host.endsWith("." + domain);

export function detectContentType(source: Input): ContentType {
  if (source.kind === "file") return source.path.toLowerCase().endsWith(".pdf") ? "pdf" : "article";
  const host = hostOf(source.url);
  if (onDomain(host, "youtube.com") || host === "youtu.be") return "video";
  if ((host === "twitter.com" || host === "x.com") && source.url.pathname.includes("/status/")) return "tweet_thread";
  if (["substack.com", "beehiiv.com", "convertkit.com", "ghost.io"].some((d) => onDomain(host, d))) return "newsletter";
  if (host === "arxiv.org" || source.url.pathname.toLowerCase().endsWith(".pdf")) return "pdf";
  return "article";
}

const PLATFORMS: [string, AuthorPlatform][] = [
  ["youtube.com", "youtube"], ["youtu.be", "youtube"], ["substack.com", "substack"],
  ["twitter.com", "twitter"], ["x.com", "twitter"], ["arxiv.org", "arxiv"],
  ["medium.com", "medium"], ["linkedin.com", "linkedin"],
];

export function detectPlatform(source: Input): AuthorPlatform {
  if (source.kind === "file") return "other";
  const host = hostOf(source.url);
  return PLATFORMS.find(([domain]) => onDomain(host, domain))?.[1] ?? "other";
}
