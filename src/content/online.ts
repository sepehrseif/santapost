/** Copy for the real, account-backed exchange; never describes samples as real people. */
export const ONLINE_COPY = {
  clubMatch: "Draw the names",
  matching: "Santa is drawing the names…",
  matchReady: "Names are drawn! Only you can see who your gift is for.",
  matchConfirm:
    "Close registration and draw names for all current members? Names cannot be redrawn in this round.",
  prepare: "Make their gift",
  yourRecipient: "Who is my gift for?",
  desk: "Your real gift desk",
  deskLead: "This gift goes to a real person. You get to check it before sending.",
  loading: "The Post Bird is finding your letters…",
  error: "The Post Bird could not finish that. Please try again.",
  setup: "The post office is not ready yet. Your gift has not been sent.",
  verified: "Please open your sign-up email and confirm your address before joining or sending.",
  unavailable: "This person is not ready for a gift now. Please choose someone else.",
  expired: "This gift spot ran out of time. Please choose someone again.",
  limit: "The elves are resting your postbag. You can send up to ten presents a day.",
  empty:
    "You have joined Worldwide! Nobody else is ready for a gift just now. Pop back later, invite a friend, or try a practice gift. Nothing has been sent yet.",
  mysteryBanner:
    "Pick someone, make a letter and tree ornament, then check and send. They only see the likes you choose to share. Your private answers stay with the elves.",
  titleCount: (n: number) =>
    n === 3 ? "Find someone to surprise" : `${n} ${n === 1 ? "person" : "people"} to surprise`,
  mysteryWish: "a thoughtful surprise",
  mysteryAvoid: "personal information",
  nickname: "Your Christmas name",
  join: "Join Worldwide",
  leave: "Take a little break",
  availability: "Send a worldwide surprise",
  consent:
    "Count me in! Other Santas can see my Christmas name, picture and the likes I choose to share. My private answers stay with the elves.",
  waiting:
    "You are on Santa’s list! Someone needs to choose you and send a gift before one appears on your tree. It may take a little while.",
  reserve: "Saving your choice…",
  candidates: "Show me other people",
  tastes: "Things I like",
  portrait: "Dress up my picture",
  messageHint: "Up to 300 characters. The club’s rules decide whether your name stays a secret.",
  messageRequired: "Write a little message before wrapping your present.",
  sending: "The Post Bird is collecting your present…",
  send: "Send this real present",
  approval: "I have read my gift and I am happy to send it to this person.",
  sent: "Your gift is on their tree, ready to unwrap!",
  wrapped: "Wrapped and sealed. Read your card once more before sending.",
  inbox: "Open my tree",
  newGift: "A real present is waiting under your tree",
  notification: "Open your tree to unwrap it. No email has been sent.",
  retry: "Try again",
  back: "Back to my passport",
  sample: "Try a practice gift",
  region: "Somewhere in the Christmas post",
  secret: "A mystery Santa",
  reactionsFailed: "That could not be saved yet. Your gift is safe; please try again.",
  ai: "Get three gift ideas with AI",
  aiTitle: "Santa’s AI gift helper",
  aiStart: "Choose someone for AI ideas",
  aiStartNote:
    "First choose who the gift is for. Then AI can suggest three personal letters with matching ornaments. You can edit everything before sending.",
  aiShortcut: "Help me choose with AI",
  aiLimit:
    "You have used today’s ten AI requests. Your saved ideas are still available; try again tomorrow.",
  aiAssignment: "Choose a recipient first, or return to Send a Gift to continue a current gift.",
  aiBusy: "The elves are writing…",
  aiUnavailable: "The writing desk is not available right now. You can still write your own card.",
  aiNote: "Pick an idea and make it your own. Nothing is sent until you check it and say yes.",
};
export const giftIdeaProblem = (code: string) =>
  code === "limit"
    ? ONLINE_COPY.aiLimit
    : code === "verified"
      ? ONLINE_COPY.verified
      : code === "unavailable" || code === "expired"
        ? ONLINE_COPY.aiAssignment
        : code === "setup"
          ? ONLINE_COPY.setup
          : ONLINE_COPY.aiUnavailable;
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
