# Port notes

This member was ported from danielmiessler/PAI `Packs/CreateSkill/src` at `2fde1bb` and re-checked against LifeOS 8.761.0 (`LifeOS/install/skills/CreateSkill` at `fb9aef4`) for the Bitter Lesson harness migration (the-metafactory/soma#1198).

Kept from upstream 8.761.0: an ideal result as the opening contract, a scaffold tool that writes the skeleton and never overwrites, no scaffold on a guessed purpose, a coverage search before a new skill, no sensitive values in a skill body, the with-and-without-skill test, and the parallel-rewrite gotcha.

Not ported, because they depend on LifeOS subsystems this pack does not ship: the IntentLint, IntentPreserve, SkillHygieneGate and SkillCoverage tools, Assay evals and the `evals:` frontmatter key, the LifeOS user customization tree, the LifeOS skill system document, the public and private naming split, the Codex catalog summary key, and the Codemod and ApplyIntentPlan tools. Soma's `soma skill check` takes the place of IntentLint, and the five kinds of Soma's skill contract take the place of the intent anatomy.
