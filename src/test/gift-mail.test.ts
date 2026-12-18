import { afterEach, expect, it, vi } from "vitest";
import { submitGiftMail } from "@/services/gift-mail.server";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
const input = { giftId: "fixture-gift", to: "fixture@example.invalid", enabled: true };
function configured() {
  vi.stubEnv("RESEND_API_KEY", "test-only");
  vi.stubEnv("RESEND_FROM_EMAIL", "post@example.invalid");
  vi.stubEnv("SITE_URL", "https://santapost.example.invalid");
}
it("sends no request when configuration is absent or the recipient opted out", async () => {
  const network = vi.fn();
  vi.stubGlobal("fetch", network);
  vi.stubEnv("RESEND_API_KEY", "");
  expect(await submitGiftMail(input)).toBe("disabled");
  configured();
  expect(await submitGiftMail({ ...input, enabled: false })).toBe("disabled");
  expect(network).not.toHaveBeenCalled();
});
it("uses a stable delivery key and never includes gift contents or sender identity", async () => {
  configured();
  const network = vi
    .fn()
    .mockResolvedValue({ ok: true, json: async () => ({ id: "email-fixture" }) });
  vi.stubGlobal("fetch", network);
  expect(await submitGiftMail(input)).toBe("submitted");
  expect(network.mock.calls[0]![1].headers["Idempotency-Key"]).toBe("gift-arrival/fixture-gift");
  const body = JSON.parse(network.mock.calls[0]![1].body);
  expect(body.to).toEqual([input.to]);
  expect(body.text).toContain("https://santapost.example.invalid/tree");
  expect(Object.keys(body).sort()).toEqual(["from", "subject", "text", "to"]);
});
it("reports provider failure or malformed success honestly", async () => {
  configured();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
  expect(await submitGiftMail(input)).toBe("failed");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
  expect(await submitGiftMail(input)).toBe("failed");
});
