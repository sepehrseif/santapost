import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { Gift } from "@/game/types";
import { DEFAULT_WRAP } from "@/content/wrapping";
const api = vi.hoisted(() => ({ png: vi.fn(), thank: vi.fn(), react: vi.fn() }));
vi.mock("html-to-image", () => ({ toPng: api.png }));
vi.mock("@/components/Art", () => ({ Art: () => null }));
vi.mock("@/components/ChatInvitation", () => ({ ChatInvitation: () => null }));
vi.mock("@/lib/sound", () => ({ play: vi.fn() }));
vi.mock("@/game/store", () => ({ actions: { thank: api.thank, react: api.react } }));
import { GiftDialog } from "@/components/GiftDialog";
const gift: Gift = {
  id: "received-gift",
  title: "A winter hello",
  message: "A little Christmas wish.",
  kind: "postcard",
  tone: "sweet",
  design: {
    template: "house",
    paper: "frost",
    font: "hand",
    stamp: "st-collector",
    stickers: [],
    border: "none",
  },
  wrap: { paper: "dots", ribbon: "red", tag: "", seal: "red", sticker: "" },
  parcel: DEFAULT_WRAP,
  fromName: "Santa",
  toName: "Ada",
  direction: "in",
  source: "club",
  simulated: false,
  createdAt: "2026-12-19T00:00:00Z",
  openedAt: "2026-12-19T00:00:00Z",
  number: 123,
  ornament: "orn-book",
  pos: null,
  reactions: [],
  thankYou: null,
};
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
it("keeps one postcard and one action row while writing and saving thanks", async () => {
  let finish!: () => void;
  api.thank.mockImplementation(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  const { rerender } = render(<GiftDialog gift={gift} onClose={() => {}} />);
  const dialog = screen.getByRole("dialog");
  expect(
    [...dialog.querySelectorAll('[data-postcard-face="front"]')].filter(
      (face) => !face.closest('[aria-hidden="true"]'),
    ),
  ).toHaveLength(1);
  fireEvent.change(screen.getByLabelText("Write a thank-you note"), {
    target: { value: "Thank you, Santa!" },
  });
  const send = screen.getByRole("button", { name: "Tuck it in the scrapbook" });
  fireEvent.click(send);
  fireEvent.click(send);
  expect(api.thank).toHaveBeenCalledTimes(1);
  expect(api.thank).toHaveBeenCalledWith(gift.id, "Thank you, Santa!");
  await act(async () => finish());
  rerender(<GiftDialog gift={{ ...gift, thankYou: "Thank you, Santa!" }} onClose={() => {}} />);
  expect(screen.getByText("Your thank-you note")).toBeVisible();
  expect(within(dialog).getAllByRole("button", { name: "Download as PNG" })).toHaveLength(1);
  expect(within(dialog).getAllByRole("button", { name: "Flip the postcard" })).toHaveLength(1);
  expect(
    [...dialog.querySelectorAll('[data-postcard-face="front"]')].filter(
      (face) => !face.closest('[aria-hidden="true"]'),
    ),
  ).toHaveLength(1);
});
