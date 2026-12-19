# Guest welcome Santa flight

Artwork: one Lovable image generation, job `image_0kmbtj1r758d1r8kkv6x5zr9r7`. Original illustration generated for this site, not the earlier photographic cutout. Stored as the transparent WebP CDN pointer `src/assets/art/santa-flight.asset.json`, rendered through `Art`.

Prompt: A polished isolated vintage European Christmas stationery illustration: kindly Santa in a cherry-red sleigh with warm gold runners, forest-green sack and presents, pulled by exactly five individually visible reindeer facing right. Miniature gouache/watercolor, delicate colored ink, reddish-brown deer, evergreen harnesses, golden bells, ivory beard. Genuine transparent alpha; no sky, clouds, scenery, paper rectangle, shadows, glow, checkerboard, window, frame, banner or text.

Processing: removed disconnected low-alpha specks and cropped to the connected subject group; lossless WebP, 2064 × 419. Alpha was checked and composited against the site's ivory for inspection.

Behavior: guest root only, one flight per page mount after image load, 3.6 seconds left-to-right with a restrained arc/bob. Completion or loading failure removes the overlay. Calm/reduced motion skips it. Fixed clipped viewport overlay, no layout space, no pointer events, no sound and no persistent data. Signed-in home still returns `StartHere` before this is rendered.

No browser or interaction tests run, as requested. Codex reviews and tests before publishing.

## Painted limb articulation

The same approved image supplies every pixel: ten polygon cutouts in `src/content/santa-flight.ts` isolate front and rear leg pairs for all five deer. A complementary SVG mask removes those regions from the stationary body/reins/Santa layer. Clipped copies underneath rotate around individual hip pivots, alternating front/rear swings over a 0.64-second gallop with 55ms stagger per deer. The extended transparent viewBox leaves room for hooves without clipping. The existing restrained group arc keeps the sleigh bob subtle. There is no new artwork, sound, or persistent state; all limb cycles stop when the 3.6-second flight unmounts, and calm/reduced motion still skips the entire overlay.