---
name: council
description: "Debate a decision through multiple expert perspectives and visible deliberation rounds. Use to weigh options or tradeoffs toward consensus. Use red-team for a purely adversarial critique and delegation for parallel task execution."
effort: high
context: fork
---

# Council

Runs a multi-agent debate. Topic-briefed members discuss a topic over rounds, respond to each other's actual points, and surface insights through real intellectual friction. You get a visible round-by-round transcript plus a synthesis. DEBATE runs three rounds. QUICK runs one blind round for a fast perspective check; it is a reduced mode in which members do not answer each other, so the debate in the ideal result applies to DEBATE.

One answer gives one frame and one set of blind spots, and "pros and cons" gives a flat list with no one pushing back; distinct experts who disagree on the merits expose the weak parts of an idea before you commit.

## Ideal result

A usable verdict from four members with distinct, topic-specific roles and stances. They argue from the full context and answer each other by name, and any remaining disagreement is stated instead of forced into consensus.

## Guards

- All member briefs are written before the first round runs, each giving a name, the member's role/expertise, the stance they hold, and what they'll push on; no member is a bare built-in agent type with no persona.
- The members run on the host's own subagents and share one model lineage, and the transcript says so. A member that failed or did not run is named in the transcript, never silently dropped.
- Every member argues from the measured facts, files, quotes and constraints the request supplied, so positions engage the actual decision rather than a generic version of it.
- The transcript shows the members' friction round by round.
- The verdict is a recommended path for DEBATE, and proceed / reconsider / escalate for QUICK.
- The answer delivered is the finished debate; no member's work is still running when it is handed over.

## Intent Routing

| Intent | Trigger | File |
|--------|---------|------|
| **Debate** | "council", "debate", full structured debate (3 rounds, transcript + synthesis) | `Intents/Debate.md` |
| **Quick** | "quick council check", fast perspective check (1 round, initial positions only) | `Intents/Quick.md` |

| File | Read when |
|------|-----------|
| `CouncilMembers.md` | writing member briefs, default perspective slots, and how members are launched |
| `OutputFormat.md` | length, tone and naming rules for every member answer, in both intents |

Council is collaborative-adversarial (debate to find the best path) and produces visible transcripts; pure adversarial attack is not a Council intent, so redirect it to the `red-team` skill.

## Integration

**Works well with:**
- `red-team`: pure adversarial attack after collaborative discussion
- `research`: gather context before convening the council

`research` is optional. If unavailable, members work from the material the request supplies and do not browse; the result says what was not looked up.

## Gotchas

- There is no composition tool and no trait matrix. Members are inline briefs (`CouncilMembers.md` § The brief).
- **For an engineering approach, prototype first.** Convene the council on what the prototype found (the Algorithm's Prototype card), not the abstract plan: agents debating an abstract plan invent theoretical risks. Strategy and business plans stay in scope.
- More agents ≠ better debate. Four well-briefed members outperform 12 generic ones; add seats only when the user names more.

## Examples

```
User: "Council: Should we use WebSockets or SSE?"
→ Debate intent: a real-time architect, a frontend-DX advocate, an ops skeptic and a researcher
→ A 3-round transcript ending in a recommended path, the strongest objection still standing, and what would flip it

User: "Quick council check: Is this API design reasonable?"
→ Quick intent: four API-relevant members
→ One round of 30-50 word takes and a Proceed / Reconsider / Need full debate call

User: "Council: Is AI overhyped?"
→ Debate intent: an AI builder, a security skeptic, a pragmatic engineer and an evidence analyst
→ A 3-round transcript where at least one stance sharpens under challenge, with disagreements left standing
```
