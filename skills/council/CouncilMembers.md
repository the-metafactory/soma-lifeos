# Council Members

Council members are personas you write inline, tailored to the topic, then run as the host's own subagents (§ Launch).

## Why inline briefs

A model called with no persona has no stake in the topic and produces bland agreement. Council needs members who disagree on the merits. The friction comes from each member having a distinct role, expertise, and stance — which you supply in the brief.

## How to Create Council Members

### Choosing perspectives

Design the roles around the perspectives that create the most productive friction for this specific debate, not from a generic list.

**Example — "Should we use WebSockets or SSE?"**
- Real-time systems architect who defends push-first bidirectional transport
- Frontend-DX advocate who wants the simplest thing that ships
- Ops/reliability skeptic who distrusts long-lived connections
- Industry researcher who weighs precedent and adoption data

**Example — "Is AI overhyped?"**
- AI infrastructure builder who ships with these tools daily
- Security practitioner skeptic who has seen the failure modes
- Pragmatic engineer focused on real-world trade-offs
- Evidence-based researcher who wants the numbers

### The brief

Each member gets 2–4 sentences: a name, their role/expertise, the stance they hold, and what they'll push on and attack. That paragraph is the whole persona.

Example brief:
> **Mara — real-time systems architect.** Believes push-first. Will defend WebSocket bidirectionality and attack SSE's connection-count limits and reconnection story. Speaks precisely, cites protocol behavior.

### Seats

A council has four seats. A member the user describes takes a seat. When the user describes fewer than four, write briefs for the remaining seats; when they describe more than four, add a seat for each, and every one of them runs and appears in the transcript and verdict.

### Launch: one subagent per member

Run each member as one subagent on the host's agent tool, with the brief plus the round block as its prompt, all members of a round in parallel. When the host runs fewer subagents at once than there are seats, launch the round in batches: no prompt carries another member's output from the same round, and the round ends only when every seat has returned or is reported missing. Use the general-purpose agent type, never a specialised built-in type, and pin no model.

- **Fresh context:** start every member with none of this conversation's history, so its prompt is all it knows. Some hosts hand a subagent the parent's whole conversation by default, including statements already collected; turn that off at launch. If the host cannot, the transcript says which members saw other statements and so were not independent.
- **Text in, text out:** every round already carries the prior transcript in its prompt, so a member needs no tools. Members work from the material given and do not browse or fetch; a fact the request lacks is named as missing, not looked up.
- **Statement only:** tell each member to return only its statement. A subagent member can otherwise wrap its answer in a report about itself.
- **One lineage:** the members share one model lineage and so its blind spots. The transcript says so.
- **Missing member:** report a member that failed in the transcript, then re-run it or proceed without it.

## Default Perspective Slots

When the user doesn't specify members, cover these four perspectives — but write each one tailored to the topic, not as a generic role:

| Slot | Purpose |
|------|---------|
| **Builder** | Has built things in this domain; argues from what actually ships |
| **Skeptic** | Challenges assumptions, finds the flaws and failure modes |
| **Pragmatist** | Implementation reality, cost, and trade-offs |
| **Analyst** | Data, precedent, and external evidence |

The slots are a starting guide. Adjust the mix to the topic — a pure design question may want two builders and a user advocate instead.
