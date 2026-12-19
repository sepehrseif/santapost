/** Lists audio sources and attribution shown in the app. */
/** Audio attribution shown in the Music credits panel. Keep in step with the README's "Audio sources". */
export const MUSIC_CREDIT = {
  title: "“Jingle Bells (Calm)”",
  artist: "Kevin MacLeod",
  sourceLabel: "incompetech.com",
  sourceUrl: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100188",
  licenseLabel: "Creative Commons Attribution 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  edits: [
    "Trimmed 0.55 seconds of silence from the start and 2.85 seconds of silence from the end.",
    "Added a 1.2 second fade to full silence at the very end, so the loop restarts from quiet.",
    "Raised the overall level by 9 dB and saved it again as a 128 kbps MP3.",
    "No crossfade was added: the recording ends in silence, so it loops without one.",
  ],
  inGame:
    "In the game it plays quietly, fades in over a fifth of a second, and is lowered during Santa’s letter and gift unwrapping.",
} as const;

export const EFFECTS_CREDIT =
  "Every other sound (paper, envelope, stamp, sleigh bells, chimes, ribbon, unwrapping) is made by the game itself while you play. No recordings are used for them, so they need no licence or credit.";

/** Not required by its licence (CC0); credited as a courtesy and for the submission's records. */
export const CLICK_CREDIT = {
  title: "“Sleigh_Bell_UI_Reverb_1”",
  artist: "SignatureSoundsOrg",
  sourceUrl: "https://freesound.org/people/SignatureSoundsOrg/sounds/883409/",
  licenseLabel: "CC0, public domain (no credit required)",
  licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  edits: "Shortened to the first half second with a fade-out, mixed to mono, and played quietly.",
} as const;
