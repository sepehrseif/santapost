# Christmas characters, header garland and likes menu

The portrait studio now offers Male look, Female look and Christmas characters.
The character shelf includes all eight original animal/Christmas portraits and
seven new friends: Christmas bunny, Little dragon, Holly unicorn, Jingle-bell
kitten, Doodle reindeer, Snow fairy and Doodle bunny. Human portraits remain
fully editable. Character portraits use finished artwork with five background
choices; hair/skin/clothes controls are hidden for that shelf. Name and bio stay
in place when switching. Sample people explicitly switch back to a person.

An optional `character` id travels in the existing `profiles.avatar_look` JSON.
Old portraits keep working; old animal profiles open with their current animal.
The shared Portrait renderer serves the studio, passport, club lists and sender
snapshots. The existing authenticated save and server validation are reused.
No database changes, migrations, new accounts or email changes are needed.
No Lovable agent or AI-gateway calls were used.

The header garland continues across the start section on larger screens, with
small gold pins finishing both ends. Phones keep a simpler readable garland.
The likes filter now opens as an accessible paper menu with the site's cream,
red and dusty-blue palette, dashed separators, marked selection, scrolling and
keyboard controls. It still updates the same real discovery query.

The stamp-notice message remains clickable using a real button; its previous
unsupported Sonner option produced a TypeScript error. See my stamp still uses
the existing action and no stamp-award rules changed.

## Artwork and generation prompts

Built-in Codex image generation was used, not Lovable's agent. Transparent PNG
originals stay in Codex generated images; selected assets are compressed 512px
WebP files in `src/assets/art/av-{rabbit,dragon,unicorn,cat,deer-ink,fairy-ink,hare-ink}.webp`.
Every image is rendered through Art, inside the shared Portrait component.
Original artwork files are untouched. The first outline-only drafts are unused.

Painted prompt template: "Create one new original Christmas avatar icon:
[subject]. Centered front-facing head-and-small-neck portrait, complete
silhouette, generous transparent margins. Charming vintage Christmas ink doodle:
very thin slightly wobbly dusty-blue/forest-green pen outlines, delicate sparse
watercolor/gouache fills cream muted red forest green butter yellow. Friendly
dot eyes tiny red nose/smile, Scandinavian folk-art stationery. Flat handmade,
not glossy 3D/photo. Square transparent. No torso, human body, scene, frame,
stamp border, text, numbers, shadow."
Subjects: white bunny with green hat and starred bow; sage-green dragon with
red scarf and stars; cream unicorn with pink mane, holly and gold horn; cream
kitten with red paper-cracker crown and green bell collar.

Final ink prompt template: "Create an original Christmas avatar icon: [subject].
Centered complete head with tiny neck, friendly tiny dot eyes, tiny red nose and
smile. Vintage whimsical Christmas stationery. MIXED STYLE: the face, ears, hair
and wings/antlers are EMPTY transparent interiors with delicate dusty-blue
slightly wobbly pen outlines; accessories specified as SOLID have opaque richly
filled red/green/gold gouache shapes. Strong visible filled accessories are
essential, not just colored outlines. About 70% airy line drawing and 30% colored
festive details. Each creature has a distinctive silhouette, gentle folk-art
charm, no 3D, no photorealism, no thick black outlines. Transparent background,
square canvas, generous margins. No body, scenery, lettering, frame or watermark."
Subjects:
- Snow fairy: pointed ears, butterfly wings, flowing curlicue hair, floppy SOLID
  RICH RED Santa hat with cream fluffy brim and green holly, solid green ribbon.
- Reindeer: wide ears, long thin-line antlers carrying SOLID RED and GOLD baubles,
  chunky knitted SOLID FOREST GREEN scarf, no hat.
- Moon bunny: long ears, crown of SOLID GOLD crescent moons with two hanging red
  stars, large SOLID CHRISTMAS RED bow, no Santa hat.

## Verification

116 tests in 29 files passed. TypeScript and the production build passed.
ESLint semantic checks passed (the pre-existing Shell fast-refresh warning
remains; repository-wide Prettier formatting was not changed).
Desktop 1280px and phone 390px checks confirmed the character shelf, background
selection, local save payload, switching to human controls and the paper menu.
The menu was tested with pointer selection and keyboard End/Enter selection.
All character images loaded, with no horizontal overflow. The garland was also
checked in its desktop and phone layouts.
Browser checks use an isolated temporary local harness with sound explicitly off;
its save callback records test data locally and does not change a real account.
The normal authenticated server write is covered by its existing contract; no
production profile is overwritten for a visual test. Temporary harness files are
removed before publishing.

## Follow-up: keep the outline versions and match Plain paper

The owner also selected the original three lighter outline versions. They are
additional choices, not replacements: Little fairy (`av-fairy-sketch.webp`),
Jolly reindeer (`av-deer-sketch.webp`) and Elf bunny (`av-hare-sketch.webp`).
The shelf now has 18 choices. These use the already-generated transparent
originals; no further generation or Lovable credits were used.

Their generation prompt: "Create one original Christmas avatar icon: [subject].
STYLE is extremely sparse thin-line ink doodle, like a mouse drawn with blue pen
and just a red hat. Almost entirely transparent face interior; do not paint or
fill the face or cheeks. Delicate slightly wobbly dusty blue outlines, tiny dot
eyes and red nose, spare red and green accents on accessories only. Most of the
image is empty transparent space. Charming vintage Christmas stationery,
cheerful and quirky. Centered complete head silhouette plus tiny neck, no body,
no scene, no frame, no text, no shadow. Transparent background. Square icon with
generous margins. NOT a fully painted or filled gouache face, NOT 3D."
Subjects: a wide-eared reindeer with long antlers, two red baubles and a small
green scarf; a smiling snow fairy with pointed ears, butterfly wings and a red
pointed hat; a long-eared moon bunny with a red elf hat and green jester collar.

Plain paper previously returned a transparent background, which let the stamp
frame's blue tint and speckles show through in the large preview. It now draws
an opaque paper layer in the shared renderer for both people and creatures.
All five background choices therefore match between the main preview, option
thumbnails and passport examples. Regression coverage checks the plain layer
and switching back to snow.

The five character backgrounds are now compact 48px clickable swatches above
the character shelf. Each shows just its background, has an accessible name
and pressed state, and displays the selected name alongside the row. The large
repeated character-background cards were removed. All five choices remain.

Follow-up verification: 121 tests in 30 files, TypeScript and semantic ESLint
checks passed. Quiet desktop and 390px phone browser checks confirmed the three
extra images load, plain/snow/pines switches update the shared preview, the
plain layer is opaque paper, swatches sit above characters and nothing overflows.
The regression tests cover both human and creature plain backgrounds and the
swatch save payload. No real account data was changed for these visual checks.
