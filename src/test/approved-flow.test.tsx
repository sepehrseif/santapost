import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DEFAULT_WRAP } from "@/content/wrapping";
import { SAMPLE_MYSTERY_RECIPIENTS } from "@/content/samples";
import type { Gift } from "@/game/types";
vi.mock("@/components/Art", () => ({ Art: () => null }));
vi.mock("@/components/design/Parcel", () => ({ Parcel: () => <span>Approved parcel</span> }));
vi.mock("@/components/avatar/Portrait", () => ({ Portrait: () => null }));
vi.mock("@/lib/sound", () => ({ play: vi.fn() }));
vi.mock("@/lib/use-ready", () => ({ useCalm: () => true }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
import { WrappingTable } from "@/components/design/WrappingTable";
import { Album } from "@/components/design/Album";
import { Recipients } from "@/components/design/Recipients";
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
it("never sends a wrapped card without explicit approval and blocks repeat sends", async () => {
  let done!: (gift: Gift) => void;
  const send = vi.fn(() => new Promise<Gift>((resolve) => { done = resolve; }));
  render(<WrappingTable initial={DEFAULT_WRAP} recipient="A mystery Santa" onSend={send} />);
  expect(screen.queryByRole("button", { name: "Send this real present" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Wrap it up" }));
  const button = screen.getByRole("button", { name: "Send this real present" });
  expect(button).toBeDisabled(); expect(send).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(button); fireEvent.click(button);
  expect(send).toHaveBeenCalledTimes(1); expect(button).toBeDisabled();
  await act(async () => done({ toName: "A mystery Santa" } as Gift));
  expect(screen.getByRole("heading", { name: /delivered to their account/ })).toBeVisible();
});
it("keeps choices and the card when a send fails", async () => {
  render(<WrappingTable initial={DEFAULT_WRAP} onSend={async () => { throw new Error("Post Bird is resting"); }} />);
  fireEvent.click(screen.getByRole("button", { name: "Wrap it up" }));
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Send this real present" }));
  await screen.findByText("Post Bird is resting");
  expect(screen.getByLabelText("Your message")).toHaveValue(DEFAULT_WRAP.message);
  expect(screen.getByRole("button", { name: "Send this real present" })).toBeEnabled();
});
it("Santa chooses from the actual supplied letters and reserves only on continue", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0.9);
  const next = vi.fn().mockResolvedValue(undefined);
  render(<Recipients people={SAMPLE_MYSTERY_RECIPIENTS} onContinue={next} />);
  fireEvent.click(screen.getByRole("button", { name: "Let Santa choose" }));
  expect(next).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Start wrapping" }));
  await act(async () => {});
  expect(next).toHaveBeenCalledWith(SAMPLE_MYSTERY_RECIPIENTS[2]!.id, "santa");
});

it("updates the real album when another device hinges an earned stamp", () => {
  const earned = { robin: "2026-12-15" };
  const { rerender } = render(<Album earned={earned} seen={[]} />);
  expect(screen.queryByRole("button", { name: "The Early Robin · Collected" })).not.toBeInTheDocument();
  rerender(<Album earned={earned} seen={["robin"]} />);
  expect(screen.getByRole("button", { name: "The Early Robin · Collected" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Open a new stamp" })).toBeDisabled();
  rerender(<Album earned={{}} seen={["robin"]} />);
  expect(screen.queryByRole("button", { name: "The Early Robin · Collected" })).not.toBeInTheDocument();
});
