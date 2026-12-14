# TechnicalDiagrams

The piece’s reference image and existing style win over every default below, including medium, palette, typography and figure treatment. Without a reference, these are optional starting points. Stage the finished image in `~/Downloads` for review; copy it into a project only after the principal approves.

Excalidraw-style technical diagrams with three-tier typography and the install palette for system architectures, process flows, posts and board presentations, as a static image.

## Ideal result

- The deliverable is a static image matching the piece’s dimensions.
- Every label, value and arrow is factually right for the input and spelled exactly as the source spells it. One reversed arrow, misspelled label or garbled digit fails the diagram.
- Diagrams whose value depends on exact text or numbers use authored vector text rendered to PNG. Check every label and arrow against the source.
- The generation prompt carries every element of the diagram look: the palette ground (§ Palette), the three typography tiers, the title and subtitle (unless a blog header), 1-3 insights, architect-style object styling, and the bold directives under Gotchas.
- The ground is the flat palette ground with no grid, texture or decoration.
- The type shows three distinct tiers: an elegant wedge-serif italic title over a regular subtitle, geometric sans labels, and 1-3 condensed italic insights wrapped in asterisks.
- The title and subtitle sit top-left, left-justified. When the diagram is a blog header whose page already has the title, the image carries no title or subtitle at all. A figure inside a post’s body keeps a title only when it helps the piece.
- The diagram uses the piece’s aspect ratio and fills its intended area; landscape is a default, not a requirement.
- Structure is bold black ink. The primary accent marks key components and insights, the secondary accent marks flows, and colour covers at most about a fifth of the inked area; the rest is black and grey.
- The output reads bold, high-contrast and saturated: deep, saturated accents (never lilac, lavender, seafoam or any pastel), large bold uppercase labels readable at thumbnail size (the 512 px wide blog listing), thick confident arrowheads. A bleached, thin or pastel result is never the delivered one.
- Shapes and everyday objects look drawn on a whiteboard by an architect-trained artist: Excalidraw with style, technically drawn, never cartoony.

## Anti-criteria

- Grid lines or texture on background.
- Generic or ugly fonts.
- Cartoony or overly casual shapes or styling.
- Over-coloring (everything in the two accent colours).
- Thin, pastel, bleached output, which the default model tends toward and the user rejected; the prompt never uses "light", "faint", "pastel", "thin", "sketchy" or "rough" to describe the wanted style, because they bias the model toward washed-out output (negations the BOLD directives require, such as "NOT pastel", stay).

## Inputs

The input content the diagram explains, and where the image will be used (blog header, slide, presentation, social image), which decides the title block and aspect ratio. A register the principal names (a dark blueprint, a page's own colours) replaces the palette.

## Route notes

#### Flags

| User says | Flag |
|-----------|------|
| (default), "best", "high quality" | `--model nano-banana-pro` |
| "fast", "quick", "draft" | `--model nano-banana` (faster, slightly lower quality) |
| "flux", "stylistic variety", or a diagram that stays bleached | `--model flux` |
| "draft", "preview" / (default) / "high res", "print", "large" | `--size 1K` / `--size 2K` / `--size 4K` (nano-banana-pro only). `flux` and `nano-banana` take the aspect ratio as `--size` instead (`--size 16:9`) and no resolution tier; `references/Models.md` lists the valid values per model, and the wrong form fails validation. |
| "wide", "slide", "presentation" (default for diagrams) | `--aspect-ratio 16:9` |
| "ultrawide", "panoramic", wide system diagrams | `--aspect-ratio 21:9` |
| "square" (social, compact) | `--aspect-ratio 1:1` when the destination calls for it |
| "transparent" | `--remove-bg` |
| "variations", "options" | `--creative-variations 3` |

#### Generate Command

```bash
bun run ${ART_SKILL_DIR}/Tools/Generate.ts \
  --intent=TechnicalDiagrams \
  --model [SELECTED_MODEL] \
  --prompt "[PROMPT]" \
  --size [SELECTED_SIZE] \
  --aspect-ratio [SELECTED_RATIO] \
  --output "$HOME/Downloads/diagram.png"
```

#### Output format

The static prompt is built from this template. Fill the bracketed parts from the source content and the colours from § Palette; drop the Title and Subtitle lines for a blog header whose page carries the title.

```
Create a consistent, styled technical diagram using ALL of the styling guidelines here.

BACKGROUND: Pure flat [GROUND NAME] [GROUND HEX] — absolutely NO grid lines, NO texture, NO decorations.

STYLE: Architect aesthetic — like an architect artist did it on the whiteboard

TYPOGRAPHY (CRITICAL - use these exact font styles):

HEADER: Elegant wedge-serif italic font (like Palatino but more refined, with distinctive wedge-shaped serifs and high stroke contrast). Large size, black color, top-left position, title case.

SUBTITLE: Same elegant wedge-serif but regular weight (not italic). Smaller size, charcoal #2D2D2D color, directly below header, sentence case.

LABELS: Geometric sans-serif font (like Avenir or Futura but slightly warmer, clean and technical with even stroke weight). Medium size, charcoal #2D2D2D color, used for all box labels and component names. Hand drawn versions of this.

INSIGHTS: Condensed italic sans-serif font (sporty editorial style like sports jerseys or magazine callouts, narrow and slanted). Smaller size, [PRIMARY ACCENT NAME] [PRIMARY HEX] color, used for callouts with asterisks like "*key insight*".Hand drawn versions of this.

DIAGRAM CONTENT:
Title: '[TITLE]' (Top left, left-justified)
Subtitle: '[SUBTITLE]' (left justified to the Header, slightly below)
Art and labels and such should look like Excalidraw, but hand drawn by a talented Architect Artist that mimics our fonts.

Have 1-3 insights for each image created.
```

Then add the bold directives under Gotchas, the components and arrows from the source content, and these settings:

| Tier | Prompt words | Size | Colour |
|------|--------------|------|--------|
| Header (wedge-serif) | elegant wedge-serif italic, high stroke contrast, not generic serif | 3-4x body text | Black #000000 |
| Subtitle (wedge-serif) | same serif, regular, sentence case, no period at the end | 1.3x body text | Charcoal #2D2D2D |
| Labels (geometric-sans) | geometric sans, warm, even stroke; box labels, node names, identifiers | medium, readable | Charcoal #2D2D2D or Black #000000 |
| Insights (condensed-italic) | condensed sporty italic, always in asterisks, e.g. "*this is the bottleneck*", "*critical path*" | 60-70% of labels | Primary accent (default) or secondary accent |

#### Palette

The colours come from the piece’s reference palette (its diagram ground, primary and secondary accent) when that section exists, else these defaults. Name each colour by its words and hex in the prompt.

```
Ground             — Off-white #F5F5F0 (flat page ground)
Primary accent     — Deep indigo #2B4C7E: key components, insights (10%)
Secondary accent   — Deep green #3A7D44: flows, connections (5%)
Charcoal #2D2D2D   — Text, labels (5%)
Black #000000      — Primary structure (bold ink)
```

Everyday objects, when the visual needs them, are technically drawn by an architect or artist type, never cartoon-like. The whole image should look like it was made on a whiteboard by an extremely talented artist with Architect training: like Excalidraw, but more Architect / Artistic, with hand-drawn components and labels roughly in the style of the fonts.

### Gotchas

#### Bold, high-contrast, saturated

The default model tends toward thin/pastel output, which the user rejected; the prompt pushes hard for bold, saturated, crisp.

Every technical-diagram prompt repeats the following directives, more than once if needed, because without them the output comes back bleached and is rejected:

- **BOLD BLACK INK** (#000000 or near-black) for primary linework — like a **thick drafting pen or black sharpie**, NOT a light pencil
- **DEEP SATURATED [primary accent name and hex]** — must read rich and deep, NOT lilac, NOT lavender, NOT pastel
- **DEEP SATURATED [secondary accent name and hex]** — rich, NOT pale seafoam, NOT washed blue-green
- **HIGH CONTRAST** between ink and the paper ground — the image should feel **CRISP**, not soft
- **LARGE BOLD UPPERCASE labels** — must be readable at thumbnail size without squinting
- **THICK, CONFIDENT arrowheads** — no hesitation, no faint lines
- **Professional technical illustration quality** — Tufte precision, architect's drafting plate, NOT a rough student sketch
- Hand-drawn imperfection is OK but strokes MUST be **BOLD and DELIBERATE**, never thin and uncertain
- Explicitly **reject** the words "light", "faint", "pastel", "thin", "sketchy", "rough" from the prompt — they bias the model toward washed-out output

When a diagram comes back bleached, thin, or pastel: regenerate immediately with stronger directives. For stubborn cases, switch model (see the model route notes below).

### Examples

**Use for:** Architecture diagrams, process flows, pipelines, infrastructure maps, board presentations.

```
User: "technical diagram: TCP flags byte (tcp[13]) bit layout with hex values and three worked sums"
→ TechnicalDiagrams, exact-text route
```

```
User: "blog header diagram for a post on a five-stage maturity model: the stages as a staircase, no title"
→ TechnicalDiagrams, static
→ A full-width 16:9 diagram on the palette ground with no title or subtitle, in Downloads for review
```

## Route notes (model: nano-banana-pro, flux)

- Nano Banana Pro defaults to thin, pastel output, so the BOLD directives under Gotchas matter most on it.
- For a stubborn bleached diagram, switch to `--model flux`: Flux tends to produce crisper, more finished technical illustration than nano-banana-pro.
