# Research Quick Reference

## Route notes

| Trigger | Mode | Roster | Verification |
|---------|------|--------|--------------|
| "quick research", "minor research" | Quick | one discovery query, no agent | each URL checked; the venue's own page for existence and hours |
| "research", "research this" | Standard | four vendors as tool calls, plus Grok when X is a plausible source | cross-check in synthesis |
| "extensive research" | Extensive | 7 explorers + 2 verifiers | two verifier subagents beside the explorers |
| "deep investigation", "investigate [topic]" | Deep | progressive iteration | profile spot checks |

**Confidence tags:** `[HIGH]` `[MED]` `[LOW]` `[CONFLICT]`, defined in `Intents/Verify.md`. `Intents/ExtractAlpha.md` holds the extract-alpha shape and `Intents/Retrieve.md` the ladder for hard-to-fetch content.
