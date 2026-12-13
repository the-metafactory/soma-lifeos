# Remove Background

## Ideal result

The requested subjects are isolated with clean alpha edges in a real PNG, while the original remains intact. Every secondary subject, thin prop and interior detail survives. The cut reaches `~/Downloads` for review before project entry.

## Guards

- Source and output are distinct files. Background removal destroys hidden pixels; flattening alpha cannot restore them.
- Inspect the cut against the source, especially on a multi-subject scene. A missing person or faded secondary object fails the cut.
- Thin-line diagrams often lose their ink when a remover treats it as background. An opaque image on the piece's own ground may work better.
- The piece's reference style and destination decide whether transparency is useful. There is no automatic blog-header transparency rule.

## Tools

`Tools/RemoveBg.ts` wraps the local `rembg` executable with an explicit PNG output and the multi-subject `birefnet-general` model. Set `REMBG_BIN` to an installed executable, or use the default `~/.local/bin/rembg`. This skill ships no Python code and does not install a runtime.

```bash
bun "$ART_SKILL_DIR/Tools/RemoveBg.ts" source.jpg "$HOME/Downloads/subject-cut.png"
file "$HOME/Downloads/subject-cut.png"
magick identify -format '%m %[channels]' "$HOME/Downloads/subject-cut.png"
```

The wrapper checks PNG bytes; inspect alpha and every subject visually as well. A `.png` suffix alone proves nothing. Re-running with the same source creates another cut from the unchanged original.

## Facts and gotchas

Upstream observed on 2026-09-23 that the default remover kept one salient object and erased parts of its rival network and person. Its multi-subject model preserved those elements. White props, hair, glass, fabric and thin strokes still need inspection; model choice is not proof of preservation.

A black background can be a viewer's representation of alpha or an actual opaque fill. Check the channels and view the PNG on more than one background before claiming transparency.
