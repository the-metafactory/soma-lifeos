# Art port

Ported from `danielmiessler/PAI`, `LifeOS/install/skills/Art`, commit `fb9aef4640a73feae4c2e6483b26f58491ce2665`.

The source layout uses Intents/. References/Models.md is retained as references/Models.md, using Soma’s lowercase reference directory so this ledger can live at references/port.md on case-insensitive hosts. Retained files are adapted, not byte-identical. The confirmed ideal result replaces upstream's ideal state. Piece references override default palettes, media, typography and figure treatments. Images go to Downloads for review before project entry; there is no execution log, customization overlay, identity signature or fixed blog finishing mode.

## Omitted upstream files

| Upstream file (relative to member) | Reason |
| --- | --- |
| `Intents/AnimatedEssay.md` | Retired blog flow (D22, D28). |
| `Intents/Aphorisms.md` | The quote-card sub-skill retired (D15). |
| `Intents/Essay.md` | Retired blog flow (D22, D28). |
| `Intents/LifeOSHero.md` | Depicts the upstream operating system rather than a current Soma use. |
| `Intents/SalesVisual.md` | Sales retired (D20). |
| `References/BlogHeaders.md` | Retired blog flow; its inline transparency and fixed listing background do not apply (D22, D28). |
| `References/EssayComposition.md` | Retired blog flow (D28). |
| `References/EssayRounds.md` | Retired blog flow (D28). |
| `Setup.md` | Upstream customization overlay and subsystem setup have no Soma equivalent; portable dependencies are in Tools/README.md. |
| `Tools/AnimatedDiagram.help.md` | Contract for the omitted animation backend. |
| `Tools/AnimatedDiagram.ts` | Requires upstream animation runtime, fonts, identity and configuration overlay; the video chain is outside this node. Exact static labels use authored vector text rendered to PNG. |
| `Tools/AnimatedEssay.help.md` | Contract for the omitted animated-essay tool. |
| `Tools/AnimatedEssay.ts` | Retired blog flow and unavailable animation backend. |
| `Tools/CutHero.help.md` | Contract for the omitted hero cutter. |
| `Tools/CutHero.ts` | Finishing tool for the omitted philosophy-card hero intent. |
| `Tools/EvalRound.help.md` | Contract for the omitted upstream judging pipeline. |
| `Tools/EvalRound.ts` | Requires upstream judging, identity and delivery subsystems; Soma review uses the confirmed ideal result and visual inspection. |
| `Tools/fixtures/video/hits-correct.md` | Video narration fixtures for the omitted animation backend. |
| `Tools/fixtures/video/hits-header-offgrid.md` | Video narration fixtures for the omitted animation backend. |
| `Tools/fixtures/video/hits-lines.md` | Video narration fixtures for the omitted animation backend. |
| `Tools/fixtures/video/hits-narrated-slice.md` | Video narration fixtures for the omitted animation backend. |
| `Tools/fixtures/video/vo-words-slice.json` | Video narration fixtures for the omitted animation backend. |

## Retained upstream files

- `Intents/AnnotatedScreenshots.md`
- `Intents/Comics.md`
- `Intents/Comparisons.md`
- `Intents/D3Dashboards.md`
- `Intents/EmbossedLogoWallpaper.md`
- `Intents/Frameworks.md`
- `Intents/LogoWallpaper.md`
- `Intents/Maps.md`
- `Intents/Mermaid.md`
- `Intents/RecipeCards.md`
- `Intents/RemoveBackground.md`
- `Intents/Stats.md`
- `Intents/Taxonomies.md`
- `Intents/TechnicalDiagrams.md`
- `Intents/Timelines.md`
- `Intents/Visualize.md`
- `references/Models.md`
- `SKILL.md`
- `Tools/.gitignore`
- `Tools/FillFrame.ts`
- `Tools/Generate.ts`
- `Tools/README.md`
- `Tools/bun.lock`
- `Tools/package.json`
- `Tools/tsconfig.json`

## Adaptations

- Intent content keeps upstream composition examples and format constraints as optional route notes. The diagram intents derive their structure directly from source material; the retired story-explanation dependency is removed.
- The generator keeps the upstream Google and Replicate generation paths, size checks, reference support, magic-byte detection and named-intent gate. Provider identifiers are pinned from the same upstream commit, rather than imported from a global registry. Credentials come only from environment variables.
- Overlay configuration, signatures, blog thumbnail finishing, essay-only contract checks and page-width rules are removed from Generate.ts. None of the retained intents has an upstream contract block.
- RemoveBackground uses a Bun wrapper for local rembg with distinct source and output paths; original files survive. FillFrame remains a standalone ImageMagick helper.
- `Intents/TechnicalDiagrams.md` names its models only in a `Route notes (model: nano-banana-pro, flux)` section; the Gotchas and Anti-criteria say "the default model".
- Old Workflows/, thumbnail examples, compositors and Discord/Midjourney helpers are replaced by the pinned tree; YouTube thumbnails belong to youtube-packaging.

Private ablation inputs, rubric examples, transcripts and reports stay under the Soma home’s evals/ablation/ directory. The rubric authority is the local S20-pre resolution (D22, D26).
