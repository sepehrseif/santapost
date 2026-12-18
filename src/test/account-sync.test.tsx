import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, afterEach, expect, it, vi } from "vitest";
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
import { actions, getState, initialState, useGame } from "@/game/store";
function Inside() {
  const g = useGame();
  return (
    <>
      <p>{g.player?.name}</p>
      <button onClick={() => actions.hingeAlbumStamp("robin")}>Edit</button>
    </>
  );
}
beforeEach(() => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
    clear: () => data.clear(),
  };
  Object.defineProperty(window, "localStorage", { value: storage, configurable: true });
  vi.stubGlobal("localStorage", storage);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  localStorage.clear();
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
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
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

it("automatically adds and saves Santa's welcome without a claim button, then keeps it on return", async () => {
  api.load.mockResolvedValue({ ok: true, state: null, version: 0, remoteGifts: [] });
  api.save.mockResolvedValue({ ok: true, version: 1 });
  const view = () => (
    <QueryClientProvider client={new QueryClient()}>
      <AccountCollections>
        <Inside />
      </AccountCollections>
    </QueryClientProvider>
  );
  const first = render(view());
  await screen.findByText("Ada");
  expect(getState().gifts.filter((g) => g.source === "welcome")).toHaveLength(1);
  vi.useFakeTimers();
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  await act(async () => {
    await vi.advanceTimersByTimeAsync(850);
  });
  expect(api.save).toHaveBeenCalledTimes(1);
  const saved = api.save.mock.calls[0]![0].data.state;
  expect(saved.welcomeClaimed).toBe(true);
  expect(saved.gifts[0].fromName).toBe("Santa");
  first.unmount();
  vi.useRealTimers();
  api.load.mockResolvedValue({ ok: true, state: saved, version: 1, remoteGifts: [] });
  render(view());
  await screen.findByText("Ada");
  expect(getState().gifts.filter((g) => g.source === "welcome")).toHaveLength(1);
  expect(api.save).toHaveBeenCalledTimes(1);
});

it("waits for the user's choice before adding a welcome when an account recovery is waiting", async () => {
  const recovered = {
    ...structuredClone(initialState),
    player: { name: "Recovered", avatar: "av-fox", answers: {} },
  };
  localStorage.setItem("santas-surprise-club.v1.account.account-a", JSON.stringify(recovered));
  api.load.mockResolvedValue({ ok: true, state: null, version: 0, remoteGifts: [] });
  api.save.mockResolvedValue({ ok: true, version: 1 });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AccountCollections>
        <Inside />
      </AccountCollections>
    </QueryClientProvider>,
  );
  await screen.findByText("Ada");
  expect(getState().gifts).toHaveLength(0);
  expect(api.save).not.toHaveBeenCalled();
  const { COLLECTION_COPY } = await import("@/content/club");
  fireEvent.click(screen.getByRole("button", { name: COLLECTION_COPY.restore }));
  expect(screen.getByText("Recovered")).toBeVisible();
  expect(getState().gifts.filter((g) => g.source === "welcome")).toHaveLength(1);
});
