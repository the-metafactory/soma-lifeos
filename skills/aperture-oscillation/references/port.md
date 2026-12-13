# Port reference

Ported from `danielmiessler/PAI`, `LifeOS/install/skills/ApertureOscillation`, commit `fb9aef4640a73feae4c2e6483b26f58491ce2665`. The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice. It replaces the earlier port of commit `2fde1bbe9e8f280cd4998e244b53e3c66f3dc8b9`; git keeps that text.

Both upstream files are present under their upstream names: `SKILL.md` and `Intents/Oscillate.md`. No upstream file is omitted. This member upstream has no user-customization overlay and no `Setup.md`.

## Adaptations

- The skill name is the Soma name.
- `## Ideal State` is `## Ideal result`. In `SKILL.md` it holds the text confirmed in S19-pre, which replaces both upstream bullets.
- The routing of angle questions to iterative-depth is gone from `SKILL.md` and `Intents/Oscillate.md`, because this pack retired that skill. A target and context with no scope difference now stops with that statement.
- `## Anti-criteria` in `Intents/Oscillate.md` is `## Guards`.
- The synthesis and the output template say which design decision the coherence verdict confirms or changes, to match the confirmed ideal result.
- The routing row, the context sources for missing inputs and both examples are reworded for Soma.
- The upstream `evals`, `metadata` and `version` frontmatter is dropped. The description and `effort` stay as this member had them.

## Files from the earlier port that are gone

- `Workflows/Oscillate.md`: upstream replaced it with `Intents/Oscillate.md`, which states the ideal result and leaves the method to the model. The boxed pass templates, the Algorithm phase diagrams and the agent-mode prompt went with it.
- The `Core Concept`, `Use / Win` and `Quick Reference` sections of `SKILL.md`: upstream dropped them.
- The `Execution Log` section and its manifest grants: upstream has none, and `soma skill check` reports it as ceremony. Logs already written stay where they are.
