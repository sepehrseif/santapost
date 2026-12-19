# Shared gift steps and Christmas chocolate money

The unlinked `/wrapping` design preview still used the old four-tab layout and
three square card-format pictures. It now uses the same eight guided steps as
the authenticated gift form: ornament, painted picture, postcard background,
letter, paper, ribbon/bow, tag/seal and final review. One step is visible at a
time. Next/Back keep choices; empty messages cannot advance. The preview keeps
its explicit local-only banner, simulated postcard label and no real-send
button. Real delivery still requires wrapping and explicit sender approval.
No fake send callback or fake delivery was introduced.

The shared form now always uses painted PostcardFront choices and FlipCard
previews. Old navigation and square card thumbnails were removed. All 11 cute
painted postcard pictures and the existing colour/pattern/edge choices remain.
Existing real gift tests cover approval, repeat-send locking, failures and
editable AI suggestions; no live AI calls were made.

The stamp shop now uses CoinAmount for its balance, 10/15-coin price buttons,
purchase price and remaining balance. The decorative icon has empty alt text;
the amount still includes a screen-reader coin label. Loading/error states,
confirmation, ownership, starting balance and transaction rules are unchanged.
The existing purchase test verifies confirmation, one transaction and the
balance/ownership update after buying.

## Artwork

Built-in Codex image generation produced the original transparent icon; no
Lovable agent or AI-gateway call was used. Selected asset:
`src/assets/art/chocolate-coins.webp`, 384px WebP, rendered through Art.

Final prompt: "Use case: illustration-story. A tiny Christmas game-currency
icon, centered on transparent background: three chunky chocolate coins, two
wrapped in warm embossed golden foil with a simple Christmas tree/star stamped
into the foil, one partly unwrapped revealing rich brown chocolate. One small
red festive ribbon tucked at the side and a tiny holly sprig. Charming vintage
Christmas gouache and delicate slightly wobbly ink outlines, Scandinavian
storybook stationery, cream, muted gold, warm brown, forest green and Christmas
red. Readable silhouette at 40px, simple shapes and restrained details, complete
unclipped icon, generous transparent margins, square canvas. NO numbers,
lettering, dollar sign, bitcoin or logos; no scene, background, outer frame or
cast shadow; not glossy 3D or photorealistic."

## Verification

122 tests in 30 files passed, including a complete local preview journey and
the shop purchase confirmation/balance test. TypeScript and semantic ESLint
checks passed. Quiet local browser checks completed all eight preview steps,
selected a painted postcard, blocked an empty letter, retained the edited
message through review and flipped the final postcard. No real-send control
appeared in the local preview. Desktop and 390px checks verified the card
choices and chocolate money at balance/price sizes without overflow or broken
images. Visual money examples were explicitly marked as design previews; no
real account, coins or gifts were changed during browser checks. Temporary
harness files were removed before the production build.
