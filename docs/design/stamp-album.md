# Stamp album — design handover

Review at `/album`. Local-only, unlinked from main navigation, noindex, disallowed in robots.txt. Existing achievement stamps and earned-stamp rules are unchanged.

## Files and artwork

- `src/content/collection.ts`: two six-stamp series, names, descriptions, suggested earning actions and four ink postmarks.
- `src/content/samples.ts`: explicitly invented progress and arrival dates.
- `src/components/design/Stamps.tsx`: perforated stamps with face values and textured ink postmarks.
- `src/routes/album.tsx`: local album, details and envelope arrival.
- `src/assets/art/sv-*.asset.json`: twelve original generated Christmas vignettes, hosted as app assets and rendered through Art.

The painted sheet was generated with the Lovable CLI using the existing parade as a style reference. Individual vignettes were cropped into square stamps; no supplied reference artwork was copied. Face values are fictional decorative postage, not prices or money.

## Interactions and handoff

Sample album loads invented progress; Start empty clears only the preview. Filled slots show stamps, empty slots state a suggested action. Details open in a keyboard-dismissible dialog.

Show a stamp arriving opens an envelope. Opening it reveals a vignette and its story; Hinge it into my album adds it to local state. No real reward is granted. The suggested earning actions are design copy, not implemented rules; the future service must confirm awards and ownership. Postmarks shown here are labelled samples.

## Checks

Desktop 1280×1800 and phone-sized 390×844: empty/sample states, open envelope, inspect new stamp, hinge into album, count update, no sideways overflow or page errors. No award or persistence service tested.

## Reference review

The owner flagged that references 14–17 were not visibly reflected. Confirmed: the stamp generation used the existing parade illustration, not these four sheets. 14 and 17 emphasize fine red/blue ink, garlands and ornaments; 15 adds Nutcracker theatre; 16 adds delicate pastel outlines. The current gouache stamps are a separate interpretation and should not be described as matching those references.

## Low-credit reference details

Reference sheets 14–17 now inform separate original ink drawings in `FestiveInk.tsx`: 14 garlands on recipients, 15 Nutcracker theatre above the album, 16 pastel stationery and a new wrapping paper, 17 hanging ornaments above the studio. These are lightweight source drawings using existing palette tokens, not copied reference images. No additional image generation was used. Verified at 1280×1800 and 390×844, including selecting and wrapping with the new paper.
