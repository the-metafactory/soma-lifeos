# ExtensiveResearch

A verified, confidence-tagged research report from 7 explorers and 2 blind verifiers across all five vendors, plus community voices when lived experience matters.

## Guards

- Community slots never replace the vendor roster; both verifiers stay when they run.
- Grok's brief never carries anything but public material; when the question carries Restricted Data its slot becomes a Claude slot and the response says so.
- No finding is promoted to `[HIGH]` when the verifiers timed out.
- No URL is delivered when its page does not support the claim it is cited for.

## Route notes

### What the run produces

- The report draws on all five vendors (Claude, Gemini, OpenAI/Codex, Grok, Perplexity), each contributing at least one of the 7 explorers + 2 verifiers; a roster missing OpenAI or Grok is incomplete unless the response names why (Grok swapped out because the question carried Restricted Data).
- The verifiers worked blind to the explorers: their prompts are topic-level, and they had no access to explorer reasoning, only the topic and their own research.
- Seven unique explorer angles, each a diverse research direction, and the two verification angles existed before any agent launched.
- When the request carries a sentiment or lived-experience signal, the report also quotes real people's experiences from Reddit and X with URLs, alongside the nine agents' findings. A vendor the host cannot reach is filled by one of its own subagents on that angle, and the report names the swap.
- Every explorer finding is cross-referenced against the verifier results (the verifiers never saw the claims, so one they did not reach counts as not verifier-checked), its confidence set by the synthesis rules in the Tool contract, and every conflict between explorers or with verifiers shows both sides.
- Every delivered URL passed the verifier in `../UrlVerificationProtocol.md` (the page body checked against the key phrase its citation depends on, not only by status), and a URL that does not support its claim was dropped.
- The report arrives within the 120-second hard timeout with non-responsive agents named, and both the saved report and the returned answer carry what Output format names, research metrics included.

### Inputs

- User says "extensive research" or "do extensive research"
- Deep-dive analysis needed
- Comprehensive multi-domain coverage required

### Tool contract

**Mode:** 7 explorers + 2 verifiers across all five vendors (Claude, Gemini, OpenAI/Codex, Grok, Perplexity) | + community slot on lived-experience questions | **Timeout:** 120 seconds

The explorer-verifier split follows Nomad (arXiv:2603.29353): **7 explorers** for breadth, **2 verifiers** for trustworthiness.

```
All 9 agents launch simultaneously in one message.
Verifier prompts are topic-level (not claim-level) so they work without explorer results.
Synthesis cross-references explorer findings against verifier findings with confidence tags.
```

Agents pre-filter their URLs before returning when they can. That pre-filter verifies nothing: every URL that reaches the synthesis goes through `../UrlVerificationProtocol.md` before delivery.

**Source routing check** (`../SourceRoutingProtocol.md`): scan the user's request for sentiment or lived-experience signals: "fans thought", "ratings of", "best | worst | favorite", "reactions to", "consensus on", event + recent date, or any question whose answer depends on what people who tried it experienced (patients, users, owners, customers choosing between providers or products).

- **Signal fires → add community slots (never replace the vendor roster).** Walk the API-first cascade in `../SourceRoutingProtocol.md`:
  - **Slot A (Reddit, Tier-1 API):** general-purpose subagent calls the Reddit JSON API via Bash + `curl -A "soma-research/1.0"` against 2-4 relevant subreddits (`search.json?q=…&restrict_sr=1&sort=top&t=all` for evergreen questions, `top.json?t=week` for events). If the API rate-limits or returns 403, report it. Returns verbatim quotes with thread URLs and scores. Keep the raw JSON in the run's work directory, or the path the request names.
  - **Slot B (X / Twitter):** use the installed X reader/search skill if one exists (check local skills first); otherwise X API v2 recent-search with `X_BEARER_TOKEN` in an `Authorization` header. Slots A and B may share one agent.
  - **Slot C (YouTube, optional):** Data API v3 if `YOUTUBE_API_KEY` is set; otherwise `fabric -y` on the top 3 videos, with comments reported as a gap.
- **No signal → the nine-agent roster below, unchanged.**

Verification angles: "verify the most important claims about [topic]" and "find contradictory evidence about [topic]". When the source routing signal fired, the community slot(s) launch in the same message as the nine agents below.

**One message launching all agents:**

Each agent is a subagent of the host, on the named vendor where the host can reach it (a researcher role, a CLI or an API). Its brief is one search angle, with "tag each finding [HIGH], [MED] or [LOW] with the URL you opened for it; a page you did not fetch is not a source".

| Slot | Vendor | Brief |
|------|--------|-------|
| Explorer 1, 2 | Claude | angle 1 and 2: academic depth, strategic analysis |
| Explorer 3, 4 | Gemini | angle 3 and 4: multi-perspective, cross-domain |
| Explorer 5 | Codex | angle 5: primary sources (studies, official data, docs) |
| Explorer 6 | Grok | angle 6: current discourse on X; public material only, and a Claude slot instead when the question carries restricted data |
| Explorer 7 | Claude | angle 7: contrarian framing, durable facts over trending narrative |
| Verifier 1 | Perplexity | independently verify the most cited facts, numbers and dates about the topic against primary sources |
| Verifier 2 | Claude | find contradictory evidence, debunked claims and common misconceptions about the topic |

Each agent gets one focused angle and returns as soon as it has findings. **Hard timeout: 120 seconds**, then proceed with whatever has returned.

**Synthesis rules:**

- **Raise or lower confidence** (tags as defined in `Verify.md` § Output format): Explorer claim `[MED]` + verifier confirmed → `[HIGH]`. Explorer claim `[HIGH]` + verifier contradicted → `[CONFLICT]`
- **URL check:** every remaining URL goes through the verifier in `../UrlVerificationProtocol.md`; an UNSUPPORTED result is unverified until the page itself has been read, and a URL that does not support its claim is dropped.

Results take ~60-90 seconds; the verifiers run in parallel with the explorers.

When agents or checks fail:

- If verifier agents time out → follow the timeout rule in `Verify.md` § Graceful Degradation, and report the findings as not verifier-checked
- If only 1 explorer returns → skip cross-check; the URL check still runs
- If the parallel URL check fails → the sequential fallback in `../UrlVerificationProtocol.md`

### Output format

**Saved report** (a markdown file in the run's work directory, or the path the request names):
```markdown
## Executive Summary
[2-3 sentence overview]

## Verified Findings
### [Theme 1]
- [HIGH] Finding (confirmed by: explorer + verifier)
- [MED] Finding (single source, not independently verified)

### [Theme 2]
- [HIGH] Finding (multiple explorers agree)
- [CONFLICT] Finding A vs Finding B (see Conflicts section)

## Unique Insights by Source
- **Claude**: [analytical depth + contrarian perspectives]
- **Gemini**: [cross-domain connections]
- **OpenAI/Codex**: [primary-source findings]
- **Grok**: [X discourse, LOW until confirmed]
- **Community**: [verbatim experiences from Reddit/X, when the slot ran]
- **Verifiers**: [what was confirmed/refuted]

## Conflicts & Low-Confidence Items
⚠️ CONFLICT on [topic]:
  Explorer (Claude): [claim] — [source]
  Verifier (Perplexity): [contradicting claim] — [source]
  Status: Unresolved

📉 LOW CONFIDENCE:
- [claim] — could not independently verify
```

**The returned answer** carries:

- The synthesized answer first, by theme, with confidence tags.
- Each conflict and each low-confidence item, with both sides and their sources.
- Verbatim community experiences with URLs, when the community slot ran.
- The path to the saved report.
- Research metrics:

```markdown
📈 RESEARCH METRICS:
- Total Agents: 9 (7 explorers + 2 verifiers) + N community
- Explorer Types: Claude(3), Gemini(2), Codex(1), Grok(1)
- Verifier Types: Perplexity(1), Claude(1)
- Findings: N HIGH | N MED | N LOW | N CONFLICT
- URLs verified: N/N
```
