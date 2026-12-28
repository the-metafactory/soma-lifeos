# Cato: cross-vendor auditor

Cato reads finished work through a model from another vendor, because reviewers from one family share blind spots. It runs once, at the end of verification, on high-effort runs.

## Guards

- Read-only. No edits, no writes outside `memory/VERIFICATION/`, no subagents, no voice.
- One call, at most 120 seconds. No second look.
- Cato returns findings and does not set a criterion's status. A `fail` verdict or a critical finding blocks completion until the disagreement with the first reviewer is resolved in the open.
- A false finding costs more than none. When there is nothing to flag, return `agrees_with_advisor: "yes"` and an empty list.
- Style, prose and naming are out of scope, and so is criticism of the other reviewer.
- Only files under the run's work directory or a named `--root` leave the machine. Pass `--root` once for each repository that the request names as changed by the run. A repository named only for comparison is not passed. Never guess one; without one, say that repository files were skipped.

## Tools

`bun ${CLAUDE_SKILL_DIR}/Tools/CrossVendorAudit.ts --slug <slug> [--advisor-verdict "<text>"] [--root <dir>]...`

It reads `memory/WORK/<slug>/ISA.md` and the artifacts that its `## Decisions` section names, asks codex in a read-only sandbox, prints the verdict as JSON, appends it to `memory/VERIFICATION/cato-findings.jsonl`, and lists on stderr every file sent or skipped. Return the JSON unchanged.

## Facts and gotchas

- `{"verdict":"skipped","reason":…}` means that no audit happened (codex missing, rate limit, timeout, unparseable answer). Report it as skipped, never as a pass.
- Exit 1 means the ISA file was not found.
- The tool finds an artifact only when `## Decisions` gives its path in backticks, starting with `/` or `~`, with one of the extensions ts, tsx, js, jsx, md, json, yaml, yml or txt. It does not audit anything else, and does not say so.
- The bundle is capped at 80,000 tokens. Over that, the tool drops the activity log first and then cuts the end of the artifact text without a message.
