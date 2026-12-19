import { expect, it, vi } from "vitest";
import { DEFAULT_WRAP } from "@/content/wrapping";
import { DEFAULT_LOOK } from "@/content/avatar";
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
import { projectGift } from "@/lib/exchange.server";
import { mergeOwnedGifts } from "@/lib/gift-projection";
import type { AccountGiftRow } from "@/services/exchange-types";
import { initialState } from "@/game/store";
const row: AccountGiftRow = { id: "2fd0de4a-d3eb-434b-95da-067c98eb2311", assignment_id: "8f9a30a7-42d2-4680-b99b-2e113be2a5a9", sender_id: "giver", recipient_id: "receiver", payload: DEFAULT_WRAP, sender_name: "Private Sender", sender_look: DEFAULT_LOOK, reveal_sender: "reveal_after", created_at: "2026-12-15T00:00:00Z", opened_at: null, reactions: [], thank_you: null };
it("hides sender identity until the recipient opens a reveal-after gift", () => {
  expect(projectGift(row, "receiver").fromName).toBe("A mystery Santa");
  expect(projectGift(row, "receiver").senderLook).toBeNull();
  const opened = projectGift({ ...row, opened_at: row.created_at }, "receiver");
  expect(opened.fromName).toBe("Private Sender"); expect(opened.senderLook).toEqual(DEFAULT_LOOK);
  expect(projectGift({ ...row, opened_at: row.created_at, reveal_sender: "secret" }, "receiver").senderLook).toBeNull();
});
it("replaces tampered browser gift data and assigns an ornament position", () => {
  const actual = projectGift({ ...row, opened_at: row.created_at }, "receiver");
  const forged = { ...actual, message: "Tampered", reactions: ["Forged"] };
  const state = mergeOwnedGifts({ ...initialState, gifts: [forged, { ...forged, id: "invented" }] }, [actual]);
  expect(state.gifts).toHaveLength(1); expect(state.gifts[0]?.message).toBe(DEFAULT_WRAP.message);
  expect(state.gifts[0]?.reactions).toEqual([]); expect(state.gifts[0]?.pos).not.toBeNull();
});
it("keeps the sender's painted picture and ornament on both sides of delivery, including old parcels", () => {
  const payload = { ...DEFAULT_WRAP, illustration: "penguin-post", ornament: "orn-book", title: "A winter hello" };
  const sender = projectGift({ ...row, payload }, "giver");
  const receiver = projectGift({ ...row, payload, opened_at: row.created_at }, "receiver");
  expect(sender.design.template).toBe("penguin-post");
  expect(receiver.design).toEqual(sender.design);
  expect(receiver.parcel?.illustration).toBe("penguin-post");
  expect(receiver.ornament).toBe("orn-book");
  expect(projectGift(row, "receiver").design.template).toBe("tree");
});

it("preserves postcard backgrounds through delivery and a complete account snapshot", async () => {
  const payload = { ...DEFAULT_WRAP, illustration: "fox-library", cardBackground: "rose", cardPattern: "bows", cardBorder: "double" };
  const received = projectGift({ ...row, payload, opened_at: row.created_at }, "receiver");
  expect(received.design.paper).toBe("rose");
  expect(received.design.border).toBe("double");
  expect(received.parcel?.cardPattern).toBe("bows");
  const { readCollection } = await import("@/lib/collection-rules");
  const saved = readCollection({ ...initialState, parcelDrafts: { [row.assignment_id]: payload } });
  expect(saved?.parcelDrafts?.[row.assignment_id]).toMatchObject(payload);
});

it("keeps a Christmas character on a revealed gift and hides it on a secret gift", () => {
  const sender_look = { ...DEFAULT_LOOK, character: "av-fairy-ink", backdrop: "snow" };
  expect(projectGift({ ...row, sender_look, opened_at: row.created_at }, "receiver").senderLook).toEqual(sender_look);
  expect(projectGift({ ...row, sender_look }, "receiver").senderLook).toBeNull();
  expect(projectGift({ ...row, sender_look, reveal_sender: "secret", opened_at: row.created_at }, "receiver").senderLook).toBeNull();
});
