import { beforeEach, expect, it, vi } from "vitest";
import { readCollection } from "@/lib/collection-rules";
beforeEach(() => {
  const data = new Map<string, string>();
  const storage = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => data.set(key, value), removeItem: (key: string) => data.delete(key), clear: () => data.clear() };
  Object.defineProperty(window, "localStorage", { value: storage, configurable: true });
  vi.stubGlobal("localStorage", storage);
  vi.resetModules();
});
it("keeps guest progress separate from two signed-in accounts", async () => {
  const { actions, getState, connectAccount, disconnectAccount, initialState, onAccountChange } = await import("@/game/store");
  actions.savePlayer({ name: "Guest", avatar: "av-fox", answers: {} });
  const guest = structuredClone(getState());
  const changes = vi.fn(); const unsubscribe = onAccountChange(changes);
  connectAccount("a", { ...structuredClone(initialState), player: { name: "Ada", avatar: "av-cat", answers: {} } });
  actions.claimWelcome();
  const ada = structuredClone(getState());
  expect(changes).toHaveBeenCalled(); expect(ada.gifts).toHaveLength(1);
  connectAccount("b", structuredClone(initialState));
  expect(getState().gifts).toHaveLength(0);
  connectAccount("a", ada);
  expect(getState().gifts).toHaveLength(1);
  disconnectAccount(); expect(getState()).toEqual(guest); unsubscribe();
});
it("validates complete snapshots and rejects invalid ornament positions", async () => {
  const { initialState } = await import("@/game/store");
  expect(readCollection(initialState)).not.toBeNull();
  expect(readCollection({ ...initialState, counter: -1 })).toBeNull();
});
