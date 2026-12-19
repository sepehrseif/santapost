/** Keep every old route reachable while showing only five top-level choices. */
import { Link } from "@tanstack/react-router";
import { Art } from "@/components/Art";
import { CLUB_NAV, MENU_COPY as C, sectionTabs } from "@/content/navigation";

const inSection = (path: string, roots: readonly string[]) =>
  roots.some((root) => path === root || path.startsWith(`${root}/`));

export function ClubNavigation({
  pathname,
  signedIn,
  postUnread = 0,
  chatUnread = 0,
}: {
  pathname: string;
  signedIn: boolean;
  postUnread?: number;
  chatUnread?: number;
}) {
  const section = CLUB_NAV.find((item) => inSection(pathname, item.paths));
  const tabs = sectionTabs(section?.id, signedIn);
  const totalUnread = postUnread + chatUnread;
  return (
    <>
      <nav aria-label={C.main} className="border-ink/20 border-y border-dashed">
        <ul className="grid grid-cols-5 items-end gap-1 py-3 sm:gap-4">
          {CLUB_NAV.map((item) => {
            const current = item.id === section?.id;
            return (
              <li key={item.id} className="min-w-0">
                <Link
                  to={item.to}
                  activeOptions={{ exact: true }}
                  aria-current={current ? "true" : undefined}
                  className={`group flex min-h-20 flex-col items-center justify-end gap-2 rounded-sm px-0.5 py-1 text-center ${current ? "text-primary font-bold" : ""}`}
                >
                  <span className="relative flex h-10 items-end transition-transform group-hover:-translate-y-1 group-hover:rotate-3 sm:h-12">
                    <Art
                      name={item.id === "mailbox" && totalUnread ? "obj-mailbox-full" : item.art}
                      className="max-h-10 w-auto max-w-10 object-contain sm:max-h-12 sm:max-w-12"
                    />
                    {item.id === "mailbox" && totalUnread > 0 ? (
                      <span
                        aria-label={C.unread(totalUnread)}
                        className="bg-primary text-primary-foreground font-type absolute -top-1 -right-2 rounded-full px-1.5 text-xs"
                      >
                        {totalUnread}
                      </span>
                    ) : null}
                  </span>
                  <span className="text-xs leading-tight sm:text-sm">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <nav aria-label={C.quick} className="border-ink/20 border-b border-dashed py-3">
        <ul className="grid grid-cols-3 gap-2 sm:gap-3">
          {[
            { to: "/workshop", label: C.quickGift, art: "gifts", count: 0 },
            { to: "/mailbox", label: C.quickPost, art: "orn-envelope", count: postUnread },
            { to: "/friends", label: C.quickChat, art: "obj-mouse-letter", count: chatUnread },
          ].map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className={`btn ${item.to === "/workshop" ? "btn-red" : "btn-paper"} flex h-full items-center justify-center gap-2 px-2 py-3 text-center text-sm`}
              >
                <Art name={item.art} className="hidden h-8 w-8 object-contain sm:block" />
                <span>{item.label}</span>
                {item.count > 0 ? (
                  <span
                    className="bg-primary text-primary-foreground rounded-full px-1.5 text-xs"
                    aria-label={C.unread(item.count)}
                  >
                    {item.count}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-center text-xs text-muted-foreground">{C.chatHelp}</p>
      </nav>
      {tabs.length ? (
        <nav aria-label={C.inside} className="border-ink/15 border-b border-dashed py-3">
          <ul className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {tabs.map((tab) => {
              const current = inSection(pathname, tab.roots);
              const unread =
                tab.to === "/mailbox" ? postUnread : tab.to === "/friends" ? chatUnread : 0;
              return (
                <li key={tab.to}>
                  <Link
                    to={tab.to}
                    activeOptions={{ exact: true }}
                    aria-current={current ? "page" : undefined}
                    className={`chip inline-flex items-center gap-2 px-3 py-2 text-sm ${current ? "border-primary text-primary font-bold" : ""}`}
                  >
                    {tab.label}
                    {unread > 0 ? (
                      <span
                        className="bg-primary text-primary-foreground rounded-full px-1.5 text-xs"
                        aria-label={C.unread(unread)}
                      >
                        {unread}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </>
  );
}
