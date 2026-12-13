# Science Methodology

Shared execution contract for [StructuredInvestigation](Intents/StructuredInvestigation.md) and [QuickDiagnosis](Intents/QuickDiagnosis.md). Measured experiments that improve a target are a hill-climb and keep these invariants too:

- Lock criteria before evidence collection. Do not change parameters mid-experiment unless aborting; record deviations and validity impact.
- Preserve original data unmodified. Derived metrics must remain reproducible from it.
- Monitor anomalies without stopping on favorable interim aggregates outside precommitted stopping rules. Check whether measurement itself changes the outcome.
- Parallel experiments require independence, available resources, and comparable results.

## Tool Routing

| Context | Tools |
|---------|-------|
| Observation | research skill, council skill, code search, metrics/analytics, user interviews when applicable |
| Code experiments | Test-first development, feature flags; a measured code number is a hill-climb |
| UI/UX experiments | interceptor skill, design variants; a judged film or image is a hill-climb with a judge |
| Business experiments | A/B tests, small launches, pilots; a measured product number is a hill-climb |
| Idea experiments | Small audience tests, draft/feedback loops, with the principal reviewing between passes |
