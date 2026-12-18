import { beforeEach, expect, it, vi } from "vitest";
import { readCollection } from "@/lib/collection-rules";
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
  vi.resetModules();
});
it("keeps guest progress separate from two signed-in accounts", async () => {
  const { actions, getState, connectAccount, disconnectAccount, initialState, onAccountChange } =
    await import("@/game/store");
  actions.savePlayer({ name: "Guest", avatar: "av-fox", answers: {} });
  const guest = structuredClone(getState());
  const changes = vi.fn();
  const unsubscribe = onAccountChange(changes);
  connectAccount("a", {
    ...structuredClone(initialState),
    player: { name: "Ada", avatar: "av-cat", answers: {} },
  });
  actions.claimWelcome();
  const ada = structuredClone(getState());
  expect(changes).toHaveBeenCalled();
  expect(ada.gifts).toHaveLength(1);
  connectAccount("b", structuredClone(initialState));
  expect(getState().gifts).toHaveLength(0);
  connectAccount("a", ada);
  expect(getState().gifts).toHaveLength(1);
  disconnectAccount();
  expect(getState()).toEqual(guest);
  unsubscribe();
});
it("validates complete snapshots and rejects invalid ornament positions", async () => {
  const { initialState } = await import("@/game/store");
  expect(readCollection(initialState)).not.toBeNull();
  expect(readCollection({ ...initialState, counter: -1 })).toBeNull();
});
it("saves real gifts with PostgreSQL offset timestamps without losing a draft", async () => {
  const { actions, getState } = await import("@/game/store");
  actions.savePlayer({ name: "Fixture", avatar: "av-fox", answers: {} });
  actions.claimWelcome();
  const state = structuredClone(getState());
  state.gifts[0]!.createdAt = "2026-12-18T12:00:00+00:00";
  state.gifts[0]!.openedAt = "2026-12-18T13:00:00+01:00";
  const id = "18000000-0001-4000-8000-000000000001";
  const { DEFAULT_WRAP } = await import("@/content/wrapping");
  state.parcelDrafts = {
    [id]: { ...DEFAULT_WRAP, message: "", ornament: "orn-book", postage: "st-helper" },
  };
  expect(readCollection(state)?.parcelDrafts?.[id]?.ornament).toBe("orn-book");
  state.gifts[0]!.createdAt = "yesterday";
  expect(readCollection(state)).toBeNull();
});
it("gives one saved Santa welcome per account, surviving reopen and old missing flags", async () => {
  const { actions, getState, connectAccount, initialState } = await import("@/game/store");
  connectAccount("a", structuredClone(initialState));
  actions.claimWelcome();
  const saved = structuredClone(getState());
  expect(saved.gifts).toHaveLength(1);
  expect(saved.gifts[0]).toMatchObject({
    id: "santa-welcome-a",
    source: "welcome",
    fromName: "Santa",
    simulated: false,
    openedAt: null,
  });
  expect(readCollection(saved)).not.toBeNull();
  connectAccount("a", saved);
  actions.claimWelcome();
  expect(getState().gifts).toHaveLength(1);
  connectAccount("a", { ...saved, welcomeClaimed: false });
  actions.claimWelcome();
  expect(getState().gifts).toHaveLength(1);
  expect(getState().welcomeClaimed).toBe(true);
  actions.openGift("santa-welcome-a");
  expect(getState().gifts[0]?.openedAt).toBeTruthy();
  expect(getState().notices.find((n) => n.id === "santa-welcome-notice-a")?.read).toBe(true);
  connectAccount("b", structuredClone(initialState));
  actions.claimWelcome();
  expect(getState().gifts[0]?.id).toBe("santa-welcome-b");
  connectAccount("a", structuredClone(initialState));
  actions.claimWelcome();
  expect(getState().gifts[0]?.id).toBe("santa-welcome-a");
});
