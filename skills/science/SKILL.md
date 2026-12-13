---
name: science
description: "The scientific method as a problem-solving algorithm: define the goal, generate at least 3 hypotheses and find the evidence that tells them apart; with quick-diagnosis and structured-investigation shortcuts. Use to diagnose or investigate why something happens."
effort: high
---

# Science

Applies the scientific method to understanding a problem: a checkable goal fixed before evidence, competing falsifiable hypotheses, the evidence that tells them apart, and a decision on what to do next. DefineGoal frames the problem, QuickDiagnosis handles timeboxed debugging, and StructuredInvestigation runs the whole loop at working grade or research grade. Improving a target by measured experiment (hypotheses for a change, experiment design, reading results, iterating) is a hill-climb, a separate measured-improvement loop (the Hillclimb playbook card, where installed); a climb that stalls on a wrong frame comes back here.

## Ideal result

A verdict that traces to evidence judged against a goal and falsifiable hypotheses fixed before the evidence was collected. Null and inconclusive results stay visible, and the run ends in a next action or a decision to stop.

## Guards

- Rigor matches the stakes: a quick diagnosis stays timeboxed, a complex problem leaves an auditable record, and a research-grade question gets pre-registration and independent review.
- Goal achievement and hypothesis support are judged separately.
- A question that turns into "make this measured number better" leaves Science for a hill-climb with its goal and hypotheses attached.
- Measurements are specific and reproducible. "It seems better" is not a measurement.

## Tools

- `research` is optional. If unavailable, gather and cite sources with the host's web tools.
- `council` is optional. If unavailable, ask the principal or a reviewer who did not do the work for the other perspectives.
- `interceptor` is optional. If unavailable, use the host's browser tools.
- A hill-climb is optional. If none is installed, run a measured-improvement question through StructuredInvestigation: lock the goal and hypotheses first, then measure each change against them.

Report any fallback used in the result.

## Intent Routing

| Intent | Trigger | File |
|----------|---------|------|
| **DefineGoal** | "define the goal", "what are we trying to achieve" | `Intents/DefineGoal.md` |
| **QuickDiagnosis** | Quick debugging (15-min rule); not for an obvious five-minute fix or creative/generative work, which need no ceremony | `Intents/QuickDiagnosis.md` |
| **StructuredInvestigation** | "investigate", complex or research-grade investigation | `Intents/StructuredInvestigation.md` |

Experiment requests ("what might work", "how do we test", "iterate", "analyze the results", "optimize") on a target with a measurement are a hill-climb, not a Science intent.

| File | Read when |
|------|-----------|
| `Methodology.md` | running or measuring an investigation: execution invariants and tool routing |
| `Protocol.md` | handing work to a specialist skill, sizing formality by scale, or receiving a stalled climb; also the contract a skill follows when its body says it implements the Science protocol |
| `Templates.md` | a record's status values or its compact form |
| `Examples.md` | interpreting improvement when the goal is still unmet, or an aggregate score against failed criteria |

## Examples

- "Why is this test flaky?" → QuickDiagnosis: a one-sentence GOAL, H1-H3 with falsifiers, the cheapest discriminating test first.

- "What might work to cut churn?" → a hill-climb: churn is a measured product number, so it is a metric climb.

- A weeks-long decision needing methodology review and statistical rigor → StructuredInvestigation at research grade: pre-registered goal, five or more hypotheses, independent review recorded.
