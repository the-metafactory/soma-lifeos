# Port reference

Ported from `danielmiessler/PAI`, `LifeOS/install/skills/RedTeam`, commit `fb9aef4640a73feae4c2e6483b26f58491ce2665`. The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice. It replaces the earlier port of commit `2fde1bbe9e8f280cd4998e244b53e3c66f3dc8b9`; git keeps that text.

Present under their upstream names: `SKILL.md`, `Integration.md`, `Philosophy.md`, `Intents/ParallelAnalysis.md` and `Intents/AdversarialValidation.md`.

## Upstream files omitted

- `Intents/TestIdea.md`, `Intents/UpdateModels.md`, `Intents/ViewModels.md`, `References/WorldModelOutputFormat.md` and `References/WorldModelTemplate.md`: the world-model lane that upstream folded in from world-threat-model, which this pack retired.
- `Setup.md`: it sets up the world models and the model vendors of upstream's full runs, and Soma has neither.

## Other upstream omissions

- The upstream user-customization overlay (the `Data & Config` section) is omitted, because Soma has no such overlay.
- The world-model passages of `SKILL.md`: the time-horizon paragraph, the model storage section, and its examples, gotcha and ideal-state bullets.
- The calls to upstream's inference tool and the split of attackers across model vendors. Attackers run as the host's own subagents; the inline and no-agents rules stay.

## Adaptations

- Skill names are the Soma names. `first-principles`, `research` and `extract-wisdom` are optional with fallbacks.
- `## Ideal State` is `## Ideal result`. In `SKILL.md` it holds the text confirmed in S19-pre; the upstream bullets that still apply are under `## Guards`.
- The upstream `evals`, `metadata` and `version` frontmatter is dropped. The description and `effort` stay as this member had them.
- Personas do not look up live evidence, because this member declares no network access; upstream lets them.
- `Intents/AdversarialValidation.md` lets the critic report that a proposal has no material flaw, where upstream requires at least one per proposal. Its example no longer credits one proposal with a safeguard none proposed.
- The full-pass example in `Intents/ParallelAnalysis.md` leads with the fundamental flaw and gives each counter-argument point a severity, claim and fix.
- `SKILL.md` keeps this member's gotcha about prototyping an engineering approach before red-teaming it, which upstream does not have.

## Files from the earlier port that are gone

- `Workflows/ParallelAnalysis.md` and `Workflows/AdversarialValidation.md`: upstream replaced them with the `Intents/` files of the same names, which state the ideal result and leave the method to the model.
- The `Execution Log` section and its manifest grants: upstream has none, and `soma skill check` reports it as ceremony. Logs already written stay where they are.
- The `agents` optional integration: attackers run as the host's own subagents.
