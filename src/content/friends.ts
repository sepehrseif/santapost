/** Gift-linked friendships: no unsolicited messages or automatic identity reveal. */
export const FRIENDS_COPY = {
  title: "Christmas friends",
  lead: "A gift can be the beginning of a friendship. After a present is opened, one of you can invite the other to chat. Both must agree before messages can be sent.",
  invite: "Invite to chat",
  consent:
    "Inviting reveals your chosen nickname and portrait to the other person. Your email and private answers stay hidden.",
  request: "Send chat invitation",
  requested: "Chat invitation saved. Open Christmas friends to see its status.",
  pending: "Invitation waiting",
  incoming: "Would like to chat",
  accept: "Accept and become friends",
  waiting: "Waiting for them to accept",
  open: "Open Christmas friends",
  select: "Choose a friend to see your conversation.",
  fromGift: "Brought together by a Christmas gift",
  noFriends:
    "No gift friendships yet. Open a received gift, or revisit one you sent after it has been opened, to invite that person to chat.",
  send: "Send message",
  message: "Your message",
  privacy: "Messages go to this friend. They are separate from your private gift-taste answers.",
  read: "Mark conversation as read",
  unread: "unread",
  you: "You",
  them: "Friend",
  block: "Block this person",
  blocked: "This conversation is blocked. No messages can be sent.",
  report: "Report conversation",
  reportLabel: "What should we know?",
  reported: "Report saved for review. You can also block this person.",
  loading: "Finding your Christmas friends…",
  retry: "Try again",
  error: "The conversation could not be updated. Please try again.",
  anonymous:
    "This giver chose to stay anonymous. They must invite you first if they want to reveal their identity and chat.",
  forbidden: "Chat is available only after a real gift is opened and both people accept.",
  limit: "Please pause a moment before sending another message.",
  empty: "Your conversation starts here.",
  history: "Earlier messages",
  cancel: "Cancel",
  confirmBlock: "Confirm block",
  blockNote: "This stops messages in both directions. Your gifts are kept.",
  signIn: "Sign in to see your gift friendships",
  newChat: "New chat activity",
  notice: "Open Christmas friends to view this conversation.",
};
export const friendProblem = (code: string) =>
  code === "anonymous"
    ? FRIENDS_COPY.anonymous
    : code === "blocked"
      ? FRIENDS_COPY.blocked
      : code === "forbidden"
        ? FRIENDS_COPY.forbidden
        : code === "limit"
          ? FRIENDS_COPY.limit
          : FRIENDS_COPY.error;
