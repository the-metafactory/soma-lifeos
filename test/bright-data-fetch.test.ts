import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { classifyResponse, cli, htmlToMarkdown, requestTiers, runLadder, type Outcome, type RobotsCheck, type Tier } from "../skills/bright-data/Tools/Fetch";
import { detectMarkdown, robotsAllows } from "../skills/bright-data/Tools/MarkdownPreCheck";

const skill = resolve(import.meta.dir, "..", "skills", "bright-data");
const allow: RobotsCheck = async () => ({ allowed: true });

function stub(id: Tier["id"], outcome: Outcome, calls: string[]): Tier {
  return { id, name: `stub ${String(id)}`, run: async () => { calls.push(String(id)); return outcome; } };
}

const page = "# Pricing\n\nThe plan costs nothing and ships with every feature you need.";

describe("bright-data fetch ladder", () => {
  test("a URL the first tier can fetch returns its markdown and names the tier", async () => {
    const calls: string[] = [];
    const tiers = [stub(1, { kind: "content", markdown: page }, calls), stub(2, { kind: "failed", error: "unused" }, calls)];
    const result = await cli(["https://example.com/pricing"], { tiers, robots: allow });
    expect(result.code).toBe(0);
    expect(result.stdout.split("\n")[0]).toBe("Successfully retrieved content from https://example.com/pricing using Tier 1");
    expect(result.stdout).toContain(page);
    expect(calls).toEqual(["1"]);
  });

  test("a URL every tier fails on exits non-zero and lists each tier's error", async () => {
    const calls: string[] = [];
    const tiers = [
      stub("precheck", { kind: "failed", error: "no markdown signal (HTTP 200)" }, calls),
      stub(1, { kind: "failed", error: "HTTP 500" }, calls),
      stub(2, { kind: "failed", error: "empty body (12 visible characters; JavaScript shell?)" }, calls),
      { id: 3, name: "stub 3", run: async () => { calls.push("3"); throw new Error("interceptor exit 1: no browser"); } } satisfies Tier,
    ];
    const result = await cli(["https://example.com/"], { tiers, robots: allow });
    expect(result.code).toBe(1);
    expect(result.stdout).toBe("");
    for (const error of ["no markdown signal (HTTP 200)", "HTTP 500", "empty body (12 visible characters; JavaScript shell?)", "interceptor exit 1: no browser"]) {
      expect(result.stderr).toContain(error);
    }
    expect(result.stderr).toStartWith("every tier failed for https://example.com/:");
    expect(result.stderr).not.toMatch(/Tier 4|Bright ?Data|mcp__/i);
    expect(calls).toEqual(["precheck", "1", "2", "3"]);
  });

  test("a refusal ends the ladder before any later tier runs", async () => {
    const calls: string[] = [];
    const tiers = [stub(1, { kind: "refused", reason: "HTTP 403: bot challenge" }, calls), stub(2, { kind: "content", markdown: page }, calls)];
    const result = await cli(["https://example.com/"], { tiers, robots: allow });
    expect(result.code).toBe(3);
    expect(result.stderr).toContain("refused at Tier 1: HTTP 403: bot challenge");
    expect(calls).toEqual(["1"]);
  });

  test("robots.txt disallow refuses before the first tier", async () => {
    const calls: string[] = [];
    const robots: RobotsCheck = async () => ({ allowed: false, reason: "robots.txt disallows it" });
    const result = await runLadder("https://example.com/private", [stub(1, { kind: "content", markdown: page }, calls)], robots);
    expect(result).toEqual({ status: "refused", at: "robots", reason: "robots.txt disallows it", errors: [] });
    expect(calls).toEqual([]);
  });

  test("an escalated tier's label carries the reason the tier below failed", async () => {
    const calls: string[] = [];
    const tiers = [stub(2, { kind: "failed", error: "empty body" }, calls), stub(3, { kind: "content", markdown: page }, calls)];
    const result = await runLadder("https://example.com/app", tiers, allow);
    expect(result.status === "ok" && result.label).toBe(
      "Successfully retrieved content from https://example.com/app using Tier 3 (escalated: stub 2: empty body)",
    );
  });

  test("--from skips the cheaper tiers and accepts no tier above 3", async () => {
    const calls: string[] = [];
    const tiers = [stub("precheck", { kind: "failed", error: "x" }, calls), stub(1, { kind: "failed", error: "x" }, calls), stub(3, { kind: "content", markdown: page }, calls)];
    expect((await cli(["https://example.com/", "--from", "3"], { tiers, robots: allow })).code).toBe(0);
    expect(calls).toEqual(["3"]);
    expect((await cli(["https://example.com/", "--from", "4"], { tiers, robots: allow })).code).toBe(2);
    expect((await cli(["file:///etc/passwd"], { tiers, robots: allow })).code).toBe(2);
  });

  test("--max keeps the tiers at or below it, so a crawl never reaches Tier 3", async () => {
    const calls: string[] = [];
    const tiers = [stub("precheck", { kind: "failed", error: "x" }, calls), stub(1, { kind: "failed", error: "x" }, calls), stub(2, { kind: "failed", error: "x" }, calls), stub(3, { kind: "content", markdown: page }, calls)];
    const result = await cli(["https://example.com/", "--max", "2"], { tiers, robots: allow });
    expect(result.code).toBe(1);
    expect(calls).toEqual(["precheck", "1", "2"]);
    expect((await cli(["https://example.com/", "--from", "3", "--max", "2"], { tiers, robots: allow })).code).toBe(2);
  });

  test("Tier 1 reads the pre-check's response instead of fetching the page again", async () => {
    let pageHits = 0;
    const html = "<html><body><main><h1>Docs</h1>" + "<p>Real page text that is long enough to count.</p>".repeat(4) + "</main></body></html>";
    const server = Bun.serve({ port: 0, fetch: () => { pageHits++; return new Response(html, { headers: { "content-type": "text/html" } }); } });
    try {
      const url = `http://localhost:${server.port}/docs`;
      const result = await runLadder(url, requestTiers(), allow);
      expect(result.status).toBe("ok");
      expect(result.status === "ok" && result.tier).toBe(1);
      expect(result.status === "ok" && result.markdown).toContain("# Docs");
      expect(pageHits).toBe(1);
    } finally {
      server.stop(true);
    }
  });

  test("--json reports the status, the tier and every error", async () => {
    const calls: string[] = [];
    const tiers = [stub(1, { kind: "failed", error: "HTTP 502" }, calls), stub(2, { kind: "content", markdown: page }, calls)];
    const result = await cli(["https://example.com/", "--json"], { tiers, robots: allow });
    const parsed = JSON.parse(result.stdout) as { status: string; tier: number; errors: { error: string }[] };
    expect(parsed.status).toBe("ok");
    expect(parsed.tier).toBe(2);
    expect(parsed.errors.map(e => e.error)).toEqual(["HTTP 502"]);
  });
});

describe("bright-data response reading", () => {
  const article = "<html><head><title>t</title><script>var x=1</script></head><body><nav>menu</nav><main><h1>Plans &amp; pricing</h1><p>Every plan includes <a href=\"/docs\">the docs</a> and <strong>support</strong>.</p><ul><li>One</li><li>Two</li></ul><pre>bun add x</pre>" + "<p>Filler text for a real page body.</p>".repeat(5) + "</main></body></html>";

  test("htmlToMarkdown keeps headings, links, lists and code and drops scripts", () => {
    const md = htmlToMarkdown(article);
    expect(md).toContain("# Plans & pricing");
    expect(md).toContain("[the docs](/docs)");
    expect(md).toContain("**support**");
    expect(md).toContain("- One\n- Two");
    expect(md).toContain("bun add x");
    expect(md).not.toContain("var x=1");
    expect(md).not.toContain("menu");
  });

  test("entities are decoded once", () => {
    expect(htmlToMarkdown("<body><h2>a &amp;lt; b</h2><p>x &amp;amp; y</p></body>")).toBe("## a &lt; b\n\nx &amp; y");
  });

  test("a reCAPTCHA script on a short 2xx page is not read as a refusal", () => {
    const body = "<html><head><script src=\"https://www.google.com/recaptcha/api.js\"></script></head><body><main><h1>Contact</h1><p>Write to us with the form below and we answer within a day or two. The form asks for your name, your mail address and your question.</p></main></body></html>";
    expect(classifyResponse({ status: 200, finalUrl: "https://x.test/contact", body, refuseOn: [] }).kind).toBe("content");
  });

  test("a short 2xx interstitial whose only marker is a challenge script is a refusal", () => {
    const body = "<html><head><script>window._cf_chl_opt={cType:'managed'}</script></head><body><div>One moment while we check your browser before you continue to the site you asked for.</div></body></html>";
    expect(classifyResponse({ status: 200, finalUrl: "https://x.test/", body, refuseOn: [] }).kind).toBe("refused");
  });

  test("a challenge page is a refusal, an empty shell escalates, a real page is content", () => {
    const challenge = "<html><body><h1>Just a moment...</h1><script src=/cdn-cgi/challenge-platform/x.js></script></body></html>";
    expect(classifyResponse({ status: 403, finalUrl: "https://x.test/", body: challenge, refuseOn: [] }).kind).toBe("refused");
    expect(classifyResponse({ status: 200, finalUrl: "https://x.test/", body: "<html><body><div id=root></div></body></html>", refuseOn: [] }).kind).toBe("failed");
    expect(classifyResponse({ status: 200, finalUrl: "https://x.test/", body: article, refuseOn: [] }).kind).toBe("content");
    expect(classifyResponse({ status: 401, finalUrl: "https://x.test/", body: article, refuseOn: [] }).kind).toBe("refused");
    expect(classifyResponse({ status: 403, finalUrl: "https://x.test/", body: article, refuseOn: [] })).toEqual({ kind: "failed", error: "HTTP 403" });
    expect(classifyResponse({ status: 403, finalUrl: "https://x.test/", body: article, refuseOn: [403] }).kind).toBe("refused");
    expect(classifyResponse({ status: 200, finalUrl: "https://x.test/login?next=/a", body: "<p>Sign in</p>", refuseOn: [] }).kind).toBe("refused");
  });

  test("the pre-check counts markdown only on a 2xx response", () => {
    expect(detectMarkdown({ headers: { "content-type": "text/markdown" }, body: "# x", status: 200 }).markdown).toBe(true);
    expect(detectMarkdown({ headers: { "content-type": "text/markdown" }, body: "# x", status: 404 }).markdown).toBe(false);
  });

  test("robots.txt: the agent's own group wins and the longest pattern decides", () => {
    const txt = "User-agent: *\nDisallow: /\n\nUser-agent: LifeOS-BrightData\nDisallow: /private\nAllow: /private/ok";
    expect(robotsAllows(txt, "/public")).toBe(true);
    expect(robotsAllows(txt, "/private/x")).toBe(false);
    expect(robotsAllows(txt, "/private/ok/page")).toBe(true);
    expect(robotsAllows("User-agent: *\nDisallow: /", "/a", "OtherBot")).toBe(false);
  });
});

function markdownFiles(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? markdownFiles(path) : path.endsWith(".md") ? [path] : [];
  });
}

test("the bright-data skill describes the tier ladder once", () => {
  const withLadder = markdownFiles(skill).filter(path => /^\| Tier \|/m.test(readFileSync(path, "utf8")));
  expect(withLadder).toEqual([join(skill, "SKILL.md")]);
  for (const path of markdownFiles(skill)) {
    const text = readFileSync(path, "utf8");
    expect(text, path).not.toMatch(/curl[^\n]*-A\s+"Mozilla/);
    expect(text, path).not.toMatch(/^#+ .*Tier [1-4]\b/m);
  }
  expect(readFileSync(join(skill, "SKILL.md"), "utf8")).toContain("bun Tools/Fetch.ts <url>");
});

test("the bright-data skill has no paid tier and declares no Bright Data service", () => {
  for (const path of [...markdownFiles(skill).filter(path => !path.endsWith("/SKILL.md")), join(skill, "Tools", "Fetch.ts"), join(skill, "Tools", "MarkdownPreCheck.ts")]) {
    expect(readFileSync(path, "utf8"), path).not.toMatch(/Tier 4|mcp__Brightdata|api\.brightdata\.com|BRIGHT_?DATA_|scrape_batch/i);
  }
  const skillText = readFileSync(join(skill, "SKILL.md"), "utf8");
  expect(skillText).not.toMatch(/Tier 4|mcp__Brightdata|api\.brightdata\.com|BRIGHT_?DATA_|scrape_batch|\| 4 \|/);
  const manifest = readFileSync(join(skill, "arc-manifest.yaml"), "utf8");
  expect(manifest).toContain("  network: []");
  expect(manifest).toContain("  secrets: []");
});
