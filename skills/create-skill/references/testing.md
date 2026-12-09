# Testing and improving a skill

Read when testing whether a skill helps, or improving one from test results or feedback.

## Ideal result

- The verdict compares the same realistic prompts with the skill and without it, and says per prompt whether the skill helped, made no difference or made things worse, with the reason taken from the outputs and transcripts.
- The prompts are what a real request looks like: concrete files, names and context, and substantive enough that a skill could matter. Two to four prompts, shown to the principal before the runs.
- An improvement fixes the pattern behind a failure, not the test case. It is re-tested against the previous version, and the result is reported even when it is no better.
- A skill that shows no gain over the baseline is reported as such, with the question whether it is needed at all.

## Tools

- An instruction rewrite (old text, new text, none) goes through Soma's ablation runner, from a Soma checkout: `bun run ablation --tasks tasks.json --rubric rubric.json --variant old=<old SKILL.md> --variant new=<new SKILL.md> --variant none`. Its judge is blind to the variant. Soma's `docs/ablation.md` gives the file formats, the exit codes and what one run costs.
- For a quick check without the runner, run each prompt twice in parallel subagents: one told to read the skill's `SKILL.md` first, one told not to read any skill file. Each saves its output and a short note of its approach.
- Keep test outputs under the Soma home's `memory/WORK/`, one directory per skill and iteration, so a later iteration compares against the previous one.

## Guards

- The ablation rubric comes from the principal: an ideal result they confirmed, or outputs they accepted and rejected. A rubric the author wrote is labelled as such in `confirmed_by` and in the report.
- A test run never sends, posts, pushes or spends on the principal's behalf. Seed fixtures instead of pointing a run at live accounts.

## Facts and gotchas

- Feedback maps to a cause: a wrong output usually means an unclear ideal result; a slow run, prose the model followed without gain; a missed case, a missing fact or gotcha; a rigid output, a rule without its reason; every run writing the same helper, a missing script under `Tools/`; no trigger, the description (see [triggering.md](triggering.md)).
- Louder wording (MUST, NEVER, capitals) rarely fixes a failure. State the reason, or move the check into code.
- Three to five prompts catch a large regression, not a small one. Read the transcripts before promoting a variant.
