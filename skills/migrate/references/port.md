# migrate port

Ported from `danielmiessler/PAI`, `Releases/v5.0.0/.claude/PAI/TOOLS/`, commit `2fde1bbe9e8f280cd4998e244b53e3c66f3dc8b9` (the commit the skill's `upstream:` block pins). The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice.

Every tool resolves paths under `$SOMA_HOME` (default `$HOME/.soma`), not under a `.claude` directory. `bun <tool> --help` exits 0 (covered by `test/ported-tools.test.ts`).

## Tools

| Tool | Adaptation |
| --- | --- |
| `Tools/MigrateScan.ts` | The proposal queue is `memory/MIGRATION/migration-proposals.jsonl` under the Soma home. Added `--help`. Two upstream author-specific classifier words and a DA name are removed. |
| `Tools/MigrateApprove.ts` | `MEMORY/...` targets map to `memory/...`; `TELOS/` targets map under the `profile` directory and `USER/X` maps to `profile/X`; a proposal whose commit fails stays in the queue; `memory/feedback` maps to `memory/feedback`. Added `--help`. |
