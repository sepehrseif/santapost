<p align="center"><img src="src/assets/art/santa.webp" alt="Santa’s Surprise Club emblem" width="88"></p>

# Santa’s Surprise Club

**Give a little mystery. Unwrap a little magic.**

A hand-painted digital Secret Santa experience for people joining alone or with friends. Write a postcard, choose a tree ornament, wrap a surprise, and send a little Christmas cheer. Every opened gift adds a keepsake to the recipient’s tree.

**[Play the live app](https://santapost.lovable.app)** · [How it works](https://santapost.lovable.app/how-it-works) · [Development guide](CONTRIBUTING.md) · [Documentation](docs/README.md)

Built for Merry Shipmas. The app combines a vintage Christmas stationery style with tactile gift-opening interactions, illustrated avatars and an optional AI writing helper.

## Try it

1. Open the live app and choose **Try a Demo**. No account is needed.
2. Click the red wax seal to read Santa’s letter, then open the welcome gift.
3. Hang the ornament on your tree and try making a practice gift in the Workshop.
4. Sign in when you want to exchange real gifts with other participating players or a private club.

**Demo recipients, including Juniper, are sample characters.** Practice gifts and progress stay in the browser; they are not sent to real people.

## What you can do

| Feature                         | Experience                                                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Give and unwrap                 | Choose an ornament and illustrated postcard, customize the background, write a letter, then add paper, ribbon, a tag and a seal. Review before sending. |
| Build a Christmas tree          | Open presents, hang and move their ornaments, revisit postcards, leave reactions and write thank-you notes.                                             |
| Join alone or with friends      | Opt into Worldwide to choose an available participant, or create/join a private club and draw names.                                                    |
| Ask the AI helper               | For a current real recipient, choose a mood and get three editable letter-and-ornament ideas. Sending always requires your approval.                    |
| Start a conversation            | After a real gift is opened, either person can request a chat. Identity consent and mutual acceptance come before messaging.                            |
| Make a Christmas passport       | Choose a portrait or illustrated creature, a background, and the interests you want other players to see.                                               |
| Collect stamps                  | Earn and collect postage, or spend virtual chocolate coins in the stamp shop. Coins have no real-money checkout.                                        |
| Keep the atmosphere comfortable | Sound controls, saved mute settings and calm/reduced-motion support accompany the music, snowfall and animations.                                       |

### Demo and connected features

|             | Practice/demo                      | Signed-in account                                      |
| ----------- | ---------------------------------- | ------------------------------------------------------ |
| People      | Clearly labelled sample characters | Actual available participants and club members         |
| Storage     | This browser/device                | Account-backed collections and exchanges               |
| Sending     | Local simulated deliveries         | Server-checked delivery to the selected recipient      |
| Suggestions | Built-in practice suggestions      | Metered, server-side AI suggestions for a pending gift |
| Chat        | Real-account sign-in required      | Gift-linked conversations with mutual consent          |

Worldwide depends on other people opting in and being available. An empty recipient list is shown honestly; sample people are never substituted. Joining does not guarantee someone will send a gift back.

## Run locally

Use **Node.js 22.12 or newer** and npm. The installed Vite version also accepts Node.js 20.19+; the lockfile is the dependency source of truth.

```sh
git clone https://github.com/sepehrseif/santapost.git
cd santapost
npm ci
npm run dev
```

Open the local address printed by Vite. The practice flow needs no service-role or AI key. This repository’s tracked `.env` contains public Supabase connection configuration only; those values are not backend credentials.

To use your own backend, copy [`.env.example`](.env.example) to `.env.local` and replace the placeholders. `.env.local` is ignored by Git. Never put privileged credentials into a `VITE_` variable or the tracked `.env`.

### Connected-service configuration

| Variables                                                                        | Purpose                                                                                    |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID` | Public browser connection configuration.                                                   |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_PROJECT_ID`                | Matching server connection configuration.                                                  |
| `SUPABASE_SERVICE_ROLE_KEY`                                                      | Server-only account/exchange operations. Never expose this to the browser.                 |
| `LOVABLE_API_KEY`                                                                | Server-only access to the managed AI gateway.                                              |
| `LOVABLE_AI_MODEL`                                                               | Optional model override; the code’s default is in `src/services/gateway-writer.server.ts`. |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `SITE_URL`                                | Optional gift-arrival email delivery; use an HTTPS site URL and a verified sender.         |

Real account features require a compatible, provisioned Supabase schema and configured authentication. Optional Google sign-in also requires provider setup. Migration history is in `drizzle/migrations/`; follow the project’s managed migration workflow rather than editing applied migrations.

Email is optional: in-app gifts and receipts do not depend on mail delivery. The app distinguishes disabled, submitted and failed email status; provider acceptance is not a guarantee of inbox delivery.

AI requests are metered by the service provider, require a confirmed account and pending recipient assignment, and are limited to ten requests per account/day. Valid suggestions are cached. If the helper is unavailable, the letter remains editable and is never sent automatically.

## Development commands

```sh
npm run dev          # Local development
npm test             # Vitest regression suite
npx tsc --noEmit      # TypeScript checks
npm run lint         # ESLint and formatting rules
npm run build        # Production client/server build
npm run preview      # Preview the built app
```

The repository also has `npm run test:watch` and `npm run format`. Some older files are not normalized to the current formatter; avoid formatting the entire repository for an unrelated change.

The latest verified application suite contains **128 passing tests**. Coverage includes gift approval/idempotency, demo separation, account collection recovery, invitation and chat consent, AI output validation, stamp purchases, postcard rendering, first-letter guidance and audio startup. A test pass does not replace checking a configured live account flow.

## Project map

```text
src/
  routes/              File-based pages and root layout
  components/          Shared Christmas UI, gifts, portraits and chat
  content/             Seasonal copy, artwork names and option catalogs
  game/                Practice state, game rules and sound rules
  lib/                 Server functions, validation, account rules and shared audio
  services/            Typed service boundaries, AI writing and email adapters
  assets/              Artwork/audio files and managed CDN asset pointers
  test/                Vitest and interaction regression tests
drizzle/migrations/    Versioned managed database history
docs/                  Design decisions, feedback fixes and integration notes
```

See the [route guide](src/routes/README.md) for URLs. Some illustrations and audio use managed CDN pointers rather than bundled files; an offline checkout may not display every remote asset.

## Privacy and implementation notes

- Private taste answers are stored separately from public interests. Players review which broad interest tags they share. Creative gift writing receives approved tags, not names or raw private stories; optional classification is a separate server-side step.
- Account writes go through authenticated, validated server functions. Database row-level policies and transactional rules protect memberships, exchanges and chat participation.
- Opening a gift does not automatically reveal identities or grant chat access. A chat request includes explicit identity consent, followed by acceptance by the other person.
- Guest progress is not silently imported into or overwritten by an account session. Account collection conflicts offer recovery rather than silently discarding work.
- Music starts as soon as the browser permits playback. If autoplay is blocked, the buffered track waits for the first tap. Saved mute preferences are respected.

## Hosting and tooling

The app uses React, TypeScript, TanStack Start/Router/Query, Tailwind CSS, Motion, Supabase and Vitest. It was developed with **Codex and Lovable**, and the live app is hosted through Lovable Cloud. Everyday UI, copy and tests can be edited locally; database provisioning, runtime secrets and generated integrations use the managed project workflow. Keep shared Git history intact because the connected editor synchronizes commits.

## Contributions and security

Bug reports should include the page, steps to reproduce, expected/actual behavior and whether you used a real account or the demo. Read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing a change. For vulnerabilities or exposed credentials, follow [SECURITY.md](SECURITY.md) rather than posting sensitive details in a public issue.

## Audio sources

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

In the game it plays at a low volume, fades in over 0.2 seconds, is lowered during Santa's letter and gift unwrapping, and pauses while the tab is hidden. The same attribution is shown to players under **Music credits** (footer and sound panel); its text lives in `src/content/audio-credits.ts`.

**Button bell click**

“Sleigh_Bell_UI_Reverb_1” by SignatureSoundsOrg
Source — https://freesound.org/people/SignatureSoundsOrg/sounds/883409/
Licence — CC0 public domain, https://creativecommons.org/publicdomain/zero/1.0/ (no attribution required; credited as a courtesy)

Changes (`bell-click.wav`): shortened to the first 0.5 s with a 0.28 s fade-out, mixed to mono; played at a low level with a tiny random pitch variation.

**Other sound effects**

Paper, envelope, stamp, sleigh-bell flourish, gift chime, ornament chime, ribbon, paper tear and reveal are synthesized at runtime by `src/lib/sound.ts` with the Web Audio API. No recordings are used for them, so there is nothing to license or attribute. If a recorded effect is added later, list its source, author and licence here and in `src/content/audio-credits.ts`.

## Artwork and licensing

Design decisions and recorded artwork prompts are in [docs/design](docs/design). Third-party media retains its own licensing and attribution requirements. No project-wide license file is currently included; the audio licences above apply to their respective recordings.
