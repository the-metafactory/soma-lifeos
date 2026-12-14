# Port reference

Ported from `danielmiessler/PAI`, `LifeOS/install/skills/Council`, commit `fb9aef4640a73feae4c2e6483b26f58491ce2665`. The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice. It replaces the earlier port of commit `2fde1bbe9e8f280cd4998e244b53e3c66f3dc8b9`; git keeps that text.

Five of the six upstream files are present under their upstream names: `SKILL.md`, `CouncilMembers.md`, `OutputFormat.md`, `Intents/Debate.md` and `Intents/Quick.md`.

## Adaptations

- Skill names are the Soma names, and `research` stays optional with a web-tool fallback.
- `## Ideal State` is `## Ideal result`. In `SKILL.md` it holds the text confirmed in S19-pre; the upstream bullets that still apply are under `## Guards`.
- Members run as the host's own subagents instead of upstream's direct model calls split across two vendors. The transcript says the members share one model lineage, and each member is told to return only its statement.
- A host that runs fewer subagents at once than there are seats runs a round in batches, each member still blind to that round's other statements.
- Each member starts without the parent conversation's history, because a host that passes it on would show later batches the statements of earlier ones.
- Model levels, model names, the launch command and upstream's timing for the single Quick round go with the direct calls.
- The upstream `evals`, `metadata` and `version` frontmatter is dropped. The description, `effort` and `context` stay as this member had them.
- The gotcha about the cost of subagent members is dropped, because it compared them with the direct calls.
- The "prototype first" gotcha, this member's own, is restored in `SKILL.md` with the red-team wording; the S19 re-port had dropped it without a record.
- The ideal result's "answer each other by name" describes DEBATE. `SKILL.md` now says QUICK is a reduced, single blind round in which members do not answer each other, rather than adding a rebuttal round to QUICK.
- Members work from the material the request supplies and do not browse, matching `network: []`; the web-tool fallback for a missing `research` skill is gone. The seat count in `SKILL.md` follows `CouncilMembers.md` (four, more when the user names more).
- The manifest (version 0.1.1) drops the write and bash grants: the skill text never writes a file or runs a command.

## Upstream omissions

- `Setup.md`: it only sets up the second vendor's login and a user-customization overlay, and Soma has neither.
- The upstream user-customization overlay (the `Data & Config` section) is omitted, because Soma has no such overlay.

## Files from the earlier port that are gone

- `Workflows/Debate.md` and `Workflows/Quick.md`: upstream replaced them with the `Intents/` files of the same names, which state the ideal result and leave the method to the model.
- `RoundStructure.md`: upstream has none; the three rounds are in `Intents/Debate.md`.
- The optional `agents` skill composition helper and its manifest grant: upstream has no composition tool.
- The `Execution Log` section and its manifest grants: upstream has none, and `soma skill check` reports it as ceremony. Logs already written stay where they are.
