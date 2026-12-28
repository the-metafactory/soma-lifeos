---
name: agents
description: "Compose CUSTOM agents from Base Traits + Voice + Specialization; manage predefined functional TEAMS (engineering, architecture, marketing, design, security, research, content, strategy). Observer team: read-only oversight agents vote continue/halt/escalate against the tool-activity audit log. Use for custom agent personalities, named teams or observer audits. NOT FOR ad-hoc swarms or TeamCreate (use Delegation) or single-threaded delegation without unique identities (use Delegation Task)."
effort: medium
---

# Agents

## Ideal result

A custom role or named team fits the task, with distinct responsibilities and an explicit coordination boundary. An observer audit returns a read-only continue, halt, or escalate judgment grounded in the activity record.

## What belongs here

| The principal says | It means |
|--------------------|----------|
| "custom agents", "specialized agents" | One general-purpose agent per role, each with its own traits. Never a built-in type under a new name. |
| "[name] team: do X" | The predefined team in `Data/Teams/<name>.yaml` |
| "just the QA lead and senior engineer" | Only those members of the predefined team |
| "observer team", "audit this autonomous run" | Read-only observers, see `Observers.md` |
| "swarm", "create an agent team" | Not this skill: the delegation skill and `TeamCreate` |
| "launch agents" with no distinct roles | Not this skill: plain subagents through the delegation skill |

"The [name] team did X" as a remark about people is not a request to launch anything.

## Guards

- Two agents with the same traits and the same brief are one agent paid for twice. Each role must be able to reach a finding the others would not.
- Work that is one file deep, or already in context, is done directly. Agents buy breadth.
- Agents that write need separate files or worktrees, and one named owner merges. State this boundary before launch.
- Disagreement between members is a result. Report both positions and any red line a member raised; do not average them away.
- Observers never change state. A write by an observer ends the audit.
- An agent gets source material and paths, not a summary of them.

## Teams

Engineering, architecture, marketing, design, security, research, content and strategy. Each YAML file gives every member's focus, bias, objective, time horizon, evidence standard and red lines, plus the tension pairs between members. These fields make the roles differ, so they belong in the member's brief.

The file's `expertise_path` (`$SOMA_HOME/memory/TEAMS/<team>/expertise.md`) holds what earlier sessions of that team learned, when it exists. After a session that taught something reusable, append a dated entry to it: the key decision, the tension that was resolved and how, and the pattern worth repeating.

## Tools

`bun ${CLAUDE_SKILL_DIR}/Tools/ComposeAgent.ts` builds a brief from traits.

- `--traits a,b,c` or `--task "…"` selects traits; `--timing fast|standard|deep` sets the scope; `--output prompt|json|yaml|summary` sets the format.
- `--list` prints the traits that exist now. `--save`, `--list-saved`, `--load <name>` and `--delete <name>` manage stored agents in `~/.claude/custom-agents/`.
- Base traits live in `Data/Traits.yaml`. The principal's own live in `~/.claude/PAI/USER/SKILLCUSTOMIZATIONS/Agents/Traits.yaml`, are merged over the base, and accept new expertise, personality and voice entries with prosody settings.

`bun ${CLAUDE_SKILL_DIR}/Tools/CrossVendorAudit.ts` runs the Cato audit.

## Facts and gotchas

- ComposeAgent accepts only the traits that `--list` prints, the principal's own included, and exits with `Unknown traits` for any other.
- The team files name traits the base set does not have (business, finance, pragmatic, contrarian and others). When `--list` lacks one of a member's traits, write that member's brief from the YAML fields and leave ComposeAgent out.
- The composed prompt ends with instructions to call a voice server. Remove them for an agent that should stay silent.
- Three things share the word: this skill, the substrate's subagent tool, and `TeamCreate`.

## References

| File | Holds |
|------|-------|
| `Observers.md` | When an observer audit is worth it, its inputs and its vote |
| `CatoContext.md` | The cross-vendor auditor: one read-only pass at the end of verification |
| `ForgeContext.md` | The cross-vendor coder: sandbox, limits, what it must prove |
| `AgentPersonalities.md` | Archived named personalities and voice settings |
