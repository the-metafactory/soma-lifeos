# Retrieve

Hard-to-fetch content retrieved through a 3-layer ladder (built-in tools, a real browser session for pages you can open yourself, a fetch or scraping skill where the site's terms allow it) and archived with a record of the layers used. When a site blocks automated access, the intent stops and reports the block.

## Guards

- Not used for simple requests without a signal of difficulty ("Read this page", "Get content from [URL]" and the like go to WebFetch directly), and not for research questions ("research X", "find information about X" stay with the other research intents).
- Working artifacts are never deleted.
- A site's block, CAPTCHA, login wall or rate limit is never worked around; it is reported.

## Route notes

### What the run produces

- The content the user asked for is delivered, retrieved at the cheapest layer that works: Layer 1 built-in tools, Layer 2 a real browser session through the `interceptor` skill (JavaScript-rendered pages, or pages behind the user's own signed-in session), Layer 3 the `bright-data` skill (markdown fetches and section crawls) or the `apify` skill (platform actors), on a site whose terms allow it. A higher layer appears only when the decision tree calls for it or the layer below failed with an error listed under Error Handling & Escalation.
- When the `Accept: text/markdown` probe returns a markdown body (it starts with YAML frontmatter `---` or a `# ` heading rather than `<!DOCTYPE`/`<html`), that body is the content, with no WebFetch pass on top.
- When a site refuses automated access (an explicit block, a CAPTCHA, a login wall, a robots.txt disallow or terms that forbid it), the user gets that reason, the URL, and the options that remain: the site's official API or data export, the user opening the page themselves, or skipping the source. No layer is used to get past the refusal.
- Raw content, notes and error logs, then the final content with a `README.md` (template under Output format) recording which layers were used and why, are in the run's work directory, or the path the request names, confirmed present.

### Inputs

A URL or topic plus a signal of difficulty from the user, such as:
- "I can't get this content"
- "Having trouble retrieving this"
- "Site is blocking me"
- "Keeps giving me CAPTCHA"
- "Rate limited when trying to get this"
- "Tried to fetch but failed"
- "Need a JavaScript-rendered page read"
- "Need several pages from one site"

Routine requests with no such signal ("What does this site say", "Fetch this article", "Check this URL") go to WebFetch directly.

### Tool contract

```
Layer 1: Built-in tools (fast, simple)
  ↓ (page needs JavaScript rendering, or the user's own signed-in session)
Layer 2: Skill("interceptor") (a real Chrome profile, the page as it renders for the user)
  ↓ (many pages of one site, or a documented platform data product, and the site's terms allow it)
Layer 3: Skill("bright-data") or Skill("apify"), used within the target site's terms
```

#### Decision tree

**Start with Layer 1 (built-in) if:**
- Simple public webpage
- Standard HTML content
- Quick one-off fetch

**Use Layer 2 (`interceptor`) if:**
- Layer 1 returned an empty shell because the page renders with JavaScript
- The page needs the user's own signed-in session and the user has asked for it

**Use Layer 3 (`bright-data` or `apify`) if:**
- The task is a multi-page crawl or a platform data pull, and the site's terms and robots.txt allow it
- A platform actor fits the data (`apify`, a paid product: ask first beyond a single cheap call)
- Need RAG-optimized content (markdown format for LLM processing)

#### Error Handling & Escalation

**Layer 1 errors that move to Layer 2:**
- Empty content returned because the page is built client-side
- A page the user can open themselves and asked to have read

**Layer 1 or 2 refusals that stop the retrieval and are reported:**
- HTTP 403 or 401 that is a deliberate block
- HTTP 429 (rate limited): back off, then report if it persists
- CAPTCHA challenge or bot-check page
- Login wall the user did not ask to be used
- robots.txt disallow, or terms that forbid automated access

**Layer 3 failures are reported:**
- The skill returned no data or the site's terms do not allow the pull
- Requires manual intervention or login
- Legal or terms concerns with collecting the data

#### Layer 1: Built-in Tools

**Pre-fetch: Markdown Content Negotiation (Cloudflare).** Sites behind Cloudflare (Pro+) that have enabled [Markdown for Agents](https://blog.cloudflare.com/markdown-for-agents/) serve server-side converted markdown via `Accept: text/markdown`. Non-Cloudflare sites simply ignore the header -- zero downside. The `bright-data` skill runs the same pre-check.

```bash
body=$(mktemp /tmp/research-body.XXXXXX) && headers=$(mktemp /tmp/research-headers.XXXXXX) &&
  result=$(curl -q -sS --globoff --noproxy '*' --connect-to "::$IP:" --proto '=https,http' -H "Accept: text/markdown" -D "$headers" -o "$body" -w '%{http_code} %{redirect_url}' "$URL") &&
  printf 'result %s\nbody %s\nheaders %s\n' "$result" "$body" "$headers" &&
  case $result in 2??\ *) head -5 "$body" ;; esac
```

- `$URL` goes in through a quoted heredoc, `$IP` is an address of the host that was just resolved and passed the check in `../UrlVerificationProtocol.md` § Guards (resolve every address, refuse a forbidden one, request only a checked address, at most 5 hops; each 3xx redirect URL goes back through the same check), and the printed `body` file holds the whole response for extraction and archiving
- Every request gets its own files. Use a body only when `curl` succeeded with a 2xx status, then copy it into the run's work directory under a name for that URL
- Also check `Content-Type: text/markdown` header and `x-markdown-tokens` header
- Cloudflare may report `content-type: text/html` even when the body is markdown, so judge by the body format, not the header
- If body is HTML → proceed to WebFetch as normal
- ~80% fewer tokens, a more accurate server-side conversion, and free

**WebFetch** fits simple HTML pages, public content, one-off fetches:
```typescript
// Fetch and extract specific information
WebFetch({
  url: "https://example.com/page",
  prompt: "Extract the main article content and author name"
})
```

**WebSearch** finds content when you have keywords but not URLs:
```typescript
// Search for content, get URLs, then fetch them
WebSearch({
  query: "latest React 19 features documentation",
  allowed_domains: ["react.dev"]
})
```

#### Layers 2 and 3: the owning skills

The tool calls for these layers live with the skills that own them, so this intent names only the hand-off:

- **Layer 2, `Skill("interceptor")`.** Drives a real Chrome profile so a JavaScript-rendered page, or a page behind the user's own sign-in, renders as it does for the user.
- **Layer 3, `Skill("bright-data")` and `Skill("apify")`.** `bright-data` fetches single URLs as markdown and crawls a section of a site; `apify` runs platform actors for social, business and e-commerce data. Both are used within each target site's terms, and neither is used after a site has refused access.

### Output format

**Files (in the run's work directory, or the path the request names):**
```
{work directory}/
├── raw-content/
│   ├── page1.md (Layer 2 output)
│   ├── page2.md (Layer 2 output)
│   └── page3.md (Layer 2 output)
├── processed/
│   ├── combined-content.md
│   └── extracted-features.json
├── metadata.json (URLs, layers used, timestamps)
└── errors.log (failed attempts, escalations)
```

**Final result:**
```
{work directory}/2025-10-26_react19-documentation/
├── README.md (retrieval documentation)
├── content.md (final extracted content)
├── metadata.json (sources, layers used, timestamps)
└── summary.md (key extracted information)
```

**README.md Template:**
```markdown
# Retrieval: [Site/Topic]

**Date:** YYYY-MM-DD
**Target:** [URLs or site description]
**Layers Used:** Layer 1 / Layer 2 / Layer 3

## Retrieval Request
[Original request]

## URLs Retrieved
- URL 1
- URL 2
- URL 3

## Layers & Tools Used
- Layer 1: WebFetch (success/failed)
- Layer 2: `interceptor` (success/failed/not used)
- Layer 3: `bright-data` or `apify`, actor used (success/failed/not used)

## Challenges Encountered
- Access refused (block, CAPTCHA, login wall, rate limit): Yes/No, with the reason if yes
- JavaScript rendering: Yes/No

## Output Files
- content.md: Final extracted content
- metadata.json: Source tracking
- summary.md: Key information extracted

## Notes
[Any limitations, challenges, or follow-up needed]
```

### Examples

| Request | Path |
|---|---|
| "WebFetch returns an empty page for https://example.com/article" | WebFetch (Layer 1), then the `interceptor` skill to render the page in a real browser |
| "Get content about React 19 from the top 5 search results" | WebSearch for the URLs and parallel WebFetch on each; a page that refuses automated access is reported, not worked around |
| "This site shows me a CAPTCHA" | Report the CAPTCHA and the URL; offer the site's official API or data export, or the user opening the page themselves |

### References

#### Layer Comparison Matrix

| Feature | Layer 1 (Built-in) | Layer 2 (`interceptor`) | Layer 3 (`bright-data` / `apify`) |
|---------|-------------------|-----------------------|------------------------------|
| Speed | Fast (< 5s) | Medium (10-30s) | Slower (30-60s) |
| JavaScript rendering | Limited | Full | Full |
| User's signed-in session | No | Yes, when asked | No |
| Batch operations | Manual | One page at a time | Crawls and batches |
| Search integration | Basic | No | No |
| Specialized extraction | No | No | Yes (`apify` actors) |
| Cost | Free | Free | `bright-data` free, `apify` paid |
| Best for | Simple pages | Rendered or signed-in pages | Crawls and platform data within site terms |
