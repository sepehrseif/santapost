# Mystery recipients — design handover

Review at `/recipients`. Design preview only: unlinked from main navigation, noindex, disallowed in robots.txt. No account, matching or delivery connections.

## Files and proposed shape

- `src/routes/recipients.tsx`: local selection and Santa's letter-shuffle animation.
- `src/content/recipients.ts`: seasonal copy.
- `src/content/samples.ts`: three invented, visibly labelled sample recipients.
- `src/components/design/Stamps.tsx`: reusable ink cancellation mark.

Proposed display data: opaque recipient id, anonymous nickname, broad region, jumper-only portrait, likes, wished-for tone, things to avoid. The preview does not return real names, head portraits or locations. Production must obtain only anonymous, permitted display fields from a checked service.

## Interactions

Choose a letter to land the ink postmark (scale 3 to 1, rotation -40 to -14, 0.25 seconds). Let Santa choose hops across the three letters and slows down before stamping its selection. Buttons are disabled while shuffling; a synchronous lock blocks repeat taps before the first rendered update. Reduced motion chooses immediately. Timers are cleared on departure.

The chosen panel links to the separate wrapping preview; it does not reserve a recipient, persist the choice or create a gift. Connecting the choice and handling unavailable recipients waits for functional approval.

## Checks

Desktop 1280×1800 and phone-sized 390×844: manual selection, Santa selection, wrapping link, no page errors or sideways overflow. No real matching tested.

## Low-credit reference details

Reference sheets 14–17 now inform separate original ink drawings in `FestiveInk.tsx`: 14 garlands on recipients, 15 Nutcracker theatre above the album, 16 pastel stationery and a new wrapping paper, 17 hanging ornaments above the studio. These are lightweight source drawings using existing palette tokens, not copied reference images. No additional image generation was used. Verified at 1280×1800 and 390×844, including selecting and wrapping with the new paper.
