# Trigger accuracy

Read when a skill does not trigger when it should, triggers when it should not, or its description changed.

## Ideal result

- A set of about twenty realistic requests, half that should trigger the skill and half that should not, reviewed by the principal before scoring. The should-not half is mostly near misses: requests that share the skill's vocabulary but need a neighbour.
- The current description and each candidate are scored on the same set against the same catalog of installed skill names and descriptions, and the report gives accuracy, false negatives and false positives before and after.
- The applied description is single-line, at most 1024 characters, names what the skill does and when to use it, and has a `NOT FOR` clause naming the neighbour when one shares its vocabulary. The principal sees it before it is applied.

## Tools

- The catalog: the `name` and `description` frontmatter of every `SKILL.md` under the Soma home's `skills/` directory.
- Scoring: one subagent gets the catalog and the whole query list and returns one verdict per query (`TRIGGER: <skill>` or `NO_TRIGGER`) as JSON. Run it twice and flag queries where the two runs disagree.

## Guards

- At most three rounds of rewriting against one query set; more rounds fit the set, not the requests. A rewrite that scores worse is reverted.

## Facts and gotchas

- Models tend to under-trigger, so a description that names concrete situations beats a cautious one.
- Simple one-step requests often trigger no skill even with a good description, because the model answers them directly. Test with requests where the skill would help.
- Installed catalogs have a listing budget: long descriptions push other skills' descriptions out of the session listing (soma-lifeos#42). Shorter wins when accuracy is equal.
