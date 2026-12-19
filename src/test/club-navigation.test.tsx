import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  useLocation,
} from "@tanstack/react-router";
import { afterEach, expect, it, vi } from "vitest";
vi.mock("@/components/Art", () => ({ Art: () => null }));
import { ClubNavigation } from "@/components/ClubNavigation";

afterEach(cleanup);
async function open(path: string, signedIn = true) {
  const root = createRootRoute({
    component: function NavigationTestPage() {
      return (
        <ClubNavigation
          pathname={useLocation({ select: (l) => l.pathname })}
          signedIn={signedIn}
          postUnread={3}
          chatUnread={2}
        />
      );
    },
  });
  const child = createRoute({ getParentRoute: () => root, path: "$", component: () => null });
  const router = createRouter({
    routeTree: root.addChildren([child]),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();
  render(<RouterProvider router={router} />);
  return router;
}
it("keeps exactly five main choices and combines post/chat badges without losing their separate counts", async () => {
  await open("/friends");
  const main = within(screen.getByRole("navigation", { name: "Club rooms" }));
  expect(main.getAllByRole("link")).toHaveLength(5);
  expect(main.getByRole("link", { name: "Send a Gift" })).toHaveAttribute("href", "/workshop");
  expect(main.getByRole("link", { name: "My Keepsakes" })).toHaveAttribute("href", "/scrapbook");
  expect(main.getByRole("link", { name: /Mailbox/ })).toHaveClass("text-primary");
  expect(main.getByLabelText("5 unread")).toBeVisible();
  const inside = within(screen.getByRole("navigation", { name: "Inside this section" }));
  expect(inside.getByRole("link", { name: /Chats/ })).toHaveAttribute("aria-current", "page");
  expect(inside.getByLabelText("2 unread")).toBeVisible();
  expect(inside.getByLabelText("3 unread")).toBeVisible();
});
it("navigates between Post and Chats through the real router", async () => {
  const router = await open("/mailbox");
  const inside = within(screen.getByRole("navigation", { name: "Inside this section" }));
  await act(async () => {
    fireEvent.click(inside.getByRole("link", { name: /Chats/ }));
  });
  expect(router.state.location.pathname).toBe("/friends");
  expect(inside.getByRole("link", { name: /Chats/ })).toHaveAttribute("aria-current", "page");
});
it("keeps nested clubs, invitations, worldwide and composing under Send a Gift", async () => {
  for (const [path, tab] of [
    ["/clubs/cabin", "With Friends"],
    ["/invite/open", "With Friends"],
    ["/surprises", "Worldwide"],
    ["/send", "Send a Gift"],
  ] as const) {
    await open(path!);
    expect(
      within(screen.getByRole("navigation", { name: "Club rooms" })).getByRole("link", {
        name: "Send a Gift",
      }),
    ).toHaveClass("text-primary");
    expect(
      within(screen.getByRole("navigation", { name: "Inside this section" })).getByRole("link", {
        name: tab,
      }),
    ).toHaveAttribute("aria-current", "page");
    cleanup();
  }
});
it("keeps account and guest stamp books reachable under My Keepsakes", async () => {
  await open("/collection");
  expect(screen.getByRole("link", { name: "Stamp Book" })).toHaveAttribute("href", "/collection");
  expect(
    within(screen.getByRole("navigation", { name: "Club rooms" })).getByRole("link", {
      name: "My Keepsakes",
    }),
  ).toHaveClass("text-primary");
  cleanup();
  await open("/stamps", false);
  expect(screen.getByRole("link", { name: "Stamp Book" })).toHaveAttribute("href", "/stamps");
  cleanup();
  await open("/exchange", false);
  expect(screen.getByRole("link", { name: "Worldwide" })).toHaveAttribute("href", "/exchange");
});

it("offers direct gifts, post and chats from outside the mailbox section", async () => {
  const router = await open("/tree");
  const quick = within(screen.getByRole("navigation", { name: "Gift and chat shortcuts" }));
  expect(quick.getByRole("link", { name: "Make a gift" })).toHaveAttribute("href", "/workshop");
  expect(quick.getByRole("link", { name: /Open mailbox/ })).toHaveAttribute("href", "/mailbox");
  expect(quick.getByLabelText("2 unread")).toBeVisible();
  await act(async () => fireEvent.click(quick.getByRole("link", { name: /Open chats/ })));
  expect(router.state.location.pathname).toBe("/friends");
});
