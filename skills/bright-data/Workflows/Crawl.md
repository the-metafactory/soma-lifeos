# Crawl

**Contents:** Ideal State · Anti-criteria · Inputs · Tool contract · Output format · Examples · References

A section of a website crawled by following links, with each page's content and a site map returned as structured results. Every page goes through `Tools/Fetch.ts`, cheapest tier first. There is no paid or hosted crawl: a page the free tiers cannot fetch is listed as failed.

## Ideal State

- The scope is clear before the crawl starts: when the user says "crawl" without a section or a page count, they are asked for one.
- The delivery holds a hierarchical site map of the crawl, each page's content in the requested format, and summary stats (pages crawled, depth reached, time taken).
- Pages that were refused (exit 3) or failed every tier (exit 1) are listed with their reason while the crawl continues.
- The crawl stays in scope: same-domain links only unless the user requests external ones, inside any URL path scope the user specified, deduplicated, and stopped when the queue is empty, the page limit is reached, or the depth limit is reached.
- When more than 50% of pages fail, the user is told, with the most common reason.
- A large result set comes with an offer to write it to a file.

## Anti-criteria

- No crawl above 20 pages starts without the user's confirmation first.
- No crawl goes past its hard cap of 50 pages.
- No link taken from page content opens in the user's signed-in browser: discovered links run with `--max 2`.
- Never crawls anchors (#), mailto:, tel:, javascript:, or static assets (.css, .js, .png, .jpg, .svg, .pdf).

## Inputs

- Starting URL (required)
- Crawl scope: a URL path section, a depth limit and a page limit
- Output format preference (markdown, HTML, JSON)

## Tool contract

### Seed page

Fetch the starting URL with `bun Tools/Fetch.ts "<url>"` and extract its internal links from the markdown it returns.

Deduplicate URLs by normalizing trailing slashes and query params.

### Batch loop

Fetch each queued page with `bun Tools/Fetch.ts "<url>" --max 2` (robots.txt check first, then the pre-check, Tier 1 and Tier 2), adding each fetched page's new internal links to the queue. Exit 3 marks the page refused and exit 1 marks it failed; neither is retried.

**Limits:** the starting URL is depth 0 and each link hop adds one; default max depth 3 (override with user preference). Default page limit 20, the most a crawl may reach without confirmation; the user can ask for more ("crawl up to 40 pages"), which needs their confirmation under Anti-criteria and stops at the 50-page cap.

If rate limited, add a 2-second delay between pages.

## Output format

```markdown
## Crawl Results: [domain]
**Pages crawled:** [N]
**Depth reached:** [N]
**Starting URL:** [URL]

### Site Map
- [URL 1] (depth 0)
  - [URL 2] (depth 1)
  - [URL 3] (depth 1)
    - [URL 4] (depth 2)

### Page Contents

#### [URL 1]
[markdown content]

#### [URL 2]
[markdown content]
...

### Not fetched
- [URL 5]: refused at Tier 1 (HTTP 403: bot challenge)
```

## Examples

- **Section:** "crawl all pages under docs.example.com/api/" → path scope `/api/`, depth 3, the default page limit of 20, so no confirmation is needed.
- **Larger section:** "get all 40 product pages from example.com/products/" → path scope `/products/`, confirm the 40-page limit first.
- **Whole site:** "crawl the entire site" → ask for a section or a page count; the crawl stops at 50 pages.

## References

- `SKILL.md` § Tools: the tiers and `Tools/Fetch.ts`, used for every page.
