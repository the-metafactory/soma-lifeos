# Port reference

Ported from `danielmiessler/PAI`, `LifeOS/install/skills/FirstPrinciples`, commit `fb9aef4640a73feae4c2e6483b26f58491ce2665`. The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice. It replaces the earlier port of commit `2fde1bbe9e8f280cd4998e244b53e3c66f3dc8b9`; git keeps that text.

All four upstream files are present under their upstream names: `SKILL.md` and `Intents/Challenge.md`, `Intents/Deconstruct.md` and `Intents/Reconstruct.md`.

## Adaptations

- Skill names are the Soma names.
- `## Ideal State` is `## Ideal result`. In `SKILL.md` it holds the text confirmed in S19-pre. The upstream bullets that still apply, and the three rules upstream lists after The Core Distinction, are under `## Guards`.
- `Intents/Reconstruct.md` requires a recommended solution to satisfy every hard constraint and achieve the function before simplicity ranks it, because upstream's wording lets an infeasible option win.
- `Intents/Challenge.md` allows a challenge that reclassifies nothing when the evidence supports every original classification, because upstream's two outcomes leave a correct mix of hard and soft constraints no truthful answer.
- The full-run template marks each part as serving the function or as convention and compares the rebuilt solution with the current one, to match the confirmed ideal result.
- The upstream `evals`, `metadata` and `version` frontmatter is dropped. The description and `effort` stay as this member had them.
- The upstream gotcha about measured keep-content is kept under `## Facts and gotchas`, without the upstream test-suite name.
- `Intents/Superior.md` is this pack's addition, adapted from the `Superior` skill of the same upstream commit. It was `Workflows/Superior.md`; only its attribution line (moved here) and its execution-log line are gone.

## Upstream omissions

- The upstream user-customization overlay (the `Data & Config` section) is omitted, because Soma has no such overlay. There is no `Setup.md`.

## Files from the earlier port that are gone

- `Workflows/Challenge.md`, `Workflows/Deconstruct.md` and `Workflows/Reconstruct.md`: upstream replaced them with the `Intents/` files of the same names, which state the ideal result and leave the method to the model.
- The `Execution Log` section and its manifest grants: upstream has none, and `soma skill check` reports it as ceremony. Logs already written stay where they are.
