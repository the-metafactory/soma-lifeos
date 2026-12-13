# Public site launch completeness

A public-site build includes its agreed launch infrastructure. This applies to new public sites and launch completion, not isolated components or local mockups.

## Facts and gotchas

The project owns its operational requirements and verification commands. Soma has no installation-specific registration service. Use the project's documented deployment target, actual build output directory and analytics configuration as the source of truth.

## Guards

Prepare and verify the build before requesting approval for a held action. A held deployment leaves live-dependent criteria open and names the remaining action. This reference grants no publication, credential or infrastructure permission; the explicit-yes boundary is in [deployment approval](../Workflows/DeployDesign.md).

## Route notes

Keep independently verifiable launch criteria in the project's own specification:

- Site identity survives tabs, bookmarks, phone shortcuts and sharing: logo, SVG/favicon fallback, touch icon, raster social card and resolving head references. Open Graph and X metadata use the canonical origin with descriptive image alt text. Manifest, robots policy and sitemap match actual routes and intended indexing.
- Build and authorized deploy commands assert emitted output, asset formats and dimensions, local references, canonical metadata and analytics source identity. Source-file existence alone does not prove packaging.
- Applicable registrations and integrations are checked against their live authority. Source registration and cloud deployment have separate evidence.
- Browser evidence covers rendered assets and desktop/mobile layouts, the main task and console errors. Analytics evidence covers actual pageviews and engagement plus their reporting destination. Security evidence covers the authorized deployed target, relevant protected/data paths and headers. Missing verifiers remain visibly open.
