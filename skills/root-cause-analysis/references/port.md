# Port reference

Ported from `danielmiessler/PAI`, `LifeOS/install/skills/RootCauseAnalysis`, commit `fb9aef4640a73feae4c2e6483b26f58491ce2665`. The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice. It replaces the earlier port of commit `2fde1bbe9e8f280cd4998e244b53e3c66f3dc8b9`; git keeps that text.

All eight upstream files are present under their upstream names: `SKILL.md`, `Foundation.md`, `MethodSelection.md` and the five files in `Intents/`.

## Adaptations

- Skill names are the Soma names.
- `## Ideal State` is `## Ideal result`. In `SKILL.md` it holds the text confirmed in S19-pre; the upstream bullets that still apply are under `## Guards`, where the three-factor target is a prompt to keep looking rather than a count to reach.
- `SKILL.md` keeps instance repairs, detection and investigation steps out of the corrective actions, and the template in `Intents/Postmortem.md` lists them in their own sections, because upstream's template lists them as action items and the confirmed ideal result requires every corrective action to prevent a class of recurrence.
- `SKILL.md` limits reads of supplied paths to the working directory, which is the manifest's filesystem scope.
- The examples in `Intents/FaultTree.md` and `Intents/Postmortem.md` differ from upstream: a cut set is accepted only against a stated risk threshold, every action has an individual owner, and the migration action is a blocking check, because a PR template enforces nothing.
- The upstream `evals`, `metadata` and `version` frontmatter is dropped. The description, `effort` and `context` stay as this member had them.

## Later upstream releases

Checked on 2026-12-14 against LifeOS `v10.0.215.1` and `v10.0.311.1`: the only change to this skill since the pinned commit is the `version:` line of `SKILL.md`, so the pin stays.

## Upstream omissions

- The upstream user-customization overlay (the `Data & Config` section) is omitted, because Soma has no such overlay. There is no `Setup.md`.

## Files from the earlier port that are gone

- `Workflows/FaultTree.md`, `Workflows/Fishbone.md`, `Workflows/FiveWhys.md`, `Workflows/KepnerTregoe.md` and `Workflows/Postmortem.md`: upstream replaced them with the `Intents/` files of the same names, which state the ideal result and leave the method to the model.
- The `Execution Log` section and its manifest grants: upstream has none, and `soma skill check` reports it as ceremony. Logs already written stay where they are.
