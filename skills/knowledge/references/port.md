# knowledge port

Ported from `danielmiessler/PAI`, `Releases/v5.0.0/.claude/PAI/TOOLS/`, commit `2fde1bbe9e8f280cd4998e244b53e3c66f3dc8b9` (the commit the skill's `upstream:` block pins). The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice.

Every tool resolves paths under `$SOMA_HOME` (default `$HOME/.soma`), not under a `.claude` directory. `bun <tool> --help` exits 0 (covered by `test/ported-tools.test.ts`).

## Tools

| Tool | Adaptation |
| --- | --- |
| `Tools/KnowledgeHarvester.ts` | Memory root is `memory` under the Soma home. The auto-memory source is `memory/AUTO` (upstream read a `.claude/projects` directory keyed on the OS user name); the `USER` requirement is gone. |
| `Tools/KnowledgeGraph.ts` | Reads `memory/KNOWLEDGE` under the Soma home. |
| `Tools/MemoryRetriever.ts` | Reads `memory/KNOWLEDGE`. Optional LLM compression uses the script named by `SOMA_INFERENCE_TOOL`; without it the text is truncated (upstream's `Inference.ts` is not in Soma). |
| `Tools/SessionHarvester.ts` | Reads transcripts from `SOMA_SESSIONS_DIR` (default `memory/episodic/sessions`). Upstream's hook-library import is replaced by the two small helpers it used, inlined. Soma's session digests are not Claude Code transcripts, so point `SOMA_SESSIONS_DIR` at a directory of transcript `.jsonl` files for a useful run. |
