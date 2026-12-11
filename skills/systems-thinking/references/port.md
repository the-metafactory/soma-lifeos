# Port reference

Ported from `danielmiessler/PAI`, `LifeOS/install/skills/SystemsThinking`, commit `fb9aef4640a73feae4c2e6483b26f58491ce2665`. The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice. It replaces the earlier port of commit `2fde1bbe9e8f280cd4998e244b53e3c66f3dc8b9`; git keeps that text.

All nine upstream files are present under their upstream names: `SKILL.md`, `Foundation.md`, `Archetypes.md`, `LeveragePoints.md` and the five files in `Intents/`.

## Adaptations

- Skill names are the Soma names, and `art` stays optional with a diagram-source fallback.
- `## Ideal State` is `## Ideal result`. In `SKILL.md` it holds the text confirmed in S19-pre; the upstream bullets that still apply are under `## Guards`.
- The upstream `evals`, `metadata` and `version` frontmatter is dropped. The description, `effort` and `context` stay as this member had them.
- `Intents/ConceptMap.md` loses the three lines about mapping upstream's own Algorithm documentation and its knowledge archive, which Soma does not have.
- The skill-library example in `SKILL.md` names no particular library.
- The reference to upstream's multi-round ideation workflow is dropped, because this pack retired it.

## Upstream omissions

- The upstream user-customization overlay (the `Data & Config` section) is omitted, because Soma has no such overlay. There is no `Setup.md`.
- The empty `Gotchas` placeholder section is omitted.

## Files from the earlier port that are gone

- `Workflows/CausalLoop.md`, `Workflows/ConceptMap.md`, `Workflows/FindArchetype.md`, `Workflows/FindLeverage.md` and `Workflows/Iceberg.md`: upstream replaced them with the `Intents/` files of the same names, which state the ideal result and leave the method to the model.
- The `Execution Log` section and its manifest grants: upstream has none, and `soma skill check` reports it as ceremony. Logs already written stay where they are.
