# Fabric

Content processed through the Fabric pattern that fits what the user is trying to accomplish. The patterns live with the `utilities` skill's Fabric sub-skill; for wisdom and insight extraction use the `extract-wisdom` skill.

## Guards

- Never hand the user the pattern list to choose from: name the pattern and run it.
- When neither the patterns nor the `fabric` command is available, do the task directly and say so.

## Route notes

- Apply a pattern natively (read its `system.md`) to content already in hand: a file, a paste, fetched text.
- Use the command line only for a YouTube URL (`fabric -y "URL" -p <pattern>`) or a URL whose native fetch failed for a reason other than a refusal (`fabric -u "URL" -p <pattern>`).

| Request | Pattern |
|---------|---------|
| threat model | `create_threat_model`, or `create_stride_threat_model` when STRIDE is asked for |
| summary | `summarize`, `create_5_sentence_summary` |
| main idea | `extract_main_idea`, `extract_core_message` |
| improve or enhance | `improve_writing`, `improve_prompt` |
| visualization | `create_mermaid_visualization`, `create_markmap_visualization` |
| analyze | the matching `analyze_*` pattern, `review_code` for code |
| rate or judge | `rate_content`, `judge_output` |
