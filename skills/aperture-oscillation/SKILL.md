---
name: aperture-oscillation
description: "3-pass scope oscillation (narrow/tactical, wide/strategic, then synthesis) to surface design tensions invisible at a single zoom level. Use for an architecture or scope decision, or to check whether a feature fits the system."
effort: medium
---

# aperture-oscillation

Holds one question constant and answers it at two zoom levels: narrow (what the component wants to be on its own) and wide (what the system needs it to be). A third pass names where the two answers disagree, and that gap is the output. The point is to catch a component that works on its own but fights the system before the build commits to it.

## Ideal result

A coherence verdict that confirms or changes a design decision before the build commits to it. It catches a part that works alone but fights the system.

## Intent Routing

| Intent | Trigger | File |
|--------|---------|------|
| **Oscillate** | "aperture oscillation", "oscillate scope", "zoom in/out", "tactical vs strategic"; an Algorithm run scoping a part against the system around it | `Intents/Oscillate.md` |

## Gotchas

- None reproduced yet. Add each real failure here, dated, with where it was seen.

## Examples

**Example 1: Feature design within a system**
```
Tactical target: "Build a caching layer for session data"
Strategic context: "The product is an AI assistant that must stay responsive and remember across sessions"

Pass 1 (Narrow): Redis with TTL, standard session cache patterns
Pass 2 (Wide): Cache must survive session boundaries, integrate with the memory system, serve cross-session recall
Pass 3 (Synthesis): Tension: a standard session cache expires data that the assistant needs to persist. Resolution: hybrid cache with session-scoped fast layer + memory-backed persistent layer.
```

**Example 2: Architecture decision**
```
Tactical target: "Add webhook support to the Feed system"
Strategic context: "Feed is one pipeline in a workflow engine, which processes content for a reader app"

Pass 1 (Narrow): Standard webhook receiver, queue, retry logic
Pass 2 (Wide): Webhooks must flow through the engine's action/function pattern, integrate with existing queue infrastructure
Pass 3 (Synthesis): Tension: standalone webhook service vs. engine action. Resolution: implement as an engine action, not a standalone service, because the strategic context demands pipeline coherence over component independence.
```
