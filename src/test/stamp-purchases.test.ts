import { beforeEach, expect, it, vi } from "vitest";
import { DEFAULT_WRAP } from "@/content/wrapping";
const api = vi.hoisted(() => ({ from: vi.fn(), rpc: vi.fn(), owned: false }));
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
  senderSnapshot: async () => ({ name: "Test Santa", look: null }),
  projectGift: () => ({ id: "receipt", direction: "out" }),
}));
vi.mock("@/lib/clubs.server", () => ({ accountOf: async () => ({ confirmed: true }) }));
vi.mock("@/lib/gift-mail.server", () => ({ deliverGiftEmail: async () => "disabled" }));
import { buyPostage } from "@/lib/market.functions";
import { sendAccountGift } from "@/lib/gifts.functions";
type Handler = (input: { data: unknown; context: { userId: string } }) => Promise<unknown>;
const context = { userId: "confirmed-test-actor" };
beforeEach(() => {
  vi.clearAllMocks();
  api.owned = false;
  api.rpc.mockResolvedValue({ data: "receipt", error: null });
  api.from.mockImplementation((table: string) => {
    const q = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(async () => ({
        data: api.owned ? { item_id: "sv-letterbird" } : null,
        error: null,
      })),
      single: vi.fn(async () => ({
        data: table === "account_gifts" ? { id: "receipt" } : null,
        error: null,
      })),
    };
    return q;
  });
});
it("rejects a caller-supplied price or actor before asking the wallet to charge", async () => {
  for (const extra of [{ price: 0 }, { userId: "somebody-else" }, { itemId: "invented" }]) {
    await expect(async () =>
      (buyPostage as unknown as Handler)({ context, data: { itemId: "sv-letterbird", ...extra } }),
    ).rejects.toThrow();
  }
  expect(api.rpc).not.toHaveBeenCalled();
});
it("buys a new stamp using only the verified actor and catalog id", async () => {
  api.rpc.mockResolvedValue({ data: 85, error: null });
  expect(
    await (buyPostage as unknown as Handler)({ context, data: { itemId: "sv-letterbird" } }),
  ).toEqual({ ok: true, coins: 85 });
  expect(api.rpc).toHaveBeenCalledWith("purchase_postage", {
    p_actor: context.userId,
    p_item: "sv-letterbird",
  });
});
it("blocks an unowned paid stamp before creating a gift", async () => {
  const result = await (sendAccountGift as unknown as Handler)({
    context,
    data: {
      assignmentId: "19121800-0001-4000-8000-000000000001",
      approved: true,
      parcel: { ...DEFAULT_WRAP, postage: "sv-letterbird" },
    },
  });
  expect(result).toEqual({ ok: false, code: "forbidden" });
  expect(api.rpc).not.toHaveBeenCalled();
});
it("keeps an owned painted stamp on the actual sent parcel", async () => {
  api.owned = true;
  const result = await (sendAccountGift as unknown as Handler)({
    context,
    data: {
      assignmentId: "19121800-0001-4000-8000-000000000001",
      approved: true,
      parcel: { ...DEFAULT_WRAP, postage: "sv-letterbird" },
    },
  });
  expect(result).toMatchObject({ ok: true });
  expect(api.rpc).toHaveBeenCalledWith(
    "send_account_gift",
    expect.objectContaining({
      p_actor: context.userId,
      p_payload: expect.objectContaining({ postage: "sv-letterbird" }),
    }),
  );
});
