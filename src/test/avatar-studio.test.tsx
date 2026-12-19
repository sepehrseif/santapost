import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DEFAULT_LOOK } from "@/content/avatar";
vi.mock("@/components/Art", () => ({ Art: () => null }));
vi.mock("@/components/GiftBox", () => ({ GiftBox: () => null }));
vi.mock("@/components/avatar/Portrait", () => ({ Portrait: () => <span aria-hidden="true">Drawn portrait</span>, PortraitBackdrop: () => <span aria-hidden="true">Background colour</span> }));
vi.mock("@/lib/sound", () => ({ play: vi.fn() }));
vi.mock("@/lib/use-ready", () => ({ useCalm: () => true }));
import { Studio } from "@/components/avatar/Studio";
afterEach(cleanup);
it("confirms only after saving, blocks repeat taps, and preserves edits on failure", async () => {
  let reject!: (e: Error) => void;
  const save = vi.fn().mockImplementationOnce(() => new Promise((_, no) => { reject = no; })).mockResolvedValue(undefined);
  render(<Studio initial={{ look: DEFAULT_LOOK, name: "Ada", bio: "" }} onSave={save} passportNumber="ABC123" />);
  const button = screen.getByRole("button", { name: "Stamp my passport" });
  fireEvent.change(screen.getByLabelText("Name on your passport"), { target: { value: "Ada Elf" } });
  fireEvent.click(button); fireEvent.click(button);
  expect(save).toHaveBeenCalledTimes(1); expect(button).toBeDisabled();
  await act(async () => reject(new Error("Try that stamp again")));
  expect(screen.getByRole("alert")).toHaveTextContent("Try that stamp again");
  expect(screen.getByLabelText("Name on your passport")).toHaveValue("Ada Elf");
  fireEvent.click(screen.getByRole("button", { name: "Stamp my passport" }));
  await screen.findByText("Saved and stamped. Your passport is up to date.");
  fireEvent.change(screen.getByLabelText("Name on your passport"), { target: { value: "Ada Again" } });
  expect(screen.queryByText("Saved and stamped. Your passport is up to date.")).not.toBeInTheDocument();
});

it("saves a male starting look while keeping the player's name, skin and biography", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  render(<Studio initial={{ look: { ...DEFAULT_LOOK, skin: "s6" }, name: "Sepehr", bio: "Winter walks" }} onSave={save} />);
  fireEvent.click(screen.getByRole("button", { name: "Male look" }));
  fireEvent.click(screen.getByRole("tab", { name: "Face" }));
  fireEvent.click(screen.getByRole("button", { name: "Light stubble" }));
  fireEvent.click(screen.getByRole("button", { name: "Stamp my passport" }));
  await screen.findByText("Saved and stamped. Your passport is up to date.");
  expect(save).toHaveBeenCalledWith({ name: "Sepehr", bio: "Winter walks", look: expect.objectContaining({ skin: "s6", face: "angular", hair: "quiff", extras: ["stubble"] }) });
});

it("saves a Christmas friend and background, then returns to a person without losing name or bio", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  render(<Studio initial={{ look: DEFAULT_LOOK, name: "Sepehr", bio: "Snowy walks" }} onSave={save} />);
  fireEvent.click(screen.getByRole("button", { name: "Christmas characters" }));
  expect(screen.queryByRole("tab", { name: "Skin" })).not.toBeInTheDocument();
  for (const label of ["Elf mouse", "Little dragon", "Doodle bunny", "Snow fairy"]) expect(screen.getByRole("button", { name: label })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Doodle reindeer" }));
  fireEvent.click(screen.getByRole("button", { name: "Stamp my passport" }));
  await screen.findByText("Saved and stamped. Your passport is up to date.");
  expect(save).toHaveBeenLastCalledWith({ name: "Sepehr", bio: "Snowy walks", look: expect.objectContaining({ character: "av-deer-ink" }) });
  fireEvent.click(screen.getByRole("button", { name: "Female look" }));
  expect(screen.getByRole("tab", { name: "Skin" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Stamp my passport" }));
  await screen.findByText("Saved and stamped. Your passport is up to date.");
  expect(save).toHaveBeenLastCalledWith({ name: "Sepehr", bio: "Snowy walks", look: expect.objectContaining({ character: "person", hair: "bob" }) });
});
it("loads a saved character and allows a sample person to replace it", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  render(<Studio initial={{ look: { ...DEFAULT_LOOK, character: "av-dragon" }, name: "Ada", bio: "" }} onSave={save} />);
  expect(screen.getByRole("button", { name: "Little dragon" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: /Juniper/ }));
  fireEvent.click(screen.getByRole("button", { name: "Stamp my passport" }));
  await screen.findByText("Saved and stamped. Your passport is up to date.");
  expect(save).toHaveBeenCalledWith(expect.objectContaining({ look: expect.objectContaining({ character: "person" }) }));
});

it("places compact background choices above the characters and saves the chosen background", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  render(<Studio initial={{ look: { ...DEFAULT_LOOK, character: "av-fairy-sketch" }, name: "Ada", bio: "" }} onSave={save} />);
  const snow = screen.getByRole("button", { name: "Falling snow" });
  const fairy = screen.getByRole("button", { name: "Little fairy" });
  expect(snow.compareDocumentPosition(fairy) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  fireEvent.click(snow);
  expect(snow).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: "Stamp my passport" }));
  await screen.findByText("Saved and stamped. Your passport is up to date.");
  expect(save).toHaveBeenCalledWith(expect.objectContaining({ look: expect.objectContaining({ character: "av-fairy-sketch", backdrop: "snow" }) }));
});
