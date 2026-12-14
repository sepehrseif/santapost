# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Audio sources (Merry Shipmas submission)

**Music**

“Jingle Bells (Calm)” by Kevin MacLeod
Source — https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100188
Licensed under Creative Commons Attribution 4.0
https://creativecommons.org/licenses/by/4.0/

Changes made to the recording (`jingle-bells-calm-loop.mp3`, pointer in `src/assets/audio/`):

- Trimmed 0.55 s of silence from the start and 2.85 s of silence from the end (142.05 s to 138.65 s).
- Added a 1.2 s fade to full silence at the very end so the loop restarts from quiet.
- Raised the level by 9 dB and re-encoded as a 128 kbps MP3 (embedded cover art and tags removed).
- No crossfade: the recording ends in silence, so it loops without one.

In the game it plays at a low volume, fades in over two seconds, is lowered during Santa's letter and gift unwrapping, and pauses while the tab is hidden. The same attribution is shown to players under **Music credits** (footer and sound panel); its text lives in `src/content/audio-credits.ts`.

**Button bell click**

“Sleigh_Bell_UI_Reverb_1” by SignatureSoundsOrg
Source — https://freesound.org/people/SignatureSoundsOrg/sounds/883409/
Licence — CC0 public domain, https://creativecommons.org/publicdomain/zero/1.0/ (no attribution required; credited as a courtesy)

Changes (`bell-click.wav`): shortened to the first 0.5 s with a 0.28 s fade-out, mixed to mono; played at a low level with a tiny random pitch variation.

**Other sound effects**

Paper, envelope, stamp, sleigh-bell flourish, gift chime, ornament chime, ribbon, paper tear and reveal are synthesized at runtime by `src/lib/sound.ts` with the Web Audio API. No recordings are used for them, so there is nothing to license or attribute. If a recorded effect is added later, list its source, author and licence here and in `src/content/audio-credits.ts`.

## Accounts, clubs and invitations (Phase 1)

The demo still runs entirely in the browser. Real accounts, clubs and invitations use Lovable Cloud.

**Sign-in:** Google, and email with password (email verification on, password reset at `/reset-password`). Sessions persist. Guests can play the whole demo without an account.

**Pages:** `/auth`, `/reset-password`, `/passport` (My Christmas Passport), `/clubs`, `/clubs/new`, `/clubs/$clubId`, `/invite/$token`.

**Database tables** (migrations in `drizzle/migrations/`): `profiles`, `user_preferences`, `clubs`, `club_members`, `invitations`, `notifications`, `email_delivery_logs`. Every table has row-level security; visitors who are not signed in have no access at all.

**Where things live**
- `src/lib/club-rules.ts`: pure rules (invitation state, joining, email match, time zones), tested in `src/test/club-rules.test.ts`.
- `src/lib/club-schemas.ts`: input validation shared by forms and server.
- `src/lib/clubs.functions.ts`, `src/lib/invitations.functions.ts`: server functions for every write. `src/lib/clubs.server.ts`: privileged helpers, server only.
- `src/services/account.ts`: browser reads under row-level security.
- `src/lib/session.ts`, `src/components/Account.tsx`: who is signed in, sign-out, the Sign In control.
- `src/components/club/`: club form, invitation composer and letter, account post, practice (demo) houses.
- `src/content/club.ts`: all copy for these features.

**Invitation links** look like `/invite/open#<secret>`. Only a hash of the secret is stored, links expire after 21 days and can be revoked or replaced.

**Email:** account verification and password-reset emails are sent by Lovable Cloud's built-in sender. Invitation, acceptance and welcome emails are not built yet: they need a sender domain the owner controls (More → Emails). Until then invitations are shared by link, and nothing in the app claims an email was sent.

**Working through GitHub:** change the database only by asking Lovable (never edit `drizzle/` or `supabase/` by hand), keep secrets out of the repo, and run `bunx vitest run` before pushing. `.env` holds only public values and must stay committed.

