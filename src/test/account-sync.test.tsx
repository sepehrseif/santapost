import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
const api = vi.hoisted(() => ({ load: vi.fn(), save: vi.fn() }));
vi.mock("@/lib/session", () => ({
  useSession: () => ({ ready: true, user: { id: "account-a" } }),
}));
vi.mock("@/lib/collections.functions", () => ({
  loadCollection: api.load,
  saveCollection: api.save,
}));
vi.mock("@/lib/gifts.functions", () => ({ actOnAccountGift: vi.fn() }));
vi.mock("@/services/account", () => ({
  profileQuery: () => ({
    queryKey: ["profile", "account-a"],
    queryFn: async () => ({ display_name: "Ada", avatar_id: "av-fox" }),
  }),
}));
vi.mock("@/lib/market.functions", () => ({
  myWallet: vi.fn().mockResolvedValue({ ok: true, coins: 100, owned: [] }),
}));
import { AccountCollections } from "@/components/AccountCollections";
import { actions, initialState, useGame } from "@/game/store";
function Inside() {
  const g = useGame();
  return (
    <>
      <p>{g.player?.name}</p>
      <button onClick={() => actions.claimWelcome()}>Claim</button>
    </>
  );
}
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
it("stops automatic retries on a cross-device version conflict", async () => {
  api.load.mockResolvedValue({
    ok: true,
    state: { ...initialState, player: { name: "Ada", avatar: "av-fox", answers: {} } },
    version: 5,
    remoteGifts: [],
  });
  api.save.mockResolvedValue({ ok: false, code: "conflict" });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AccountCollections>
        <Inside />
      </AccountCollections>
    </QueryClientProvider>,
  );
  await screen.findByText("Ada");
  vi.useFakeTimers();
  fireEvent.click(screen.getByRole("button", { name: "Claim" }));
  await act(async () => {
    await vi.advanceTimersByTimeAsync(850);
  });
  expect(api.save).toHaveBeenCalledTimes(1);
  expect(api.save.mock.calls[0]![0].data.version).toBe(5);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(60_000);
  });
  expect(api.save).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("status")).toHaveTextContent("changed on another device");
});
