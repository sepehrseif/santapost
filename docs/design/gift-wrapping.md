# Gift wrapping — design handover

Review at `/wrapping`. Local-only, unlinked from main navigation, noindex, disallowed in robots.txt. It sends and saves nothing; existing workshop and account screens are unchanged.

## Files and proposed shape

- `src/content/wrapping.ts`: `WrapLook`, options and seasonal copy.
- `src/components/design/Parcel.tsx`: inline SVG parcel and wrapping stages.
- `src/routes/wrapping.tsx`: four-step table, message and choices.

`WrapLook` is an id record: card, message, paper, ribbon, bow, tag, seal and sprig. Message is limited to 300 characters. All choices are local; validation and persistence belong to the future gift service.

## Options and interactions

Three card formats, eight papers, five ribbons/string types, four bows, three tags, four wax seals and five sprigs. Each option draws the current parcel with that choice. The card formats currently change the illustration choice and letter border; full opening/folding treatments are still for functional integration.

Wrap it up reveals paper, draws ribbon bands, springs in a bow, swings the tag and presses the wax seal. A synchronous lock prevents repeat submissions. Controls are disabled during wrapping; timers clear on departure. Reduced motion finishes immediately, without moving the seal. Unwrap and change it returns to the bare box.

No sender name is added; tag and letter use anonymous sample addressing. The message never leaves the page. Existing game wrapping is not replaced.

## Checks

Desktop 1280×1800 and phone-sized 390×844: message edit, paper/ribbon/bow/sprig/tag/seal choices, completed wrapping and reset, no sideways overflow or page errors. No real sending or saved gift tested.
