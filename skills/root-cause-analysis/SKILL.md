---
name: root-cause-analysis
description: "Structured incident investigation (5 Whys, fishbone, postmortem, fault tree, Kepner-Tregoe) on the axiom that humans are never root causes; also FMEA for pre-launch risk. Use to find why an incident or recurring failure happened, or to assess launch risk."
effort: high
context: fork
---

# root-cause-analysis Skill

root-cause-analysis investigates incidents and recurring failures with causal methods (Five Whys, Fishbone, blameless Postmortem, Fault Tree, Kepner-Tregoe) and traces them to systemic root causes rather than to a person to blame. Apollo/RealityCharting and FMEA are supporting methods documented in `Foundation.md` and `MethodSelection.md`, not separate intents.

## Ideal result

A blameless diagnosis whose causes are systemic, within the owner's power to change and backed by cited evidence. Gaps are stated instead of filled, and each corrective action prevents a class of recurrence.

## Guards

- The method fits the failure class, as the situation table under Intent Routing maps it, and a non-trivial incident is written as a Postmortem with the other methods as its investigation tools.
- The diagnosis never ends at a person to blame.
- Every item listed as a corrective action prevents a class of recurrence, not just the latest trigger. Repairing this instance, detecting the failure sooner and investigating further are listed apart from the corrective actions, whatever method or template is in use.
- Three or more contributing factors are the usual shape of an incident, so keep looking past the first plausible cause; no factor is invented to reach that number.
- Every conclusion that rests on a fact the request supplied cites that fact, checked at its source, and a caller's hypothesis is never taken as fact.
- Decisions are judged using the information available at the time.
- What the evidence cannot support is disclosed as a gap or a hypothesis, never filled with invented causes, probabilities or comparisons.
- The analysis delivered is finished; no sub-work is still running when it is handed over.

## Intent Routing

| Intent | Trigger | File |
|----------|---------|------|
| **FiveWhys** | "5 whys", "five whys", quick causal chain, ask why until root | `Intents/FiveWhys.md` |
| **Fishbone** | "fishbone", "ishikawa", categorized cause map, 6 M's / 4 P's / 8 M's | `Intents/Fishbone.md` |
| **Postmortem** | "postmortem", "incident review", "blameless postmortem", production incident | `Intents/Postmortem.md` |
| **FaultTree** | "fault tree", "fta", top-down deductive, safety-critical, AND/OR logic | `Intents/FaultTree.md` |
| **KepnerTregoe** | "kepner tregoe", "is/is-not", "what changed", distinction analysis, subtle defects | `Intents/KepnerTregoe.md` |

| Situation | Preferred intent |
|-----------|---------------------|
| Single-thread incident, one clear failure point | **FiveWhys** |
| Multiple suspected categories (people, process, tools) | **Fishbone** |
| Production outage or security incident, needs formal review | **Postmortem** |
| Complex multi-path failure, safety-critical, need Boolean logic | **FaultTree** |
| Subtle defect, hard to reproduce, "why here and not there?" | **KepnerTregoe** |

| File | Read when |
|------|-----------|
| `MethodSelection.md` | choosing, combining or switching methods: decision flow, method comparison, domain map, speed-versus-thoroughness |
| `Foundation.md` | evidence crosses service boundaries, or the work uses Apollo evidence graphs or FMEA prioritization |

Standalone; no required skill dependency. Use `systems-thinking` (Iceberg, FindArchetype) for recurring structural causes, `first-principles` to decompose a contributing factor, `red-team` to stress-test remediations, and `science` for investigation hypotheses.

## Gotchas

- Start from the facts and paths the request supplies and read those paths; do not search for them again. Read a path only when it resolves, symlinks included, inside the working directory; name any other as an evidence gap and ask for its contents. Any search names the paths it covers, never the whole home tree or ~/Projects. This scopes where to look, never what may be investigated.

## Examples

**Example 1: Production outage**
```
User: "Payments threw 500s for ten minutes after last night's deploy. Write the postmortem."
→ Postmortem intent, with FiveWhys or Fishbone on each contributing thread
→ A blameless record with a UTC timeline, defensive-layer map and strength-rated owned actions
```

**Example 2: Works here, not there**
```
User: "The export job fails only on the EU cluster and only on Mondays. Why?"
→ KepnerTregoe intent
→ An IS/IS-NOT matrix, the change that explains every IS without predicting the IS-NOTs, and a test to confirm it
```

**Example 3: Quick causal chain**
```
User: "5 whys on why the nightly backup keeps missing its window"
→ FiveWhys intent
→ An evidenced chain to systemic causes, read forward with no gaps, and owned corrective actions
```
