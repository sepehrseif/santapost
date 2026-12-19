/** Gift-linked friendships: no unsolicited messages or automatic identity reveal. */
export const FRIENDS_COPY = {
  invitationTitle: "Keep the Christmas conversation going",
  invitationLead:
    "Enjoyed this gift? Invite this person to chat. Messages open after you both agree.",
  title: "Christmas friends",
  lead: "A gift can be the beginning of a friendship. After a present is opened, one of you can invite the other to chat. Both must agree before messages can be sent.",
  invite: "Invite to chat",
  consent:
    "They will see your Christmas name and picture when you invite them. Your email and private answers stay hidden.",
  request: "Ask them to chat",
  requested: "Your hello is on its way. Visit Christmas friends to see if they say yes.",
  pending: "A hello is waiting",
  incoming: "Would like to chat",
  accept: "Yes, let’s be friends",
  waiting: "Waiting for them to say yes",
  open: "Open Christmas friends",
  select: "Pick a friend to read your messages.",
  fromGift: "Brought together by a Christmas gift",
  noFriends:
    "No Christmas friends here yet. After a gift is opened, either person can ask the other to chat.",
  send: "Send message",
  message: "Your message",
  privacy: "Your friend can read these messages. The answers you gave the elves stay private.",
  read: "Mark these messages as read",
  unread: "unread",
  you: "You",
  them: "Friend",
  block: "Block this person",
  blocked: "This chat is blocked. Neither of you can send messages.",
  report: "Report this chat",
  reportLabel: "What should we know?",
  reported: "Thank you for telling us. Your report is saved. You can block this person too.",
  loading: "Finding your Christmas friends…",
  retry: "Try again",
  error: "The Post Bird got a little lost. Please try again.",
  anonymous:
    "This Santa wants to stay a secret. They can ask you to chat if they decide to share their name.",
  forbidden: "First open a real gift. Then you can chat if you both say yes.",
  limit: "Please pause a moment before sending another message.",
  empty: "Your first hello starts here.",
  history: "Earlier messages",
  cancel: "Cancel",
  confirmBlock: "Confirm block",
  blockNote: "This stops messages in both directions. Your gifts are kept.",
  signIn: "Sign in to see your Christmas friends",
  newChat: "New chat activity",
  notice: "Open Christmas friends to read your messages.",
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
