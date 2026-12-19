# Thank-you postcard repetition

The received postcard and its sibling chat-invitation component both used
`key={gift.id}` inside GiftDialog. React warned about duplicate child keys.
Typing/saving a thank-you note triggered reconciliation that could append
repeated postcards and action rows. The regression reproduced five download
buttons where there should be one.

The siblings now use distinct `postcard-` and `chat-` key prefixes while still
resetting correctly when the gift changes. No thank-you delivery, gift, reaction
or download behavior was otherwise changed.

Verification: 123 tests in 31 files, TypeScript and semantic ESLint passed.
The regression covers typing a note, repeat-submit locking, the saved-note
rerender and exactly one visible postcard, flip button and download button.
Quiet local browser checks typed the note one character at a time, saved it,
confirmed one card/action row and one note, flipped the postcard on a 390px
phone layout and found no console errors. Browser actions used an explicitly
labelled local demo with a local callback; no real person was messaged and no
account data was changed. Temporary test files were removed before building.
