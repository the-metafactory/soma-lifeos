# interview port

Ported from `danielmiessler/PAI`, `Releases/v5.0.0/.claude/PAI/TOOLS/`, commit `2fde1bbe9e8f280cd4998e244b53e3c66f3dc8b9` (the commit the skill's `upstream:` block pins). The root [NOTICE.md](../../../NOTICE.md) contains the MIT notice.

Every tool resolves paths under `$SOMA_HOME` (default `$HOME/.soma`), not under a `.claude` directory. `bun <tool> --help` exits 0 (covered by `test/ported-tools.test.ts`).

## Tools

| Tool | Adaptation |
| --- | --- |
| `Tools/InterviewScan.ts` | TELOS, IDEAL_STATE, preference and identity files resolve under the `profile` directory of the Soma home. Added `--help`. Personal example prompts (named artists, places, hobbies, family terms) are replaced with generic ones, and `{{...}}` template placeholders are plain words. The end-of-input regex in the section scan (`\Z`, not valid in JavaScript) is fixed. |

## Other changes

- `TelosRenderer.ts` does not exist in the pack or upstream; the `Step 5 - Regenerate PRINCIPAL_TELOS.md` section is removed.
