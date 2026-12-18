import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { DEFAULT_WRAP } from "@/content/wrapping";
const api = vi.hoisted(() => ({ read: vi.fn().mockResolvedValue({ ok: true }) }));
vi.mock("@/lib/session", () => ({ useSession: () => ({ ready: true, user: { id: "reader" } }) }));
vi.mock("@/components/Art", () => ({ Art: () => null }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
vi.mock("@/services/account", () => ({
  notificationsQuery: () => ({
    queryKey: ["notifications", "reader"],
    queryFn: async () => [
      {
        id: "invite",
        type: "invitation_received",
        title: "A private club invitation",
        message: "Join your friends",
        related_entity_id: "club",
        read_at: null,
        created_at: "2026-12-18T12:00:00Z",
      },
      {
        id: "news",
        type: "gift_thanks",
        title: "A thank you",
        message: "Warm wishes",
        related_entity_id: "gift",
        read_at: null,
        created_at: "2026-12-18T12:00:00Z",
      },
    ],
  }),
}));
vi.mock("@/lib/notifications.functions", () => ({ readAccountNotice: api.read }));
vi.mock("@/game/store", () => ({
  useGame: () => ({
    gifts: [
      {
        id: "santa-welcome-reader",
        source: "welcome",
        simulated: false,
        direction: "in",
        openedAt: null,
        fromName: "Santa",
        title: "A little Christmas wish",
        createdAt: "2026-12-18T12:00:00Z",
        ornament: "orn-bauble",
        reactions: [],
        thankYou: null,
        parcel: DEFAULT_WRAP,
      },
      {
        id: "gift",
        source: "club",
        simulated: false,
        direction: "in",
        openedAt: null,
        fromName: "A mystery Santa",
        title: "Secret title",
        createdAt: "2026-12-18T12:00:00Z",
        ornament: "orn-book",
        reactions: [],
        thankYou: null,
        parcel: DEFAULT_WRAP,
      },
    ],
  }),
}));
vi.mock("@/lib/friends.functions", () => ({
  friendActivity: vi.fn().mockResolvedValue({ ok: true, invitations: 0, unread: 0 }),
}));
vi.mock("@/lib/gifts.functions", () => ({
  myGiftReceipts: vi.fn().mockResolvedValue({ ok: true, receipts: [] }),
  retryGiftEmail: vi.fn(),
}));
import { AccountPost } from "@/components/club/AccountPost";
afterEach(() => {
  cleanup();
  api.read.mockClear();
});
it("keeps wrapped gifts separate from invitations/news without acknowledging them on view", async () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AccountPost />
    </QueryClientProvider>,
  );
  expect(await screen.findAllByText("A wrapped Christmas surprise")).toHaveLength(2);
  expect(screen.getByText("From: Santa")).toBeVisible();
  expect(screen.queryByText("A little Christmas wish")).not.toBeInTheDocument();
  expect(screen.queryByText("Secret title")).not.toBeInTheDocument();
  expect(screen.queryByText("A private club invitation")).not.toBeInTheDocument();
  expect(api.read).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Invitations" }));
  expect(await screen.findByRole("heading", { name: "A private club invitation" })).toBeVisible();
  expect(screen.queryByText("A wrapped Christmas surprise")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Read" }));
  expect(
    screen.queryByRole("heading", { name: "A private club invitation" }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Unread" }));
  fireEvent.click(screen.getByRole("button", { name: "Mark as read" }));
  expect(api.read).toHaveBeenCalledWith({ data: { noticeId: "invite" } });
  fireEvent.click(screen.getByRole("button", { name: "Updates" }));
  expect(
    within(screen.getByRole("list")).getByRole("heading", { name: "A thank you" }),
  ).toBeVisible();
});
