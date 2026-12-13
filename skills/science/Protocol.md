# The Science Protocol

Skills implement Science independently; compliance is documentation, not runtime coupling. Science orchestrates diagnosis and investigation of cross-domain and novel problems without an existing skill pattern; specialist skills execute domain work and Science coordinates their results. Experiment comparisons that improve a measured target are a hill-climb, outside this skill.

## Interface

A compliant intent provides a goal with success criteria, measurable indicators, constraints, and optional anti-goals; observations; at least three hypotheses; experiments; measurements; analysis against the goal; and a next action. A skill that follows the protocol says so in its body; there is no frontmatter marker for it.

## Handoff Boundaries

| Specialist | Science supplies | Specialist returns |
|------------|------------------|--------------------|
| Development | Hypothesis, success criteria | Test results, coverage |
| Evaluation | Measurements, baseline comparison | Scores, statistical analysis |
| research skill | Questions, scope | Findings, evidence quality |
| council skill | Options, judgment criteria | Synthesis, convergence |
| Git worktrees | Variant names, comparison criteria | Diff analysis, recommendations |

A prompt comparison is a paired comparison: each variant runs on the same inputs, and the meaningful-difference threshold is stated before the run. A design that needs position swapping, several judges or p-values says how it gets them.

A hill-climb that stalls because its frame is wrong comes to [StructuredInvestigation](Intents/StructuredInvestigation.md) (or [DefineGoal](Intents/DefineGoal.md) when the goal itself is wrong): examine the use case and measurement frame, then return a new hypothesis, direction, or evidence to continue the climb.

## Scale

| Scale | Formality |
|-------|-----------|
| Micro: seconds–minutes | Implicit |
| Meso: hours–days | Explicit when stuck |
| Macro: weeks–months | Formal documentation |
| Meta: months–years | Constitutional; skill versioning |
