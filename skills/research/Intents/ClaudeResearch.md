# ClaudeResearch

Web research on one question through the host's built-in web search, decomposed into parallel targeted sub-queries.

## Guards

- No more than 8 sub-queries are run from one decomposition.
- No API keys or paid research vendors are used: this intent uses the host's built-in web search only.
- No research runs without a research question; a missing question gets the usage line instead.

## Route notes

### What the run produces

- The answer rests on 4-8 targeted sub-queries, the original question among them, that together cover the angles this question needs (often background, current-year developments, technical detail, alternatives, expert analysis and implications).
- The answer includes findings from the sub-queries run through the host's web search and from follow-up searches on what those initial findings turned up.
- The answer is one comprehensive synthesis of all findings, from the first round and the follow-ups alike.

### Tool contract

Reached through `Skill("research", "claude research <your question>")`. It uses the host's own web search (Claude's WebSearch on a Claude host), so no API keys are needed. The sub-queries run in parallel, and the follow-up searches run before the answer is written.
