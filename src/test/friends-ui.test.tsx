import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
const api = vi.hoisted(() => ({ list: vi.fn(), history: vi.fn(), act: vi.fn() }));
vi.mock("@/lib/session", () => ({ useSession: () => ({ user: { id: "reader" }, ready: true }) }));
vi.mock("@/components/Shell", () => ({
  Shell: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/components/Account", () => ({ SignInNeeded: () => null }));
vi.mock("@/components/avatar/PlayerPortrait", () => ({ PlayerPortrait: () => null }));
vi.mock("@/lib/friends.functions", () => ({
  myGiftFriends: api.list,
  friendHistory: api.history,
  actOnFriendship: api.act,
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
}));
import { Route } from "@/routes/friends";
const Page = Route.options.component!;
const thread = {
  id: "18000000-0001-4000-8000-000000000001",
  nickname: "Winter reader",
  look: null,
  blocked: false,
  status: "pending",
  canAccept: true,
  unread: 0,
};
function show(value: typeof thread) {
  api.list.mockResolvedValue({ ok: true, threads: [value] });
  api.history.mockResolvedValue({ ok: true, messages: [] });
  api.act.mockResolvedValue({ ok: true, threadId: value.id });
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Page />
    </QueryClientProvider>,
  );
}
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
it("waits for mutual acceptance before offering a message composer", async () => {
  show(thread);
  fireEvent.click(await screen.findByRole("button", { name: /Winter reader/ }));
  expect(screen.queryByLabelText("Your message")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Accept and become friends" }));
  expect(api.act).toHaveBeenCalledWith({ data: { action: "accept", threadId: thread.id } });
  expect(api.history).not.toHaveBeenCalled();
});
it("keeps messages on a failed send and uses the same id when retrying", async () => {
  show({ ...thread, status: "accepted", canAccept: false });
  api.act.mockResolvedValue({ ok: false, code: "error" });
  fireEvent.click(await screen.findByRole("button", { name: /Winter reader/ }));
  fireEvent.change(screen.getByLabelText("Your message"), {
    target: { value: "A warm Christmas hello" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
  await screen.findByText("The conversation could not be updated. Please try again.");
  expect(screen.getByLabelText("Your message")).toHaveValue("A warm Christmas hello");
  const first = api.act.mock.calls[0]![0].data.messageId;
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(api.act.mock.calls[1]![0].data.messageId).toBe(first);
  await screen.findByText("The conversation could not be updated. Please try again.");
  fireEvent.change(screen.getByLabelText("Your message"), {
    target: { value: "A different Christmas hello" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
  expect(api.act.mock.calls[2]![0].data.messageId).not.toBe(first);
});
it("does not load or compose messages for a blocked conversation", async () => {
  show({ ...thread, blocked: true, status: "accepted", canAccept: false });
  fireEvent.click(await screen.findByRole("button", { name: /Winter reader/ }));
  expect(screen.getAllByRole("status").some((el) => el.textContent?.includes("blocked"))).toBe(
    true,
  );
  expect(screen.queryByLabelText("Your message")).not.toBeInTheDocument();
  expect(api.history).not.toHaveBeenCalled();
});
