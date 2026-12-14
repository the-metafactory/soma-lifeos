import type { AuthorPlatform, ContentType } from "../Schema/schema.ts";

export type Source =
  | { kind: "url"; url: URL }
  | { kind: "file"; path: string };

const PRIVATE_HOST =
  /^(localhost|.*\.localhost|.*\.local|.*\.internal|127\..*|10\..*|192\.168\..*|172\.(1[6-9]|2\d|3[01])\..*|169\.254\..*|0\.0\.0\.0|\[?::1?\]?|\[?f[cd][0-9a-f]{2}:.*)$/i;

export function resolveSource(input: string, fileExists: (path: string) => boolean): Source {
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(input)) return { kind: "url", url: validateUrl(input) };
  if (fileExists(input)) return { kind: "file", path: input };
  throw new Error(`Not a URL and no such file: ${input}`);
}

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
  if (PRIVATE_HOST.test(url.hostname) || !/[.:]/.test(url.hostname)) {
    throw new Error(`Refusing a local or private host: ${url.hostname}`);
  }
  return url;
}

export function detectContentType(source: Source): ContentType {
  if (source.kind === "file") return source.path.toLowerCase().endsWith(".pdf") ? "pdf" : "article";
  const { hostname, pathname } = source.url;
  const host = hostname.replace(/^www\./, "").toLowerCase();
  if (host === "youtube.com" || host.endsWith(".youtube.com") || host === "youtu.be") return "video";
  if ((host === "twitter.com" || host === "x.com") && pathname.includes("/status/")) return "tweet_thread";
  if (["substack.com", "beehiiv.com", "convertkit.com", "ghost.io"].some((d) => host === d || host.endsWith("." + d))) {
    return "newsletter";
  }
  if (host === "arxiv.org" || pathname.toLowerCase().endsWith(".pdf")) return "pdf";
  return "article";
}

export function detectPlatform(source: Source): AuthorPlatform {
  if (source.kind === "file") return "other";
  const host = source.url.hostname.replace(/^www\./, "").toLowerCase();
  const table: [string, AuthorPlatform][] = [
    ["youtube.com", "youtube"], ["youtu.be", "youtube"], ["substack.com", "substack"],
    ["twitter.com", "twitter"], ["x.com", "twitter"], ["arxiv.org", "arxiv"],
    ["medium.com", "medium"], ["linkedin.com", "linkedin"],
  ];
  for (const [domain, platform] of table) if (host === domain || host.endsWith("." + domain)) return platform;
  return "other";
}
