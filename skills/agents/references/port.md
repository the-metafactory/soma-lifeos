# agents port

Ported from `danielmiessler/PAI`, `Releases/v5.0.0/.claude/PAI/TOOLS/`, commit `2fde1bbe9e8f280cd4998e244b53e3c66f3dc8b9` (the commit the skill's `upstream:` block pins). The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice.

`CrossVendorAudit.ts` resolves its paths under `$SOMA_HOME` (default `$HOME/.soma`). `ComposeAgent.ts` still uses upstream's `~/.claude` paths for its traits and saved agents. `bun <tool> --help` exits 0 (covered by `test/ported-tools.test.ts`).

## Tools

| Tool | Adaptation |
| --- | --- |
| `Tools/CrossVendorAudit.ts` | Reads and writes `memory/WORK`, `memory/VERIFICATION` and `memory/OBSERVABILITY` under the Soma home. The codex binary is `codex` on PATH (checked with `Bun.which`), declared in `depends_on.tools`. Added `--help`. |

## Other changes

- `ForgeContext.md`: upstream's `ForgeProgress.ts` wrapper is not ported. Forge calls `codex exec` directly with the same model, reasoning-effort and sandbox flags, and the sentences about the wrapper and its Pulse progress channel are removed. The 300 s bound is the Bash tool timeout on the call, and the wrapper's JSON verdict line is gone.
- `Data/Teams/*.yaml` (eight team configs) are restored from upstream commit `3baba67056a0cd7142aaf5af5a68ed162d461efc`'s `Releases/v5.0.0/.claude/skills/Agents/Data/Teams/`. The pinned commit above does not carry them; upstream later removed that folder. Only `expertise_path` changed, to `$SOMA_HOME/memory/TEAMS/<team>/expertise.md`.
- The scripted workflows, the ten role context files and `Tools/LoadAgentContext.ts` are removed: the role files pointed at files this pack does not have. A caller of `LoadAgentContext.ts` reads the context file directly (`CatoContext.md`, `ForgeContext.md` or its own) and passes the text in the brief, or builds a brief with `ComposeAgent.ts --traits`. `SKILL.md`, `Observers.md`, `CatoContext.md` and `ForgeContext.md` state results, limits and facts.
