/** Stores account and club messages, including friendly error explanations. */
/**
 * Copy for accounts, real clubs and invitations. Seasonal wording lives here so the
 * club can be re-skinned for other celebrations.
 */
export const AUTH_COPY = {
  publicName: "A mystery Santa",
  signIn: { title: "Welcome back, little Santa.", lead: "Your Christmas tree has been waiting for you.", submit: "Sign in" },
  signUp: { title: "A little spot under the tree is yours.", lead: "One short letter to the North Pole and you are in.", submit: "Create my account" },
  forgot: { title: "Lost your key?", lead: "Tell us your email and the Post Bird will bring a reset letter.", submit: "Send my reset letter" },
  checkEmail: { title: "Check your post!", lead: "We sent a letter to your inbox. Open it and press the button inside to finish." },
  reset: { title: "Choose a new password", lead: "Something only you and the elves know." },
};

export const DEFAULT_INVITE = `Dear [Name],

Christmas wouldn't be quite the same without you.

I've saved you a little spot under our tree.
Would you like to join our Secret Santa?

A little mystery, a little magic, and a present
with your name on it.

With love,
[Organizer]`;

export const LANGUAGES = [
  { id: "en", label: "English" },
  { id: "sv", label: "Svenska" },
  { id: "de", label: "Deutsch" },
  { id: "fr", label: "Français" },
  { id: "es", label: "Español" },
  { id: "fa", label: "فارسی" },
];

export const SENDER_LABELS: Record<string, string> = {
  secret: "Senders stay a mystery forever",
  reveal_after: "Senders are revealed after the exchange",
  open: "Everyone signs their gift",
};
export const GIFT_LABELS: Record<string, string> = { digital: "Digital gifts, made in the workshop", physical: "Physical gifts, swapped in person" };
export const STATUS_LABELS: Record<string, string> = { open: "Door open", closed: "Registration closed", matched: "Matched", completed: "Finished" };

/** What a visitor sees when an invitation link cannot be opened. */
export const INVITE_TROUBLE: Record<string, { title: string; body: string }> = {
  invalid: { title: "Oh dear! This letter seems to have taken a wrong turn.", body: "The link may be incomplete. Ask your friend to send it again." },
  expired: { title: "This invitation has gone back to the North Pole.", body: "It waited as long as it could. Ask your friend for a fresh one." },
  revoked: { title: "This letter was called back by its sender.", body: "If that seems like a mix-up, ask your friend for a new one." },
  error: { title: "The Post Bird dropped this letter in the snow.", body: "Please try again in a moment." },
};

/** Friendly words for every reason a club action can be refused. */
export const ACTION_TROUBLE: Record<string, string> = {
  code: "No house answers to that code. Check the letters and try again.",
  closed: "This house has closed its door to new members.",
  deadline: "The joining deadline for this club has passed.",
  full: "This house is full to the rafters.",
  removed: "The organizer has taken you off this club’s list.",
  locked: "Names have been drawn, so this can no longer change.",
  organizer: "Only the organizer can do that.",
  "organizer-stays": "The organizer cannot leave their own club.",
  duplicate: "A letter is already on its way to that address.",
  member: "That person is already in the club.",
  self: "That is your own address. You are already in!",
  "too-many": "That is a lot of letters still waiting for an answer. Revoke a few first.",
  email: "This letter was addressed to a different email.",
  unverified: "Please confirm your email first, then come back to this letter.",
  expired: INVITE_TROUBLE["expired"]?.title ?? "",
  revoked: INVITE_TROUBLE["revoked"]?.title ?? "",
  declined: "This invitation was already declined. Ask your friend for a new one.",
  accepted: "This invitation has already been used.",
  invalid: INVITE_TROUBLE["invalid"]?.title ?? "",
  username: "That username is taken. Try another.",
  error: "The elves dropped something. Please try again.",
};
export const trouble = (code: string) => ACTION_TROUBLE[code] ?? ACTION_TROUBLE["error"] ?? "";

export const NOTICE_KINDS: Record<string, { label: string; stamp: string }> = {
  gift_received: { label: "A real present", stamp: "st-first-gift" },
  gift_opened: { label: "Gift unwrapped", stamp: "st-helper" },
  gift_reaction: { label: "A little reaction", stamp: "st-helper" },
  gift_thanks: { label: "Thank-you post", stamp: "st-helper" },
  invitation_received: { label: "Invitation", stamp: "st-mystery" },
  invitation_accepted: { label: "Invitation accepted", stamp: "st-smiles" },
  member_joined: { label: "New member", stamp: "st-helper" },
  club_updated: { label: "Club news", stamp: "st-collector" },
  welcome: { label: "Welcome", stamp: "st-first-gift" },
};

/** Wording of the notifications the server writes. */
export const NOTICES = {
  invited: (from: string, club: string) => ({ title: `${from} saved you a spot under the Christmas tree`, message: `A personal letter is waiting, inviting you to ${club}.` }),
  accepted: (who: string, club: string) => ({ title: `${who} said yes!`, message: `Your invitation to ${club} was accepted.` }),
  joined: (who: string, club: string) => ({ title: `${who} knocked on the door`, message: `${who} joined ${club}.` }),
  updated: (club: string) => ({ title: `News from ${club}`, message: "The organizer changed the club details. Have a look." }),
  welcome: (club: string) => ({ title: "You’re officially on the nice list", message: `Welcome to ${club}. Names are drawn once everyone has arrived.` }),
};

export const COLLECTION_COPY = {
  loading: "The elves are opening your account collection…",
  saving: "Saving your collection…",
  saved: "Collection saved to your account",
  error: "Your latest changes are kept on this device. The Post Bird could not save them to your account yet.",
  setup: "Your account collection is waiting for its database setup. Your guest collection is safe on this device.",
  conflict: "Your collection changed on another device. We kept both copies; choose which one to continue with.",
  recovery: "This device has collection changes that did not finish saving.",
  restore: "Use this device’s changes",
  reload: "Load the account version",
  retry: "Try again",
  accountOnly: "Your collection is saved to your account. The guest demo stays on this device.",
};
