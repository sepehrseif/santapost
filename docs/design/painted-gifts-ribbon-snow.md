# Painted gifts, fitted ribbon and snow

The real gift editor now starts with “Choose a gift”: six existing tree ornaments, with a persistent named gift summary. On phones the choices come before the large preview; “See my present” jumps to it. Letter, paper, ribbon/bow and tag/seal follow as separate steps. Changing an ornament, postcard picture or wrapping resets approval. Send still needs a finished wrap, a nonblank message and explicit approval.

The practice Workshop and real editor share the painted postcard picture catalog: eight original scenes and three new ones. The old stationery vignettes are no longer used as real postcard art. The sender sees the same PostcardFront/FlipCard renderer used by the recipient, scrapbook and PNG export. Existing parcel card formats remain valid. An optional, validated `illustration` id is stored in the existing gift JSON and versioned drafts; the existing database function preserves that JSON without a schema change. Old parcels lacking it fall back to a full painted scene for their card format. Typed titles/messages and ornament choices are preserved.

Ribbon bands are clipped separately to the front, top and right side of the drawn box, retaining the perspective and painted texture. Bow and tag motion pivot around their attachment points, use gentler springs, and do not animate on calm thumbnails. Ribbon removal and paper removal use exits instead of disappearing abruptly.

One decorative 28-flake CSS layer covers the viewport behind page content, cannot intercept clicks and is hidden when calm/reduced motion is requested. It creates no timer or network request.

## New artwork

Three original illustrations generated using Codex’s built-in image tool, not Lovable. Saved with alpha as 1024px-wide WebP, quality 87, under `src/assets/art/`:

- `card-fox-library.webp`: a scarf-wearing fox offers a wrapped book to a robin by a Christmas tree.
- `card-penguin-post.webp`: penguins deliver a ribbon-tied envelope at a snowy red postbox.
- `card-cookie-bakery.webp`: a gingerbread baker and smiling cocoa mug decorate a Christmas cookie.

Shared generation direction: isolated transparent landscape 3:2 subject grouping, cozy vintage Christmas children’s picture-book gouache, matte handmade paper texture in painted shapes, soft dry-brush edges, warm rusty red, muted forest green, buttery ochre, cream, warm brown and dusty blue; complete figures, clear small-scale composition, no words, border, logo, glossy 3D or photorealism. Original PNGs remain in Codex generated images; selected WebP assets are in the repository.

## Verification

108 tests in 28 files pass, as do TypeScript, production build and semantic lint on changed TS/TSX files. Added tests cover selection and delivery of a chosen picture/ornament, approval reset, every painted picture, old parcel fallback, sender/receiver projection and disabling snow for calm motion. Repository-wide formatting lint has pre-existing failures; it was not reformatted as part of this update.

Codex browser checks used the actual WrappingTable component in a temporary local-only test page (removed afterward; never published). Checked the red gingham/gold ribbon combination from the owner’s screenshot, live painted postcard selection, ornament summary, wrap completion and phone choices-first ordering. At 390px there was no horizontal overflow and no broken images. Checked the main app’s snow layer spans the viewport with pointer-events none. No new live accounts, paid model calls, gift sends or database changes were needed. No Lovable build credits or public deployment.
