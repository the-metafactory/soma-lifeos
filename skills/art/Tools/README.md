# Art tools

Run these from an installed member or set `ART_SKILL_DIR` to its absolute directory. Install the TypeScript tool dependencies in this directory with `bun install --frozen-lockfile`.

## Tools

- `Generate.ts`: image generation, named-intent validation, size checks, reference images and format detection. `--help` lists flags; `--dry-run` validates without API access. Credentials are environment variables only.
- `RemoveBg.ts`: local background removal to a distinct PNG. Requires an existing `rembg` executable (`REMBG_BIN`, default `~/.local/bin/rembg`) and a locally cached `birefnet-general` model. Provision the model before invoking this tool; first-run model downloads are outside this member's declared network capabilities. It preserves the source and uses the multi-subject model. No runtime installer is supplied.
- `FillFrame.ts`: optional crop/reframe helper using ImageMagick. Give a distinct output path when the source is unique.

Optional host tools: ImageMagick (`magick`) for composition and channel inspection; `rsvg-convert` for authored SVG to PNG. `open` is a macOS preview command; other hosts can use their image viewer.

## Route notes

The generator retains the pinned upstream identifiers for Google's direct image API and the Flux and Nano Banana endpoints on Replicate. `GOOGLE_API_KEY` selects credentials for `nano-banana-pro`; `REPLICATE_API_TOKEN` is used for `flux` and `nano-banana`. API model names and size formats are in [Models](../references/Models.md).

Images are reviewed in Downloads. A successful API response, PNG header or tool exit code does not verify idea, style or text. Inspect the image before reporting completion and wait for approval before project entry.
