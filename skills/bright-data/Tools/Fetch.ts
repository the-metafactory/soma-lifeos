#!/usr/bin/env bun
/**
 * Fetch: one URL as markdown through the free tiers of the bright-data ladder.
 *
 *   bun skills/bright-data/Tools/Fetch.ts <url> [--from 1|2|3] [--max 1|2|3] [--json]
 *
 * Order: robots.txt, the Cloudflare markdown pre-check, Tier 1 (plain request),
 * Tier 2 (declared headers), Tier 3 (Interceptor, real Chrome). The first tier
 * that returns content wins. Tier 4 (Bright Data MCP) is paid and is never run
 * here: the agent calls it after this script fails and the cost is accepted.
 *
 * Exit codes: 0 content on stdout, first line the tier label; 1 every tier
 * failed, each tier's error on stderr; 2 usage error; 3 the site refused
 * (robots.txt disallows the URL or cannot be read, a block page, a CAPTCHA or a
 * login wall), so the retrieval ends.
 */
import { FETCH_TIMEOUT_MS, USER_AGENT, detectMarkdown, robotsVerdict, tierLabel, type RobotsVerdict, type TierSource } from "./MarkdownPreCheck";

export type Outcome =
  | { kind: "content"; markdown: string }
  | { kind: "refused"; reason: string }
  | { kind: "failed"; error: string };

export interface Tier {
  id: TierSource;
  name: string;
  run(url: string): Promise<Outcome>;
}

export interface TierError {
  tier: TierSource;
  name: string;
  error: string;
}

export type LadderResult =
  | { status: "ok"; tier: TierSource; label: string; markdown: string; errors: TierError[] }
  | { status: "refused"; at: TierSource | "robots"; reason: string; errors: TierError[] }
  | { status: "failed"; errors: TierError[] };

export type RobotsCheck = (url: string) => Promise<RobotsVerdict>;

const MIN_TEXT_CHARS = 100;
const SHORT_PAGE_CHARS = 1_500;
const CHALLENGE_SCAN_CHARS = 3_000;

export const TIER4_NOTE =
  "Tier 4 (Bright Data MCP, paid): not run by this script. Call mcp__Brightdata__scrape_as_markdown only for a page that needs JavaScript or a region and only once the cost is accepted.";

/** Markers that live in challenge scripts and attributes, read from the raw body. */
const SCRIPT_MARKERS = [/cf-chl|challenge-platform|cf_chl_opt/i, /captcha-delivery\.com/i];

/** Markers in the text a visitor sees, read from the rendered page. */
const TEXT_MARKERS = [
  /just a moment\.\.\./i,
  /attention required! \| cloudflare/i,
  /captcha/i,
  /verify (?:that )?you are (?:a )?human/i,
  /are you a robot/i,
  /datadome/i,
  /access denied/i,
];

const LOGIN_PATH = /\/(?:login|log-in|signin|sign-in|sso|auth)(?:[/?#.]|$)/i;

/** Walks the tiers in order and stops at the first content or refusal. */
export async function runLadder(url: string, tiers: Tier[], robots: RobotsCheck): Promise<LadderResult> {
  const verdict = await robots(url);
  if (!verdict.allowed) return { status: "refused", at: "robots", reason: verdict.reason, errors: [] };
  const errors: TierError[] = [];
  for (const tier of tiers) {
    let outcome: Outcome;
    try {
      outcome = await tier.run(url);
    } catch (error) {
      outcome = { kind: "failed", error: error instanceof Error ? error.message : String(error) };
    }
    if (outcome.kind === "content") {
      const last = errors.at(-1);
      const why = last ? last.name + ": " + last.error : "started at this tier on request";
      const label = tierLabel(url, tier.id, tier.id === 3 || tier.id === 4 ? oneLine(why) : undefined);
      return { status: "ok", tier: tier.id, label, markdown: outcome.markdown, errors };
    }
    if (outcome.kind === "refused") return { status: "refused", at: tier.id, reason: outcome.reason, errors };
    errors.push({ tier: tier.id, name: tier.name, error: outcome.error });
  }
  return { status: "failed", errors };
}

function lastLine(text: string): string {
  const lines = text.split("\n").map(line => line.trim()).filter(Boolean);
  return oneLine(lines.at(-1) ?? "no output");
}

function oneLine(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, 200);
}

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "-", mdash: "-",
  hellip: "...", copy: "(c)", reg: "(R)", rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"',
};

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const n = code[1]?.toLowerCase() === "x" ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

function tagText(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function stripTags(html: string): string {
  return decodeEntities(tagText(html));
}

const FENCE = "```";
const SLOT = "\x00";

/** A plain HTML-to-markdown conversion: headings, links, lists, code, paragraphs. */
export function htmlToMarkdown(html: string): string {
  let body = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|noscript|svg|template|iframe|head)\b[\s\S]*?<\/\1>/gi, "");
  const main = /<(main|article)\b[^>]*>([\s\S]*?)<\/\1>/i.exec(body);
  if (main && stripTags(main[2]!).length >= MIN_TEXT_CHARS) body = main[2]!;
  else body = /<body\b[^>]*>([\s\S]*?)(?:<\/body>|$)/i.exec(body)?.[1] ?? body;

  const blocks: string[] = [];
  body = body.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_m, code: string) => {
    blocks.push("\n\n" + FENCE + "\n" + decodeEntities(code.replace(/<[^>]+>/g, "")).replace(/\n+$/, "") + "\n" + FENCE + "\n\n");
    return SLOT + (blocks.length - 1) + SLOT;
  });
  const md = body
    .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, level: string, inner: string) => "\n\n" + "#".repeat(Number(level)) + " " + tagText(inner) + "\n\n")
    .replace(/<a\b[^>]*?href\s*=\s*["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi, (_m, href: string, inner: string) => {
      const text = tagText(inner);
      return text ? "[" + text + "](" + href + ")" : "";
    })
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_m, _t, inner: string) => "**" + tagText(inner) + "**")
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_m, _t, inner: string) => "*" + tagText(inner) + "*")
    .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_m, inner: string) => "`" + tagText(inner) + "`")
    .replace(/<li\b[^>]*>/gi, "\n- ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?(p|div|section|ul|ol|table|tr|blockquote|header|footer|nav|aside|form|figure|dl|dt|dd)\b[^>]*>/gi, "\n\n")
    .replace(/<\/t[dh]>/gi, " | ")
    .replace(/<[^>]+>/g, "");
  return decodeEntities(md)
    .replace(new RegExp(SLOT + "(\\d+)" + SLOT, "g"), (_m, i: string) => blocks[Number(i)] ?? "")
    .split("\n")
    .map(line => line.replace(/[ \t]+/g, " ").trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function visibleChars(markdown: string): number {
  return markdown.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\s+/g, "").length;
}

function challengeIn(text: string, markers: RegExp[]): string | null {
  const head = text.slice(0, CHALLENGE_SCAN_CHARS);
  const hit = markers.find(marker => marker.test(head));
  return hit ? hit.source : null;
}

function challengeInBody(body: string): string | null {
  return challengeIn(body, [...SCRIPT_MARKERS, ...TEXT_MARKERS]);
}

/**
 * Reads one HTTP response into an outcome. A challenge page, a login wall or a
 * status in refuseOn is a refusal; any other error status, an empty body or a
 * JavaScript shell is a failure that escalates to the next tier.
 */
export function classifyResponse(input: { status: number; finalUrl: string; body: string; refuseOn: number[] }): Outcome {
  const markdown = htmlToMarkdown(input.body);
  const visible = visibleChars(markdown);
  const short = visible < SHORT_PAGE_CHARS;
  const challenge =
    input.status >= 400 ? challengeInBody(input.body)
    : short ? challengeIn(input.body, SCRIPT_MARKERS) ?? challengeIn(markdown, TEXT_MARKERS)
    : null;
  if (challenge) return { kind: "refused", reason: "HTTP " + input.status + ": bot challenge or block page (" + challenge + ")" };
  if (input.status === 401) return { kind: "refused", reason: "HTTP 401: login required" };
  const path = safePath(input.finalUrl);
  if (path && LOGIN_PATH.test(path) && short) return { kind: "refused", reason: "redirected to a login wall: " + input.finalUrl };
  if (input.refuseOn.includes(input.status)) return { kind: "refused", reason: "HTTP " + input.status + ": the site refuses the request" };
  if (input.status < 200 || input.status > 299) return { kind: "failed", error: "HTTP " + input.status };
  if (visible < MIN_TEXT_CHARS) return { kind: "failed", error: "empty body (" + visible + " visible characters; JavaScript shell?)" };
  return { kind: "content", markdown };
}

function safePath(url: string): string | null {
  try {
    return new URL(url).pathname;
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
}

async function httpGet(url: string, headers: Record<string, string>): Promise<HttpResponse> {
  const res = await fetch(url, { headers, redirect: "follow", signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  return { status: res.status, finalUrl: res.url || url, body: await res.text(), headers: res.headers };
}

interface HttpResponse {
  status: number;
  finalUrl: string;
  body: string;
  headers: Headers;
}

/**
 * The request tiers of one run. The pre-check keeps its 2xx response so Tier 1
 * reads that body instead of fetching the page a second time.
 */
export function requestTiers(): Tier[] {
  const precheckResponses = new Map<string, HttpResponse>();
  const precheck: Tier = {
    id: "precheck",
    name: "pre-check (Accept: text/markdown)",
    async run(url) {
      const res = await httpGet(url, { "User-Agent": USER_AGENT, Accept: "text/markdown" });
      const result = detectMarkdown({ headers: res.headers, body: res.body, status: res.status });
      if (!result.markdown) {
        if (res.status >= 200 && res.status <= 299) precheckResponses.set(url, res);
        return { kind: "failed", error: "no markdown signal (HTTP " + res.status + ")" };
      }
      const tokens = result.tokens === null ? "" : "x-markdown-tokens: " + result.tokens + "\n\n";
      return { kind: "content", markdown: tokens + res.body.trim() };
    },
  };
  const plain: Tier = {
    id: 1,
    name: "Tier 1 (plain request)",
    async run(url) {
      const res = precheckResponses.get(url) ?? (await httpGet(url, { "User-Agent": USER_AGENT }));
      return classifyResponse({ status: res.status, finalUrl: res.finalUrl, body: res.body, refuseOn: [407, 451] });
    },
  };
  const declared: Tier = {
    id: 2,
    name: "Tier 2 (declared headers)",
    async run(url) {
      const res = await httpGet(url, {
        "User-Agent": USER_AGENT,
        Accept: "text/markdown, text/html;q=0.9, application/xhtml+xml;q=0.8, */*;q=0.7",
        "Accept-Language": "en-US,en;q=0.9",
      });
      return classifyResponse({ status: res.status, finalUrl: res.finalUrl, body: res.body, refuseOn: [403, 407, 429, 451] });
    },
  };
  return [precheck, plain, declared];
}

async function closeTab(tabId: number): Promise<void> {
  const proc = Bun.spawn(["interceptor", "tab", "close", String(tabId)], { stdout: "ignore", stderr: "ignore", timeout: 10_000 });
  await proc.exited;
}

export const tier3: Tier = {
  id: 3,
  name: "Tier 3 (Interceptor)",
  async run(url) {
    if (!Bun.which("interceptor")) return { kind: "failed", error: "interceptor is not on PATH" };
    const proc = Bun.spawn(
      ["interceptor", "open", url, "--text-only", "--full", "--markdown", "--group", "bright-data", "--no-reuse", "--json"],
      { stdout: "pipe", stderr: "pipe", timeout: 60_000 },
    );
    const [out, err, code] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]);
    if (code !== 0) return { kind: "failed", error: "interceptor exit " + code + ": " + lastLine(err || out) };
    let text: string;
    try {
      const parsed = JSON.parse(out) as { success?: boolean; data?: { text?: unknown; tabId?: unknown } };
      if (typeof parsed.data?.tabId === "number") await closeTab(parsed.data.tabId);
      if (!parsed.success || typeof parsed.data?.text !== "string") return { kind: "failed", error: "interceptor returned no text" };
      text = parsed.data.text;
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return { kind: "failed", error: "interceptor output is not JSON: " + oneLine(out) };
    }
    const visible = visibleChars(text);
    const challenge = visible < SHORT_PAGE_CHARS ? challengeIn(text, TEXT_MARKERS) : null;
    if (challenge) return { kind: "refused", reason: "bot challenge or block page in the rendered page (" + challenge + ")" };
    if (visible < MIN_TEXT_CHARS) return { kind: "failed", error: "rendered page is empty" };
    return { kind: "content", markdown: text.trim() };
  },
};

export function freeTiers(): Tier[] {
  return [...requestTiers(), tier3];
}

export const robotsCheck: RobotsCheck = robotsVerdict;

export interface CliDeps {
  tiers: Tier[];
  robots: RobotsCheck;
}

export interface CliResult {
  code: number;
  stdout: string;
  stderr: string;
}

const USAGE = "usage: Fetch.ts <url> [--from 1|2|3] [--max 1|2|3] [--json]";

function httpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (error) {
    if (error instanceof TypeError) return false;
    throw error;
  }
}

export async function cli(argv: string[], deps: CliDeps = { tiers: freeTiers(), robots: robotsCheck }): Promise<CliResult> {
  const json = argv.includes("--json");
  const fromAt = argv.indexOf("--from");
  const maxAt = argv.indexOf("--max");
  const positional = argv.filter((arg, i) => !arg.startsWith("--") && !(fromAt >= 0 && i === fromAt + 1) && !(maxAt >= 0 && i === maxAt + 1));
  const url = positional[0];
  if (!url || positional.length > 1) return { code: 2, stdout: "", stderr: USAGE };
  if (!httpUrl(url)) return { code: 2, stdout: "", stderr: "not an http(s) URL: " + url + "\n" + USAGE };
  let tiers = deps.tiers;
  if (fromAt >= 0) {
    const from = Number(argv[fromAt + 1]);
    if (![1, 2, 3].includes(from)) return { code: 2, stdout: "", stderr: "--from takes 1, 2 or 3 (Tier 4 is the MCP call)\n" + USAGE };
    tiers = tiers.filter(tier => typeof tier.id === "number" && tier.id >= from);
  }
  if (maxAt >= 0) {
    const max = Number(argv[maxAt + 1]);
    if (![1, 2, 3].includes(max)) return { code: 2, stdout: "", stderr: "--max takes 1, 2 or 3\n" + USAGE };
    tiers = tiers.filter(tier => tier.id === "precheck" || (typeof tier.id === "number" && tier.id <= max));
  }
  if (tiers.length === 0) return { code: 2, stdout: "", stderr: "--from and --max leave no tier to run\n" + USAGE };

  const result = await runLadder(url, tiers, deps.robots);
  const code = result.status === "ok" ? 0 : result.status === "refused" ? 3 : 1;
  if (json) return { code, stdout: JSON.stringify({ url, ...result }), stderr: "" };
  const errorLines = result.errors.map(e => e.name + ": " + e.error);
  if (result.status === "ok") return { code, stdout: result.label + "\n\n" + result.markdown + "\n", stderr: errorLines.join("\n") };
  if (result.status === "refused") {
    const where = result.at === "robots" ? "robots.txt" : result.at === "precheck" ? "the pre-check" : "Tier " + result.at;
    return { code, stdout: "", stderr: [...errorLines, "refused at " + where + ": " + result.reason + ". The retrieval ends; report it with the URL."].join("\n") };
  }
  return { code, stdout: "", stderr: ["every free tier failed for " + url + ":", ...errorLines, TIER4_NOTE].join("\n") };
}

if (import.meta.main) {
  const { code, stdout, stderr } = await cli(process.argv.slice(2));
  if (stdout) process.stdout.write(stdout.endsWith("\n") ? stdout : stdout + "\n");
  if (stderr) process.stderr.write(stderr + "\n");
  process.exit(code);
}
