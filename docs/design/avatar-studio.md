# Portrait studio (avatar customization) — design handover

Status: portrait direction approved; expanded Christmas options ready for review. Review it at `/studio`.
The page is not linked from the navigation, is marked `noindex` and is disallowed in `robots.txt`.
It reads and saves nothing: no account, database, matching or gift code was touched.

## Shipped update — 2026-12-15

The approved studio is connected to account storage at `/portrait`; `/studio` remains a local review route. The builder now includes visible male, female and neutral starting looks, four additional short hairstyles, three face shapes and facial-hair controls in the Face tab. These are editable style presets, not a saved gender field. Starting looks preserve the player's skin tone, name and biography.

`AvatarLook.face` is optional (`soft`, `angular`, `round`). Existing JSON portraits without it retain the original soft oval appearance. Server validation and saved-look reading recognize the new IDs; no database field or migration is needed. The braid drawing now includes continuous roots from the hairline behind both ears into the plaits, removing the detached-hair gap.

Codex validation: 71 automated tests, TypeScript and production build. Desktop and phone browser inspection confirmed the new male look, face/facial-hair controls and connected braids; the phone page had no document overflow or console errors. No Lovable agent request, generated image or paid AI call was used for this update.

The original design handover below is retained for reference.

## Files

| File | Purpose |
| --- | --- |
| `src/content/avatar.ts` | Every option list, pigment, sample look and line of copy. `AvatarLook` is the proposed saved shape. |
| `src/components/avatar/Portrait.tsx` | Draws a portrait from an `AvatarLook`. Original inline SVG, no image files. |
| `src/routes/studio.tsx` | The review screen. All state is local `useState`. |
| `src/styles.css` | Adds `stamp-paper` (perforated stamp cut with a mask) and `stamp-lift` (its shadow). |

## Data shape to connect

```ts
type AvatarLook = {
  skin: string;      // s1..s6
  face?: string;     // soft (legacy default) | angular | round
  hair: string;      // quiff | buzz | shortcurls | sidepart | bob | crop | curls | long | bun | braids | puffs | none
  hairColor: string; // ink | chestnut | copper | golden | silver | candy
  mood: string;      // smile | grin | wink | wow | cosy
  jumper: string;    // fairisle | tree | baubles | stripes | snow | hearts | ginger | cardigan
  hat: string;       // none | bobble | santa | antlers | earmuffs | beret | crown
  glasses: string;   // none | round | square | cat | half
  extras: string[];  // combinable accessories, including Christmas pieces
  backdrop: string; // plain | snow | wreath | lights | pines
};
```

Unknown ids fall back to a default drawing, so removing an option later never breaks an old portrait.
Suggested storage, not built: one `avatar_look jsonb` column on `profiles`, validated on the server against the id lists in `src/content/avatar.ts`. The existing `avatar_id` animal portraits can stay as the fallback when `avatar_look` is null.

## Controls

| Control | Type | Behaviour |
| --- | --- | --- |
| Tabs: Skin, Hair, Face, Jumper, Hat, Glasses, Extras, Backdrop | `role="tablist"` | Left and right arrows move between tabs. On phones the row scrolls sideways. |
| Option tiles | Buttons with `aria-pressed` | One choice per group, except Extras, which toggle and combine. Each tile shows the option drawn on the player's current portrait. |
| Surprise me | Button | Picks a random look. |
| Stamp my passport | Button | Plays the postmark thump (`data-sfx="stamp"`) and lands the existing postmark on the portrait and the passport card. This is where the save call belongs. |
| Sample looks | Six buttons | Load an invented example. Labelled "Sample" in the UI. |
| Name on your passport | Text input, 40 characters | Preview only. Real name comes from `profiles.display_name`. |
| Add a little hello (optional) | Text input, 80 characters | Secondary and optional. Empty shows "No hello yet, and that is fine." |

## States

- Default: `DEFAULT_LOOK`, no postmark.
- Edited after stamping: the postmark lifts off again, so the mark always means "this exact look was confirmed".
- Stamped: postmark animates in (scale 3 to 1, rotate -40 to -14 degrees, 0.25 s, the same motion as the delivery postmark). With reduced motion or calm mode it appears without movement.
- States still to design when functionality is connected: saving in progress, save failed with retry, and signed-out visitor.

## Layering rules in the artwork

- A top knot is hidden under the bobble hat, Santa hat, beret and crown.
- A moustache is not drawn when a beard is worn.
- Glasses sit above hair; hats sit above glasses; earrings, bow and holly sit on top.
- `crop="head"` and `crop="chest"` reuse the same drawing for option tiles and small round portraits.

## Where the portrait appears

- Passport: inside a perforated stamp on the scalloped membership card.
- Beside a gift: a round head portrait on a paper luggage tag, "Wrapped by <name>". The intent is that it stays hidden until the present is unwrapped.
- Small sizes: the head crop stays readable down to 32 px.

## Artwork and references

All portrait artwork is original and drawn in code. The owner's reference pack was used as inspiration for mood, palette and subject (knitted jumpers, postage stamps, postmarks). No reference image, or any part of one, is copied into the project, and the reference files themselves are unchanged, attribution marks included.

## Verified in this preview

Desktop 1280 px and phone 390 px: every tab opens, choices update the portrait, passport and gift tag, samples load, stamping shows its message, no sideways scrolling, no page errors.
Not verified: screen readers, real phones, and sound by ear.

## Christmas expansion

Added elf, wreath and pudding hats; reindeer and present knits; Rudolph nose, bell collar, tinsel, snowflakes, mistletoe and cocoa. Five optional backdrops: plain, snow, wreath, lights and pines. New hats that cover the top knot join the covering-hat list. Sample looks include these Christmas pieces. Missing backdrops render plain, preserving older portrait records visually.

## Low-credit reference details

Reference sheets 14–17 now inform separate original ink drawings in `FestiveInk.tsx`: 14 garlands on recipients, 15 Nutcracker theatre above the album, 16 pastel stationery and a new wrapping paper, 17 hanging ornaments above the studio. These are lightweight source drawings using existing palette tokens, not copied reference images. No additional image generation was used. Verified at 1280×1800 and 390×844, including selecting and wrapping with the new paper.
