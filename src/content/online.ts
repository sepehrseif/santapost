/** Copy for the real, account-backed exchange; never describes samples as real people. */
export const ONLINE_COPY = {
  clubMatch: "Draw the names",
  matching: "Santa is drawing the names…",
  matchReady: "Names drawn. Only your own recipient is shown to you.",
  matchConfirm:
    "Close registration and draw names for all current members? Names cannot be redrawn in this round.",
  prepare: "Make their gift",
  yourRecipient: "Your secret recipient",
  desk: "Your real gift desk",
  deskLead: "These presents travel between real accounts. Practice gifts remain separate.",
  loading: "The Post Bird is finding your letters…",
  error: "The Post Bird could not finish that. Please try again.",
  setup: "The online post office is waiting for its database setup. Nothing has been sent.",
  verified: "Please verify your email before sending or joining the exchange.",
  unavailable: "That recipient is no longer available. Please choose another recipient.",
  expired: "This recipient reservation has expired. Please choose another recipient.",
  limit: "The elves are resting your postbag. You can send up to ten presents a day.",
  empty:
    "You are registered for Worldwide. There is nobody else available to receive a gift right now. Come back later, invite a friend to join, or try a clearly labelled practice gift. No gift has been sent.",
  mysteryBanner:
    "Choose a real person, create a letter and tree ornament, then review and send. Only approved interests are shared; private answers stay private.",
  titleCount: (n: number) =>
    n === 3 ? "Find someone to surprise" : `${n} ${n === 1 ? "person" : "people"} to surprise`,
  mysteryWish: "a thoughtful surprise",
  mysteryAvoid: "personal information",
  nickname: "Your public mystery nickname",
  join: "Join Worldwide",
  leave: "Pause my participation",
  availability: "Send a worldwide surprise",
  consent:
    "I want to take part. My nickname, chosen portrait and approved interests may be shown to other signed-in Santas. My private answers stay hidden.",
  waiting:
    "You are on the list. Receiving depends on another player choosing and sending you a gift; it is not immediate or guaranteed.",
  reserve: "Reserving your recipient…",
  candidates: "Show different recipients",
  tastes: "Add my gift tastes",
  portrait: "Dress my portrait",
  messageHint:
    "Up to 300 characters. Your sender identity follows this exchange’s privacy settings.",
  messageRequired: "Write a little message before wrapping your present.",
  sending: "The Post Bird is collecting your present…",
  send: "Send this real present",
  approval: "I have read this card and approve sending it to this recipient.",
  sent: "Your present was delivered to their account. It is waiting for them to unwrap it.",
  wrapped: "Wrapped and sealed. Read your card once more before sending.",
  inbox: "Open my tree",
  newGift: "A real present is waiting under your tree",
  notification: "Open your tree to unwrap it. No email has been sent.",
  retry: "Try again",
  back: "Back to my passport",
  sample: "Practice with sample recipients",
  region: "Somewhere in the Christmas post",
  secret: "A mystery Santa",
  reactionsFailed: "That could not be saved yet. Your gift is safe; please try again.",
  ai: "Get three gift ideas",
  aiBusy: "The elves are writing…",
  aiUnavailable: "The writing desk is not available right now. You can still write your own card.",
  aiNote: "These are suggestions. Nothing is sent until you choose, review and approve it.",
};
export const onlineProblem = (code: string) =>
  code === "setup"
    ? ONLINE_COPY.setup
    : code === "verified"
      ? ONLINE_COPY.verified
      : code === "unavailable"
        ? ONLINE_COPY.unavailable
        : code === "expired"
          ? ONLINE_COPY.expired
          : code === "limit"
            ? ONLINE_COPY.limit
            : ONLINE_COPY.error;
