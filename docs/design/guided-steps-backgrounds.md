# Guided gifts, postcard backgrounds and display fixes

Real gift creation now shows one step at a time: ornament, painted picture, postcard background, letter, wrapping paper, ribbon/bow, tag/seal, then review. The previous all-step tab bar and always-visible bare parcel are removed from real gifting. Next/Back keep the draft, a counter/progress indicator explains the current step, focus follows its heading, and an empty letter cannot advance to wrapping. Wrapping and approval/send controls appear only in the final review; returning to edit clears approval. The separate design preview retains its four wrapping tabs.

Five existing palette colours, four background patterns (plain, snow, stars and bows), four card edges and the existing card formats are available. Backgrounds use small native vector patterns around the original paintings. Optional validated `cardBackground`, `cardPattern` and `cardBorder` fields persist in the existing gift JSON and versioned drafts. Older parcels retain the blue/snow defaults. Projection, preview, recipient views and PNG export share the same renderer. No database migration or generated-file edit was needed.

The back of the postcard used container-relative padding on the container itself. That padding could resolve against a much larger ancestor/viewport. A fixed-aspect outer container and percentage-inset inner paper now keep both sides at 3:2 with a consistent narrow airmail edge.

The postal toast decoration used `::before`, which Sonner reserves for expanded swipe hit areas. The stripe now sits in the toast background, not its reserved pseudo-element, and toast layout uses Sonner’s absolute positioning with a bounded responsive width. Clicking a stamp toast or its accessible “See my stamp” action acknowledges that notice alone and opens `/stamps`, which displays the actual personal achievement named in that notice. No stamp awards or collection-envelope rules changed; earned envelope behavior was left alone at the owner’s request.

Snow is now pure white and denser: 64 flakes across multiple sizes and speeds, with larger foreground flakes. It remains behind content, pointer-events none, and off for calm/reduced motion.

## Codex verification

112 tests / 29 files pass. TypeScript, production build and changed-file semantic lint pass; the existing Shell fast-refresh warning remains. Repository-wide formatting lint has unrelated existing failures.

Tests cover single-step visibility, Next/Back retention, blank-letter guidance, repeat-send prevention, approval reset, AI-assisted editing, validated background choices, server projection and saved drafts, and stamp-notification routing/acknowledgement.

A temporary local-only page used the actual WrappingTable, Postcard and GameToaster components without creating or sending real gifts. Tested all eight steps, colour/pattern changes, notification action/compact bounds and postcard flips. Desktop front/back measured 484×323; phone front/back measured 315×210 at a 390px viewport, without horizontal overflow. The notification measured 352×147 with no background on Sonner’s reserved swipe pseudo-element. All testing after the owner’s sound request was muted; the temporary page explicitly disabled sound and was removed. No Lovable build credits or live AI calls used.
