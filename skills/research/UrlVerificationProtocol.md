# URL Verification Protocol

Applies to every research intent, whatever the route: one tool call, parallel calls, subagents, agent teams or a loop. A URL goes into an answer only when it was fetched and its page supports the claim it is cited for.

## Why

Search tools and research agents invent URLs: a real domain with a fabricated path, an article title that was never published, a page since deleted or moved. A status code proves only that something answered: a login wall, a soft 404 or an unrelated page also returns 200. A fetch tool that returns a model's summary of a page cannot confirm that a citation is supported.

## Verdicts

Pair each URL with the key phrase its citation rests on (a name, number or quote the claim needs), fetch the page itself, and look for the phrase in its visible text at the final URL, not only in a script, style or comment.

| Verdict | Meaning | Action |
|---------|---------|--------|
| SUPPORTED | the phrase is on the page | keep, once the surrounding text says what is claimed |
| UNSUPPORTED | the page loads and the phrase is absent | read the page (a real browser through `interceptor` when it renders with JavaScript) and keep the URL only if it supports the claim |
| DEAD | a non-2xx status, a "not found" or login page, or a redirect to the site's homepage | remove |

A finding that was `[HIGH]` on the strength of a removed URL drops to `[MED]`.

## Guards

- Cited URLs are text someone else chose. Fetch only public `http` and `https` destinations: never a loopback, private, link-local or cloud-metadata address, including one a redirect leads to. Such a URL is DEAD.
- A subagent's report that a URL resolves is a pre-filter, never the verification. The run delivering the answer checks each URL.
- An unchecked URL is never delivered. When parallel checks fail, run them one after another.

## Route notes

A raw fetch gives the page rather than a summary:

```bash
curl -sSL --max-time 20 --max-redirs 5 --proto '=https,http' -o page.html -w '%{http_code} %{url_effective}\n' "$URL"
rg -i -F -- "$PHRASE" page.html
```

Put `$URL` and `$PHRASE` in through quoted heredocs, since both come from outside. `curl` follows redirects without checking the destination, so read the final URL it prints against the first guard.
