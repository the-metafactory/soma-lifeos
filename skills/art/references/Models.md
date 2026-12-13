# Models, sizes and reference images

Exact generator flag shapes from the pinned source; read when changing size or passing a reference image.

## Route notes

### Models and sizes

The default is `nano-banana-pro`. Each model accepts a different `--size` format, and the wrong one fails validation; nano-banana-pro uses `--size` for resolution (1K/2K/4K) and a separate `--aspect-ratio` flag, so don't pass aspect ratio values to `--size`:

| Model | `--size` format | Valid values | Default |
|-------|----------------|--------------|---------|
| `flux` | Aspect ratio | `1:1`, `16:9`, `3:2`, `2:3`, `3:4`, `4:3`, `4:5`, `5:4`, `9:16`, `21:9` | `16:9` |
| `nano-banana` | Aspect ratio | `1:1`, `16:9`, `3:2`, `2:3`, `3:4`, `4:3`, `4:5`, `5:4`, `9:16`, `21:9` | `16:9` |
| `nano-banana-pro` | Resolution tier | `1K`, `2K`, `4K` (also accepts `--aspect-ratio` separately, default `16:9`) | `2K` |

### Reference images

Repeat `--reference-image` for character or style consistency:

```bash
bun run ${ART_SKILL_DIR}/Tools/Generate.ts \
  --intent=<IntentName> \
  --model nano-banana-pro \
  --prompt "Person from references at a party..." \
  --reference-image face1.jpg \
  --reference-image face2.jpg \
  --reference-image face3.jpg \
  --size 2K \
  --aspect-ratio 16:9 \
  --output "$ART_DIR"/character-scene.png
```

Gemini limits: up to 5 human reference images, up to 6 object reference images, and a maximum of 14 total reference images per request.

- **Reference-image edits: negative text loses to the reference (2026-07-09, a background-edit session).** When nano-banana-pro keeps reproducing an unwanted object that exists in the reference photo (e.g. a duplicated prop), "do NOT add/duplicate" prompt language fails on most rolls — the model preserves what it sees over what you forbid. Fix: roll until one output has the corrected composition, then use that output as the new `--reference-image` for the remaining variations; the later rolls then complied. Editing the reference beats describing the edit.

