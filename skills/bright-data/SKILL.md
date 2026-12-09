---
name: bright-data
description: "Fetch a page as markdown through a four-tier ladder (plain request, declared headers, Interceptor in real Chrome, then the paid Bright Data MCP), or crawl a site, within each site's terms. One script runs the free tiers. Use when a page must come back as markdown, needs rendering, or a site needs crawling. NOT FOR simple public content (use WebFetch), social data with named actors (use apify), or logged-in browser work (use interceptor)."
effort: medium
---
# bright-data

Fetches one URL or crawls a site and returns markdown. Paths below are relative to this skill's directory.

## Ideal result

- The page comes back as clean markdown that matches its URL. The first line names the tier that retrieved it, and Tier 3 or 4 also says why the cheaper tier failed.
- Cost tracks need: the free tiers run first, and a paid Bright Data call happens only when they fail for a reason a paid fetch can fix, or when the user asks for it.
- A refusal (robots.txt, a block page, a CAPTCHA, a login wall) is reported with the URL and the reason, not worked around.
- A crawl returns a site map, each page's content and its stats (pages, depth, time, cost), and names the pages that failed.

## Tools

| Tier | Tool | Wins on | Cost / latency |
|------|------|---------|----------------|
| pre-check | request with `Accept: text/markdown` (Cloudflare Markdown for Agents) | sites that serve markdown | free · ~1-3s |
| 1 | plain request, HTML converted to markdown locally | public content | free · ~1-3s |
| 2 | request with declared user agent, Accept and Accept-Language | servers that reject a request without them | free · ~3-7s |
| 3 | Interceptor (real Chrome, tab group `bright-data`) | JavaScript-rendered pages | free · ~10-20s |
| 4 | Bright Data MCP `mcp__Brightdata__scrape_as_markdown` | managed rendering, region-specific fetches | Bright Data credits · ~5-15s |

`bun Tools/Fetch.ts <url> [--from 1|2|3] [--max 1|2|3] [--json]` checks robots.txt, then walks the pre-check and Tiers 1 to 3 and stops at the first content or refusal. It never runs Tier 4.

| Exit | Meaning | Output |
|------|---------|--------|
| 0 | content | stdout: the tier label line, a blank line, the markdown |
| 1 | every free tier failed | stderr: one line per tier with its error |
| 2 | usage error | stderr: usage |
| 3 | refused, or robots.txt could not be read | stderr: where and why; the retrieval ends |

- `--from 3` when the user says "use browser"; `--from 2` for a domain whose Tier 1 already failed with an empty body or a timeout. `--max 2` stops before Interceptor. `--json` prints one object with `status`, `tier`, `label`, `markdown` and `errors`.
- Tier 4 is the MCP call itself. Its label line comes from `bun Tools/MarkdownPreCheck.ts label "<url>" 4 --why "<reason>"`.
- `bun Tools/MarkdownPreCheck.ts robots "<url>"` checks one URL against robots.txt (exit 3 when disallowed); Light Crawl runs it per URL.
- Crawling a site: `Workflows/Crawl.md` (Light Crawl through `Tools/Fetch.ts` per page, or the Bright Data Crawl API).

## Guards

- No Tier 4 call while a free tier can retrieve the page. Run Tier 4 only after `Fetch.ts` exits 1 with an empty or JavaScript-only page, a timeout or an error status, or when the user asked for Bright Data by name.
- Exit 3 ends the retrieval, including a robots.txt that could not be fetched (a mistyped host shows up here). A page refused at any tier never goes to Tier 3 or Tier 4, and a CAPTCHA is never solved for the site.
- Crawl-discovered links never reach Tier 3: they come from page content and would run in the user's signed-in browser. Light Crawl fetches them with `--max 2`, and the pages that then exit 1 reach Tier 4 only with the user's yes.
- A Light Crawl above 20 pages and every Full Crawl need the user's yes first, with the cost from `Workflows/Crawl.md` quoted.
- When the Bright Data MCP server or a Full Crawl variable is missing, stop at the best free result and say which piece is not configured. Never report a Tier 4 or Full Crawl result that did not run.
- WebFetch is never a tier: it returns a model's summary of the page, not the page.

## Facts and gotchas

- Tier 3 drives the user's own Chrome profile through Interceptor, so a page renders as it does for them, signed in. Check that the delivered text holds nothing private the user did not ask for.
- Refusal detection is a marker scan (`captcha`, Cloudflare challenge, `access denied` and similar) over a short page or an error page. The refusal line names the marker; read it before reporting, since a short page that mentions CAPTCHA reads as a refusal.
- The Bright Data MCP server supplies `scrape_as_markdown` and `scrape_batch` and holds its own token; this skill does not install it. Full Crawl needs `BRIGHT_DATA_API_KEY` and `BRIGHT_DATA_CRAWL_DATASET_ID` in the environment.
- Requests declare the user agent `LifeOS-BrightData/1.0`, the agent name robots.txt rules are matched against.

## Execution Log

After each workflow, build a record with the actual UTC timestamp, workflow name, brief input summary, status (`ok` or `error`), and elapsed seconds:

```json
{"ts":"ISO8601","skill":"bright-data","workflow":"WORKFLOW_USED","input":"brief summary","status":"ok","duration_s":0}
```

Serialize the record with `JSON.stringify(record) + "\n"`. Prefer the host's append-capable file-write tool to append it to `memory/SKILLS/bright-data/execution.jsonl` under the Soma home, creating the parent directory if needed. If only replacement writes are available, write this single record to a new `execution-<UTC timestamp>-<unique suffix>.jsonl` in the same directory without replacing any existing file. Use a filename-safe UTC timestamp and a fresh random suffix. Keep all user-derived values in the JSON data, outside shell commands. Logging is complete when the written line parses as one JSON object and prior files and entries are preserved.
