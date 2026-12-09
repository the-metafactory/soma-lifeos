---
name: bright-data
description: "Fetch a page as markdown through a three-tier ladder (plain request, declared headers, Interceptor in real Chrome), or crawl a section of a site, within each site's terms. One script runs the ladder. Use when a page must come back as markdown, needs rendering, or a site section needs crawling. NOT FOR simple public content (use WebFetch), social data with named actors (use apify), or logged-in browser work (use interceptor)."
effort: medium
---
# bright-data

Fetches one URL or crawls a section of a site and returns markdown. Every tier is free and local; there is no paid tier. Paths below are relative to this skill's directory.

## Ideal result

- The page comes back as clean markdown that matches its URL. The first line names the tier that retrieved it, and Tier 3 also says why the cheaper tier failed.
- A refusal (robots.txt, a block page, a CAPTCHA, a login wall) is reported with the URL and the reason, not worked around. When every tier fails, the reply lists each tier's error and stops there.
- A crawl returns a site map, each page's content and its stats (pages, depth, time), and names the pages that were refused or failed.

## Tools

| Tier | Tool | Wins on | Latency |
|------|------|---------|---------|
| pre-check | request with `Accept: text/markdown` (Cloudflare Markdown for Agents) | sites that serve markdown | ~1-3s |
| 1 | plain request, HTML converted to markdown locally | public content | ~1-3s |
| 2 | request with declared user agent, Accept and Accept-Language | servers that reject a request without them | ~3-7s |
| 3 | Interceptor (real Chrome, tab group `bright-data`) | JavaScript-rendered pages | ~10-20s |

`bun Tools/Fetch.ts <url> [--from 1|2|3] [--max 1|2|3] [--json]` checks robots.txt, then walks the pre-check and Tiers 1 to 3 and stops at the first content or refusal. Tier 3 is the end of the ladder.

| Exit | Meaning | Output |
|------|---------|--------|
| 0 | content | stdout: the tier label line, a blank line, the markdown |
| 1 | every tier failed | stderr: one line per tier with its error |
| 2 | usage error | stderr: usage |
| 3 | refused, or robots.txt could not be read | stderr: where and why; the retrieval ends |

- `--from 3` when the user says "use browser"; `--from 2` for a domain whose Tier 1 already failed with an empty body or a timeout. `--max 2` stops before Interceptor. `--json` prints one object with `status`, `tier`, `label`, `markdown` and `errors`.
- `bun Tools/MarkdownPreCheck.ts robots "<url>"` checks one URL against robots.txt (exit 3 when disallowed).
- Crawling a section of a site: `Workflows/Crawl.md` (`Tools/Fetch.ts` per page).

## Guards

- Exit 1 and exit 3 are the end. No other service, proxy or scraping product is tried after them.
- Exit 3 ends the retrieval, including a robots.txt that could not be fetched (a mistyped host shows up here). A page refused at any tier never goes to Tier 3, and a CAPTCHA is never solved for the site.
- Crawl-discovered links never reach Tier 3: they come from page content and would run in the user's signed-in browser. A crawl fetches them with `--max 2`.
- A crawl above 20 pages needs the user's yes first, and no crawl goes past 50 pages.
- WebFetch is never a tier: it returns a model's summary of the page, not the page.

## Facts and gotchas

- Tier 3 drives the user's own Chrome profile through Interceptor, so a page renders as it does for them, signed in. Check that the delivered text holds nothing private the user did not ask for.
- Refusal detection is a marker scan (`captcha`, Cloudflare challenge, `access denied` and similar) over a short page or an error page. The refusal line names the marker; read it before reporting, since a short page that mentions CAPTCHA reads as a refusal.
- Requests declare the user agent `LifeOS-BrightData/1.0`, the agent name robots.txt rules are matched against.
- The skill keeps its upstream name; it no longer uses any Bright Data service.

## Execution Log

After each workflow, build a record with the actual UTC timestamp, workflow name, brief input summary, status (`ok` or `error`), and elapsed seconds:

```json
{"ts":"ISO8601","skill":"bright-data","workflow":"WORKFLOW_USED","input":"brief summary","status":"ok","duration_s":0}
```

Serialize the record with `JSON.stringify(record) + "\n"`. Prefer the host's append-capable file-write tool to append it to `memory/SKILLS/bright-data/execution.jsonl` under the Soma home, creating the parent directory if needed. If only replacement writes are available, write this single record to a new `execution-<UTC timestamp>-<unique suffix>.jsonl` in the same directory without replacing any existing file. Use a filename-safe UTC timestamp and a fresh random suffix. Keep all user-derived values in the JSON data, outside shell commands. Logging is complete when the written line parses as one JSON object and prior files and entries are preserved.
