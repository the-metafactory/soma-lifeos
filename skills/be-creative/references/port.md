# Port reference

Ported from `danielmiessler/PAI`, `LifeOS/install/skills/BeCreative`, commit `fb9aef4640a73feae4c2e6483b26f58491ce2665`. The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice. It replaces the earlier port of commit `2fde1bbe9e8f280cd4998e244b53e3c66f3dc8b9`; git keeps that text.

Every upstream file except `Setup.md` is present under its upstream name: `SKILL.md`, `ResearchFoundation.md`, `Tools/Diversity.ts`, `Tools/Diversity.help.md`, and `Intents/StandardCreativity.md`, `Intents/MaximumCreativity.md`, `Intents/IdeaGeneration.md`, `Intents/TreeOfThoughts.md`, `Intents/DomainSpecific.md`, `Intents/TechnicalCreativity.md` and `Intents/SyntheticDataExpansion.md`.

## Adaptations

- Skill names are the Soma names.
- `## Ideal State` is `## Ideal result`. In `SKILL.md` it holds the text confirmed in S19-pre. The upstream bullets that still apply are under `## Guards`.
- The second-vendor lane is dropped, because the confirmed ideal result asks for distinct candidates and no particular vendor. `Intents/TechnicalCreativity.md` runs on the substrate's own model: its two-vendor bullets, its tool contract (the upstream inference tool) and the vendor label in its output format are gone, and it asks for at least 5 solutions. `SKILL.md` loses the rule that routes briefs to vendor lanes.
- Multi-round evolution belongs to an upstream skill that this pack does not have, so the routing to it is replaced by a guard that says this skill runs one pass.
- Synthetic-data output goes to `memory/SKILLS/be-creative/synthetic-data/{slug}/` under the Soma home.
- The `Diversity.ts` commands run from the skill's directory.
- `Diversity.ts` differs from upstream in two edge cases: an example with no words is compared by its whole text, so identical copies count as duplicates, and `index` returns `null` for fewer than two examples where upstream returns 1.
- `SyntheticDataExpansion.md` no longer names the upstream eval skill among its consumers.
- `Tools/Diversity.ts` loses its `@author LifeOS System` line, and the `research` fallback says to work from the supplied material and not browse, matching `network: []`.
- The `research` and `art` optional integrations in `SKILL.md` are this pack's addition.
- The upstream `evals`, `metadata` and `version` frontmatter is dropped. The description and `effort` stay as this member had them.

## Upstream omissions

- `Setup.md`: it only sets up the second vendor's login, which this port does not use.
- The upstream user-customization overlay (the `Data & Config` section) is omitted, because Soma has no such overlay.

## Files from the earlier port that are gone

- `Workflows/StandardCreativity.md`, `Workflows/MaximumCreativity.md`, `Workflows/IdeaGeneration.md`, `Workflows/TreeOfThoughts.md`, `Workflows/DomainSpecific.md` and `Workflows/SyntheticDataExpansion.md`: upstream replaced them with the `Intents/` files of the same names, which state the ideal result and leave the method to the model.
- `Workflows/TechnicalCreativityGemini3.md`: replaced by `Intents/TechnicalCreativity.md`. It sent the brief to a third-party model, and the port adds no outbound model path.
- `Examples.md`, `Principles.md`, `Templates.md`, `Assets/creative-writing-template.md` and `Assets/idea-generation-template.md`: upstream dropped them. They restate the method as prompt templates and worked examples.
- The `Execution Log` section and its manifest grants: upstream has none, and `soma skill check` reports it as ceremony. Logs already written stay where they are.
- The manifest's network grant, which only the third-party model workflow used.
