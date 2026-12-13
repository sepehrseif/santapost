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
