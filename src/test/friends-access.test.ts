/** Handler checks complement the transaction-level database tests, without a network or real accounts. */
import { beforeEach, expect, it, vi } from "vitest";
const api = vi.hoisted(() => ({ from: vi.fn(), rpc: vi.fn() }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate = (input: unknown) => input;
    const chain = {
      middleware: () => chain,
      inputValidator: (fn: typeof validate) => {
        validate = fn;
        return chain;
      },
      handler:
        (fn: (input: unknown) => unknown) => (input: { data?: unknown; context?: unknown }) =>
          fn({ ...input, data: validate(input.data) }),
    };
    return chain;
  },
}));
vi.mock("@/lib/exchange.server", () => ({
  exchangeDb: api,
  exchangeFailure: () => ({ ok: false, code: "error" }),
}));
vi.mock("@/lib/clubs.server", () => ({ accountOf: vi.fn() }));
import { friendHistory, actOnFriendship } from "@/lib/friends.functions";
const id = "18000000-0001-4000-8000-000000000001";
type Handler = (args: { data: unknown; context: { userId: string } }) => Promise<unknown>;
beforeEach(() => {
  vi.clearAllMocks();
});
it("refuses history before querying messages when the caller is not a participant", async () => {
  const query = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    or: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
  };
  api.from.mockReturnValue(query);
  expect(
    await (friendHistory as unknown as Handler)({
      data: { threadId: id },
      context: { userId: "stranger" },
    }),
  ).toEqual({ ok: false, code: "forbidden" });
  expect(api.from).toHaveBeenCalledTimes(1);
  expect(api.from).toHaveBeenCalledWith("gift_friendships");
  expect(query.or).toHaveBeenCalledWith("a.eq.stranger,b.eq.stranger");
});
it("refuses a blocked thread without reading its contents", async () => {
  const query = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    or: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({
      data: { id, status: "accepted", blocked_a: true, blocked_b: false },
      error: null,
    }),
  };
  api.from.mockReturnValue(query);
  expect(
    await (friendHistory as unknown as Handler)({
      data: { threadId: id },
      context: { userId: "participant" },
    }),
  ).toEqual({ ok: false, code: "blocked" });
  expect(api.from).toHaveBeenCalledTimes(1);
});
it("derives the actor from the verified context instead of caller data", async () => {
  api.rpc.mockResolvedValue({ data: id, error: null });
  await (actOnFriendship as unknown as Handler)({
    data: { action: "send", threadId: id, messageId: id, body: "Merry Christmas" },
    context: { userId: "verified-actor" },
  });
  expect(api.rpc).toHaveBeenCalledWith("gift_chat_action", {
    p_actor: "verified-actor",
    p_action: "send",
    p_thread: id,
    p_message: id,
    p_body: "Merry Christmas",
  });
});
