# Christmas stamp shop

The shop offers 14 reusable postage designs: the two original ink marks, eight existing Lovable painted vignettes, and four new Codex illustrations. Each has a fixed mixed price of 10 or 15 virtual chocolate coins; prices never reroll on refresh. The three free stamps remain available. Paid postage is distinct from earned album rewards, even where the artwork is shared.

The approved album's perforated paper frame is reused in the shop, wrapping choices and postcard. Menu, layout tokens and existing artwork are preserved. Ownership and the coin balance are checked by the existing authenticated server functions; the service-only database RPC supplies the price, locks the wallet and makes repeat purchases free of duplicate charges. Historical 40-coin purchases and current balances are preserved without refunds or re-grants.

## Managed database

Lovable applied `drizzle/migrations/0004_expand_stamp_shop_prices.sql` in commit `2f57ee5`, using Codex's exact supplied SQL. Final reported task cost: **0.30 build credits**. No Lovable agent tests, art generation or publication were requested. The proposal in `docs/integration/stamp-shop-database-proposal.sql` is a historical artifact, not a second migration to run.

## Artwork

Generated with the built-in image-generation tool, inspected, then resized/encoded as 512px WebP with `cwebp`. Originals remain in Codex generated images; project-ready files are:

- `src/assets/art/sv-letterbird.webp`
- `src/assets/art/sv-snowglobe.webp`
- `src/assets/art/sv-cookie-star.webp`
- `src/assets/art/sv-candle-wish.webp`

Reference: the existing `sv-robin` painted stamp and the approved Christmas palette. No existing artwork was replaced.

Prompt for A Robin's Letter: Create one square Christmas postage-stamp illustration vignette, full-bleed square artwork only, no perforated border, no words, no numbers. Subject: a small red-breasted robin wearing a tiny knitted green scarf, delivering a cream envelope beside a red snowy postbox among holly leaves and red berries. Match a cozy vintage hand-painted gouache children's storybook: matte rough handmade paper grain, visible uneven brushwork, simplified rounded folk-art shapes, muted powder blue snowy background with scattered cream snowflakes, forest green leaves, warm rusty red, ochre, cream, warm brown; restrained festive charm, polished original illustration, readable tiny at stamp size. No gradients, no glossy 3D, no photorealism, no watermark. A single centered coherent scene with generous breathing space and no frame.

Shared prompt for the other three: One square full-bleed illustration for a vintage Christmas postage stamp; artwork vignette only, no frame, no border, no text, no numbers. Cozy hand-painted gouache folk-art storybook style, rough matte paper grain and visible dry brushwork, simplified rounded shapes, muted powder blue, forest green, warm rusty red, ochre, cream and warm brown. Match an existing illustrated Christmas stamp collection with handmade charm and polished readable tiny details, no glossy 3D or photorealism, no watermark.

Subjects appended to that shared prompt:

- Snow Globe Wishes: A small glass snow globe containing a cozy tiny red-roofed cottage and two fir trees, cream snowflakes inside and outside, muted deep forest green background, warm ochre wooden base, holly leaves in lower corners, magical winter keepsake.
- Christmas Cookie: A star-shaped gingerbread biscuit tied with a small red ribbon, cream icing and tiny holly leaves, resting by a forest-green fir sprig and red berries against muted snowy powder blue paper, warm Christmas baking charm.
- A Candlelit Wish: A single glowing cream Christmas candle with a tiny ochre flame in a dark green scalloped holder, small red ribbon tied around holder, fir sprigs and a few holly berries, deep muted winter blue background sprinkled with small cream stars; peaceful festive vignette.

## Verification

94 automated tests, TypeScript, production build and changed-file ESLint pass. New tests cover purchase confirmation/cancellation, balance and ownership refresh, rejecting caller-injected price/actor, unowned stamp rejection and including an owned stamp in the sent payload. Transactional Codex database checks cover every catalog price, duplicate purchases, old ownership, overdraft refusal, unknown items, stamp persistence on delivery/open and private grants/RLS; the transaction rolls back and follow-up checks confirm zero test identities.

The PR's final verification comment records the actual browser buying/using checks and publication outcome. A rollback must retain recognition of new postage ids in parcel validation and rendering once gifts using those ids exist; do not remove the additive database migration or player purchase records.
