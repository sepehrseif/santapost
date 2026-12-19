/** Five familiar places, with the smaller choices inside each place. */
export const CLUB_NAV = [
  { id: "tree", to: "/tree", label: "My Tree", art: "tree", paths: ["/tree"] },
  {
    id: "send",
    to: "/workshop",
    label: "Send a Gift",
    art: "obj-desk",
    paths: ["/workshop", "/send", "/surprises", "/exchange", "/clubs", "/recipients", "/invite"],
  },
  {
    id: "mailbox",
    to: "/mailbox",
    label: "Mailbox",
    art: "obj-mailbox",
    paths: ["/mailbox", "/friends"],
  },
  {
    id: "keepsakes",
    to: "/scrapbook",
    label: "My Keepsakes",
    art: "obj-scrapbook",
    paths: ["/scrapbook", "/stamps", "/collection"],
  },
  { id: "shop", to: "/shop", label: "Stamp Shop", art: "st-collector", paths: ["/shop"] },
] as const;
export type ClubSection = (typeof CLUB_NAV)[number]["id"];
export const MENU_COPY = {
  main: "Club rooms",
  inside: "Inside this section",
  send: "Send a Gift",
  sendLead:
    "Who would you like to surprise? Choose someone new, or exchange gifts with your friends.",
  worldwide: "Worldwide",
  worldwideLead:
    "Find a real person taking part, see what they like, and make a little surprise for them.",
  clubs: "With Friends",
  clubsLead:
    "Make a private club or join with a code. Draw names, then make a gift for your person.",
  unfinished: "Gifts to finish",
  post: "Post",
  chats: "Chats",
  quick: "Gift and chat shortcuts",
  quickGift: "Make a gift",
  quickPost: "Open mailbox",
  quickChat: "Open chats",
  chatHelp:
    "Start with a real gift. After it is opened, invite each other to chat. Both people must agree.",
  choosePerson: "Choose a person →",
  openClub: "Open or join a club →",
  giftBook: "Gift Book",
  stampBook: "Stamp Book",
  unread: (count: number) => `${count} unread`,
};

export function sectionTabs(section: ClubSection | undefined, signedIn: boolean) {
  if (section === "send")
    return [
      { to: "/workshop", label: MENU_COPY.send, roots: ["/workshop", "/send", "/recipients"] },
      {
        to: signedIn ? "/surprises" : "/exchange",
        label: MENU_COPY.worldwide,
        roots: ["/surprises", "/exchange"],
      },
      { to: "/clubs", label: MENU_COPY.clubs, roots: ["/clubs", "/invite"] },
    ] as const;
  if (section === "mailbox")
    return [
      { to: "/mailbox", label: MENU_COPY.post, roots: ["/mailbox"] },
      { to: "/friends", label: MENU_COPY.chats, roots: ["/friends"] },
    ] as const;
  if (section === "keepsakes")
    return [
      { to: "/scrapbook", label: MENU_COPY.giftBook, roots: ["/scrapbook"] },
      {
        to: signedIn ? "/collection" : "/stamps",
        label: MENU_COPY.stampBook,
        roots: ["/collection", "/stamps"],
      },
    ] as const;
  return [];
}
