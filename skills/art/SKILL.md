---
name: art
description: "Static visual content via Flux and Nano Banana Pro: headers, diagrams, Mermaid, D3 dashboards, comics, wallpapers. Output staged to ~/Downloads/. Use for any generated image or illustration."
effort: medium
---

# Art

## Ideal result

One image that carries one idea for the deck, page or video it goes into, in that piece's existing style (its reference image wins over any house palette). Any text in it is legible and correct. It lands in `~/Downloads` for review before it enters a project. art never makes YouTube thumbnails.

## Tools

`ART_SKILL_DIR` in the commands is the absolute directory containing this file. The generator's named intent is a file under `Intents/`, without `.md`; it validates the name before calling an API. Its `--dry-run` validates arguments without credentials or generation. Dependencies and local finishing tools are documented in [Tools/README.md](Tools/README.md).

| Request | Intent |
| --- | --- |
| General illustration or visual metaphor | [Visualize](Intents/Visualize.md) |
| Technical or architecture diagram | [TechnicalDiagrams](Intents/TechnicalDiagrams.md) |
| Mermaid structure | [Mermaid](Intents/Mermaid.md) |
| Framework, matrix, Venn or pyramid | [Frameworks](Intents/Frameworks.md) |
| Taxonomy or hierarchy | [Taxonomies](Intents/Taxonomies.md) |
| Timeline | [Timelines](Intents/Timelines.md) |
| Comparison | [Comparisons](Intents/Comparisons.md) |
| Stat card | [Stats](Intents/Stats.md) |
| Conceptual map | [Maps](Intents/Maps.md) |
| Comic | [Comics](Intents/Comics.md) |
| Annotated screenshot | [AnnotatedScreenshots](Intents/AnnotatedScreenshots.md) |
| Recipe card | [RecipeCards](Intents/RecipeCards.md) |
| D3 chart or dashboard | [D3Dashboards](Intents/D3Dashboards.md) |
| Logo wallpaper | [LogoWallpaper](Intents/LogoWallpaper.md), [EmbossedLogoWallpaper](Intents/EmbossedLogoWallpaper.md) |
| Background removal | [RemoveBackground](Intents/RemoveBackground.md) |

## Guards

- Review happens in Downloads. Moving an image into a project, applying wallpaper or publishing it requires the principal's approval of that image.
- YouTube thumbnails belong to `youtube-packaging`; route those requests there.
- The supplied reference asset is authoritative. View that exact asset before constructing the image; another asset with a similar subject is not a substitute.
- Inspect the rendered image before reporting success. Check its one idea, style, dimensions and every label against the source. Report a remaining defect instead of claiming completion.
- Keep source images intact when removing a background or reframing. Inspect every subject after the cut; thin linework can disappear along with the background.
- The generator requires a named intent. Its `--freeform-confirmed` opt-out is for an explicit request to skip intents. `--intent-file` supports a named intent supplied by another skill.
- Credentials come only from `GOOGLE_API_KEY` and `REPLICATE_API_TOKEN` in the environment. No file-based secret loading or user customization overlay is required.

## Facts and gotchas

The intent files retain upstream composition examples as optional starting points. The piece's reference overrides their defaults for medium, palette, typography and figure treatment. Without a reference, the principal's taste comes before those defaults: `profile/taste/visual.md` in the Soma home (`SOMA_HOME`, by default `~/.soma`), with brand tokens in `profile/taste/brands/`. Read it when it exists; report an unset brand token instead of guessing it. Without a taste folder, the intent defaults apply. A request to change tone does not by itself change the piece's medium.

People rule: use the piece's reference character design when set. Otherwise use a varied cast whose skin tones, ages and builds the prompt names, spanning a natural range without stereotypes. Keep recurring characters consistent across comic panels.

Text-sensitive diagrams can use authored vector text rendered to PNG, so code identifiers, figures and accented labels remain exact. Preserve screenshot pixels and add an overlay when annotating a real interface. The delivered illustration remains an image rather than an inline SVG replacement for the page.

An image API may return JPEG bytes even when the requested filename ends in `.png`. The generator detects the actual format and reports the saved path; inspect that file. A transparency request alone does not prove alpha is present. Background removal is optional and local, with an explicit output path that preserves the original.

Logo topology can drift in perspective scenes. Check individual strokes and separate elements against the supplied mark, especially after a 3D transformation.

## Route notes

The retained generator supports `nano-banana-pro` (default), `nano-banana` and `flux`. [Models, sizes and references](references/Models.md) records the exact flag shapes and reference limits.

```bash
bun "$ART_SKILL_DIR/Tools/Generate.ts" \
  --intent=Maps \
  --model nano-banana-pro \
  --prompt "[one idea, composition and exact text in the piece's reference style]" \
  --reference-image reference.png \
  --size 2K --aspect-ratio 16:9 \
  --output "$HOME/Downloads/conceptual-map.png"
```

The command prints the actual output path. A reference is optional when the piece has no existing style. For exact technical labels, authored SVG with text rendered through an installed SVG renderer is another route; inspect the resulting PNG at the size used in the piece.
