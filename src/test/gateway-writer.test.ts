import { afterEach, expect, it, vi } from "vitest";
import { classifyPrivateTaste, gatewayWriter } from "@/services/gateway-writer.server";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
function gateway(reply: unknown) {
  vi.stubEnv("LOVABLE_API_KEY", "test-key-only");
  const fetcher = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ choices: [{ message: { content: JSON.stringify(reply) } }] }),
  });
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
}
it("does not expose arbitrary private text through the classification output", async () => {
  gateway({ tags: ["Ada's phone number"] });
  await expect(classifyPrivateTaste({ evening: "Private story" })).rejects.toThrow();
});
it("allows only coarse tags into creative generation", async () => {
  const fetcher = gateway({
    ideas: [{ title: "A warm little wish", message: "May your winter be full of good books." }],
  });
  const ideas = await gatewayWriter.suggest({
    kind: "postcard",
    tone: "sweet",
    recipientName: "Private Name",
    hints: ["books", "My address is private"],
  });
  const input = JSON.parse(fetcher.mock.calls[0]![1].body);
  expect(input.messages[1].content).toContain("books");
  expect(input.messages[1].content).not.toContain("Private Name");
  expect(input.messages[1].content).not.toContain("address");
  expect(ideas).toHaveLength(1);
});
it("rejects generated contact details instead of showing them", async () => {
  gateway({ ideas: [{ title: "Hello", message: "Contact me at private@example.invalid" }] });
  await expect(
    gatewayWriter.suggest({ kind: "letter", tone: "sweet", recipientName: "", hints: [] }),
  ).rejects.toThrow();
});
it("fails cleanly when no managed key is configured", async () => {
  vi.stubEnv("LOVABLE_API_KEY", "");
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  await expect(
    gatewayWriter.suggest({ kind: "letter", tone: "sweet", recipientName: "", hints: [] }),
  ).rejects.toThrow();
  expect(fetcher).not.toHaveBeenCalled();
});
it("returns three complete gift concepts without sending private text to the model", async () => {
  const { gatewayConceptWriter } = await import("@/services/gateway-writer.server");
  const idea = {
    title: "A bookish Christmas",
    message: "A warm wish for your next chapter.",
    ornament: "orn-book",
    reason: "A storybook for a book lover.",
  };
  const fetcher = gateway({
    ideas: [
      idea,
      { ...idea, title: "A second chapter", message: "A second warm wish." },
      { ...idea, title: "A winter story", message: "A winter story for Christmas." },
    ],
  });
  expect(
    await gatewayConceptWriter.concepts({ hints: ["books", "Private story"], mood: "cosy" }),
  ).toHaveLength(3);
  const payload = JSON.parse(fetcher.mock.calls[0]![1].body);
  expect(payload.messages[1].content).not.toContain("Private story");
});
