# Port reference

Ported from `danielmiessler/PAI`, `LifeOS/install/skills/Science`, commit `fb9aef4640a73feae4c2e6483b26f58491ce2665` (LifeOS 8.761.0). The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice. The earlier port came from `Packs/Science/src`; git history keeps its text.

## Upstream files

| Upstream file | Here |
|---|---|
| `SKILL.md` | `SKILL.md`, adapted as below |
| `Intents/DefineGoal.md` | `Intents/DefineGoal.md` |
| `Intents/QuickDiagnosis.md` | `Intents/QuickDiagnosis.md` |
| `Intents/StructuredInvestigation.md` | `Intents/StructuredInvestigation.md` |
| `Methodology.md` | `Methodology.md` |
| `Protocol.md` | `Protocol.md` |
| `Templates.md` | `Templates.md` |
| `Examples.md` | `Examples.md` |

Every upstream file is present.

## Adaptations

- `SKILL.md`'s `Ideal State` becomes `Ideal result` with the text the principal confirmed in the-metafactory/soma#1226 (D32). Upstream's other `Ideal State` bullets that still apply moved to `Guards`. The intents' `Ideal State` headings are renamed to `Ideal result` with their text unchanged.
- Upstream routes measured improvement to its hill-climb skill and links that skill's files. Soma has no such skill in this pack (`optimize` is retired), so the member says a measured improvement is a hill-climb outside Science, names the Hillclimb playbook card where installed, and links nothing. Without a hill-climb, `SKILL.md`'s `Tools` section sends the question through StructuredInvestigation. `Methodology.md` no longer claims a tool enforces its invariants in code.
- Upstream `Protocol.md` routes prompt comparisons to its prompt-scoring skill. Soma has no such skill, so the protocol keeps the evidence standard (a paired comparison and a meaningful-difference threshold stated before the run) and names no tool.
- Upstream's description and `NOT FOR` line name its iterative-depth skill, which Soma retired (the-metafactory/soma#1213). The routing line is dropped.
- Council, Research, Interceptor, TDD and Worktree become the pack's kebab-case skill names or plain descriptions.
- `SKILL.md` gains a `Tools` section that keeps the earlier member's optional-integration convention: `research`, `council` and `interceptor`, which `Methodology.md` routes to, each name a fallback. The earlier `development` and `evals` lines go: neither is a member of this pack (`evals` was retired in #65), and the Development and Evaluation rows in `Protocol.md` name kinds of work, not skills.
- The `description` keeps the earlier member's wording except the phrases about designing, measuring and iterating experiments, which now belong to a hill-climb.

## Omitted

- The `Data & Config` section: upstream's per-user customization overlay under its config root. Soma has no such overlay, and the security-updates and annual-reports ports omit it the same way.
- The empty `Gotchas` placeholder.
- Upstream frontmatter `evals`, `metadata` and `version`: LifeOS fields Soma does not read.
- The earlier member's nine `Workflows/` files, `METHODOLOGY.md`'s phase walkthrough and its `Execution Log` section, with the `execution*.jsonl` grants in `arc-manifest.yaml`. Upstream dropped the workflows and has no execution log; `soma skill check` reports the log as ceremony. Logs already written stay where they are.
