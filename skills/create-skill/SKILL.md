---
name: create-skill
description: "Skill development lifecycle on two tracks: structure (scaffold, update, validate, canonicalize to the skill contract) and effectiveness (test against a no-skill baseline, improve instructions, tune trigger accuracy). Use to create, validate, test or improve a skill, including one that under- or over-triggers. NOT FOR TypeScript CLI generation (use create-cli)."
---

# create-skill

Creates, updates, validates, canonicalizes, tests and improves agent skills. A skill holds the five kinds of content in Soma's skill contract: an ideal result, tools, guards, facts and gotchas, and optional route notes for a named model. The contract lives in Soma's [docs/skill-contract.md](https://github.com/the-metafactory/soma/blob/main/docs/skill-contract.md), and `soma skill check` enforces it, so this skill does not restate its rules.

## Ideal result

- The skill states what good looks like in an `## Ideal result` section whose bullets are specific to it: a reader could point at an output and say which bullet it failed.
- It carries only what a capable model would get wrong without being told: tool contracts, guards, environment facts, API quirks and observed failures. Anything the model already does right is cut. Specificity matches how fragile the task is: a migration gets exact commands, a review gets the outcome.
- A procedure that must run the same way every time is a script under `Tools/` or a CLI verb, not prose. Steps written for a weaker model sit under a `Route notes (model: …)` heading that names it.
- `soma skill check <skill-dir>` exits 0, and the reply shows its output. The frontmatter has `name` equal to the directory name and a single-line `description` that says what the skill does, when to use it and, when a neighbour shares its vocabulary, when not to.
- A reply that reports a new or changed skill gives its path, the lint result, and offers a baseline test ([references/testing.md](references/testing.md)) and a trigger check ([references/triggering.md](references/triggering.md)).

## Tools

```bash
bun Tools/Scaffold.ts <skill-dir> --description "<what and when>" --ideal-result "<bullet>" [--ideal-result …] \
  [--purpose "<paragraph>"] [--tool …] [--guard …] [--fact …] [--route-note "<model>=<text>"]
soma skill check <skill-dir>
soma skill check <skill-dir> --dead-paths
```

- `Tools/Scaffold.ts` (run from this skill's directory) writes `<skill-dir>/SKILL.md`. It refuses with exit 1 an invalid name, a missing description or ideal result, or an existing directory, and never overwrites. `--help` lists the flags.
- `soma skill check` prints `file:line  kind  detail` per violation and exits 1 on any. `--dead-paths` adds links, paths and shell commands that do not resolve on this machine.
- Effectiveness: [references/testing.md](references/testing.md) (with and without the skill, then improve) and [references/triggering.md](references/triggering.md) (description accuracy).

## Guards

- No scaffold on a guessed purpose. When the request does not say what a finished result looks like, ask the principal, at most three questions, before any file is written. The scaffold refuses without `--ideal-result` for this reason.
- Before a new skill, search the installed skills' descriptions (the Soma home's `skills/` directory) for one that already covers the need. Extending that skill is the default; a new one says why the existing ones do not cover it.
- A skill is not reported as created or fixed while `soma skill check` fails on it.
- Pack repositories are public. A skill bound for a pack holds no personal names, private domains, tokens, private repository paths or home-path literals; principal data stays in the Soma home and is read by path at run time.
- Canonicalizing or improving an existing skill keeps every guard, tool contract and verified fact it had. A cut that removes one says which and why in the change.
- A rewrite of an instruction file ships with evidence that it does not regress: a baseline test or `bun run ablation` ([references/testing.md](references/testing.md)).

## Facts and gotchas

- `soma skill check` arrived with the-metafactory/soma#1225 (December 2026). An older install answers `Unknown command: skill`; run `bun src/cli.ts skill check <dir>` from an up-to-date Soma checkout instead.
- The lint reads headings: a numbered list under a neutral heading passes it. Judge whether the prose prescribes method the model would choose anyway.
- A pack member (soma-pstack, soma-lifeos) also needs an `arc-manifest.yaml`, a lowercase-hyphenated directory name and the pack's own check (`bun scripts/check-pack.ts`); copy the manifest shape from a sibling member.
- Rewriting several files of one skill in parallel breaks their cross-file pointers. Rewrite `SKILL.md` first, then the reference files, then read the whole skill once for consistency (upstream LifeOS CreateSkill, 8.761.0).
- Provenance and what was left out of the LifeOS port: [references/port.md](references/port.md).
