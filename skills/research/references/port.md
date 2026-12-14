# research port

Ported from `danielmiessler/PAI`, `LifeOS/install/skills/Research`, commit `fb9aef4640a73feae4c2e6483b26f58491ce2665`. The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice. It replaces the earlier port of commit `2fde1bbe9e8f280cd4998e244b53e3c66f3dc8b9`; git keeps that text.

## Present

`SKILL.md`, `QuickReference.md`, `SourceRoutingProtocol.md`, `UrlVerificationProtocol.md`, `Templates/MarketResearch.md`, `Templates/ThreatLandscape.md`, `references/Examples.md` (upstream `References/`, lowercased so this file can share the directory on case-insensitive filesystems) and, under `Intents/`: `AnalyzeAiTrends`, `ClaudeResearch`, `DeepInvestigation`, `ExtensiveResearch`, `ExtractAlpha`, `ExtractKnowledge`, `Fabric`, `InterviewResearch`, `QuickResearch`, `Retrieve`, `StandardResearch`, `Verify`, `WebScraping` and `YoutubeExtraction`.

`Intents/Pareto.md` is not from upstream's Research directory. It is adapted from upstream's separate `Pareto` directory at the same commit, added by node #14.

## Upstream files omitted

| File | Reason |
| --- | --- |
| `Setup.md` | Sets up the customization overlay, vendor keys and upstream tools, none of which Soma has. |
| `Tools/VerifyUrls.ts` | Imports upstream's safe-fetch library, which this pack does not carry. Shipping the checker would mean writing a new network security boundary; `UrlVerificationProtocol.md` states the same verdicts and destination rules for the run to apply. |
| `Intents/research.mjs` | Upstream marks it experimental and not a route; it runs upstream's agent types and tools. |
| `Intents/DeepVerifiedResearch.mjs` | A Workflow-tool script for one host that runs upstream's agent types and tools. |
| `References/WorkflowScripts.md` | Documents the two scripts above. |

## Adaptations

- `## Ideal State` in `SKILL.md` is `## Ideal result`, holding the principal-confirmed text (S20-pre D23). The upstream bullets that still apply are under `## Guards`, as is URL verification.
- In the intents, upstream's ideal state, inputs, tool contract and output format sit under `## Route notes`; anti-criteria and safety gates sit under `## Guards`. Depth tiers and vendor rosters are route notes: a vendor the host lacks is substituted and named.
- Upstream's verification table gives Deep all three tiers, but its DeepInvestigation intent only spot-checks. The table now says Tier 1 and Tier 2 for Deep and gives the claim-level verifier (Tier 3) to standalone verification.
- Raw fetches write to a new temporary file per request.
- `UrlVerificationProtocol.md` no longer carries the per-hop `curl` recipe, which the model ignored in a run (it used `curl -sSL --max-redirs 5`) and which banned curl's own `-L`. Its Guards state the outcome and the safety mechanism in one line: each cited URL resolves, its final URL and status are recorded, and no request goes to a private or internal address. `Retrieve.md` points at those Guards. In `Intents/StandardResearch.md` the vendor names stay in Inputs (route notes); the run-result bullet names no vendor. Manifest version 0.1.1.
- Upstream's vendor search tools and named researcher agent types are replaced by whatever search tool, CLI, API or subagent the host has.
- The user-customization overlay (`PREFERENCES.md`) is omitted, because Soma has no such overlay. Styles and counts come from the request.
- Research files, vaults and reports go in the run's work directory or where the request names.
- Fabric calls name the `utilities` skill's Fabric patterns or `extract-wisdom`; Bright Data and Apify calls name `bright-data` and `apify`; the browser is `interceptor`. All are optional.
- The description drops upstream-era agent counts that the rosters no longer have, and is otherwise the one this member had. `effort` stays. `context: fork` is dropped: it starts a subagent before the no-agent guard can apply, and the intents that need agents spawn them.
- The manifest drops the execution-log grants and the write grant for saved reports. It declares no network hosts or secrets, as before: a capability-enforcing host must grant research hosts and any API key the route reads from the environment.

## Files from the earlier port that are gone

- `Workflows/`: upstream replaced it with `Intents/`.
- `Workflows/Enhance.md`: upstream routes content enhancement to the Fabric `improve_writing` pattern.
- `MigrationNotes.md`: history of an earlier installation's migration.
- The `Execution Log` section. Logs already written stay where they are.

## Private evaluation evidence

The three past research requests, their seeded background files, both concatenated markdown variants, the rubric, transcripts and report stay under the Soma home's `evals/ablation/`. The rubric is the ideal result of S20-pre D23 alone, per the principal's ruling on node #57.
