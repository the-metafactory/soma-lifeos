# Quick Research

A fast answer from one discovery query, or verbatim fan quotes when the question is about sentiment.

## Guards

- No multi-query exploration and no agent: quick mode runs one discovery query. Reading the comments of a thread that query found and checking cited URLs are not further queries.
- If the Reddit call fails, sentiment mode reports the failure; no scraper is used.

## Route notes

### What the run produces

- A sentiment question (the signals in `../SourceRoutingProtocol.md`: "fans thought", "ratings of", "best | worst | favorite", "reactions to", "what people are saying", "consensus on", event + recent date) is answered with verbatim fan quotes, their thread URLs and scores, rather than recap journalism.
- Any other question's answer comes from exactly one well-crafted query to a live-web search, run in this session, with every finding tagged per `Verify.md` § Output format.
- A claim that a venue exists, is open, keeps certain hours or books a certain way matches the official page of the venue or its host property, and every URL delivered passed the verifier in `../UrlVerificationProtocol.md` (Verify Tier 1).
- The answer carries what Output format names, inside the 30-second timeout (target ~10-15 seconds).

### Inputs

**Mode:** One discovery query in the session | **Timeout:** 30 seconds

"quick research" or "minor research", and everyday look-ups that never say "research" (venue, hours, travel, best-of); see SKILL.md § Intent Routing.

### Tool contract

**READ:** `../SourceRoutingProtocol.md` if not already loaded; the sentiment check is mandatory before any lookup.

- **Signal fires → sentiment-mode.** Skip the search call below. Instead, make one discovery call to the Reddit JSON API at the most relevant subreddit + sort: `curl -A "soma-research/1.0" -s "https://www.reddit.com/r/{sub}/top.json?t=week&limit=25"` (or site-wide search if sub is unknown). Parse top 10 posts, then make one more call for the comments of the highest-signal thread (the thread + comments endpoint in `../SourceRoutingProtocol.md`), and return verbatim fan quotes with thread URLs and scores. If the call fails, report it.

**No signal → one call to a live-web search tool with a single focused query.** Perplexity is the known route where the host has a Perplexity tool or key: live retrieval with built-in citations, and the fastest answer to "what is current". Where it does not, use the host's web search and name it in the answer.

**Quoting rule.** The query comes from outside, so in a shell call it goes in through a quoted heredoc, never inside double quotes, where the shell would expand `$(…)` or backticks. No line of the query may be exactly the heredoc delimiter. Tag each finding `[HIGH]`, `[MED]` or `[LOW]` yourself from what the call returns.

### Output format

The content carries:

- The answer first, in a sentence or two.
- Confidence tags on the findings it rests on.
- The verified source URLs, the venue's own page first for existence, hours and booking claims.
- Any conflict between sources, with both sides.
- A note that Standard research would add depth, only when the single query left a real gap.
