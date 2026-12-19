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
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
import { WrappingTable } from "@/components/design/WrappingTable";
import { Album } from "@/components/design/Album";
import { Recipients } from "@/components/design/Recipients";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
const nextStep = (count = 1) => {
  for (let i = 0; i < count; i++)
    fireEvent.click(screen.getByRole("button", { name: /^(Next|Review my gift)$/ }));
};
const backStep = (count = 1) => {
  for (let i = 0; i < count; i++) fireEvent.click(screen.getByRole("button", { name: "Back" }));
};
it("never sends a wrapped card without explicit approval and blocks repeat sends", async () => {
  let done!: (gift: Gift) => void;
  const send = vi.fn(
    () =>
      new Promise<Gift>((resolve) => {
        done = resolve;
      }),
  );
  render(<WrappingTable initial={DEFAULT_WRAP} recipient="A mystery Santa" onSend={send} />);
  expect(screen.queryByRole("button", { name: "Send this real present" })).not.toBeInTheDocument();
  nextStep(7);
  fireEvent.click(screen.getByRole("button", { name: "Wrap it up" }));
  const button = screen.getByRole("button", { name: "Send this real present" });
  expect(button).toBeDisabled();
  expect(send).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(button);
  fireEvent.click(button);
  expect(send).toHaveBeenCalledTimes(1);
  expect(button).toBeDisabled();
  await act(async () => done({ toName: "A mystery Santa" } as Gift));
  expect(screen.getByRole("heading", { name: /ready to unwrap/ })).toBeVisible();
});
it("keeps choices and the card when a send fails", async () => {
  render(
    <WrappingTable
      initial={DEFAULT_WRAP}
      onSend={async () => {
        throw new Error("Post Bird is resting");
      }}
    />,
  );
  nextStep(7);
  fireEvent.click(screen.getByRole("button", { name: "Wrap it up" }));
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Send this real present" }));
  await screen.findByText("Post Bird is resting");
  expect(screen.getByRole("button", { name: "Send this real present" })).toBeEnabled();
  backStep(4);
  expect(screen.getByLabelText("Your message")).toHaveValue(DEFAULT_WRAP.message);
});
it("Santa chooses from the actual supplied letters and reserves only on continue", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0.9);
  const next = vi.fn().mockResolvedValue(undefined);
  render(<Recipients people={SAMPLE_MYSTERY_RECIPIENTS} onContinue={next} />);
  fireEvent.click(screen.getByRole("button", { name: "Let Santa choose" }));
  expect(next).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Create their gift" }));
  await act(async () => {});
  expect(next).toHaveBeenCalledWith(SAMPLE_MYSTERY_RECIPIENTS[2]!.id, "santa");
});

it("updates the real album when another device hinges an earned stamp", () => {
  const earned = { robin: "2026-12-15" };
  const { rerender } = render(<Album earned={earned} seen={[]} />);
  expect(
    screen.queryByRole("button", { name: "The Early Robin · Collected" }),
  ).not.toBeInTheDocument();
  rerender(<Album earned={earned} seen={["robin"]} />);
  expect(screen.getByRole("button", { name: "The Early Robin · Collected" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Open a new stamp" })).toBeDisabled();
  rerender(<Album earned={{}} seen={["robin"]} />);
  expect(
    screen.queryByRole("button", { name: "The Early Robin · Collected" }),
  ).not.toBeInTheDocument();
});
it("pairs an AI letter with an actual ornament, keeps it editable, and requires fresh approval", async () => {
  const idea = {
    title: "A winter chapter",
    message: "May your Christmas bring a good book.",
    ornament: "orn-book",
    reason: "For someone who shared books as an interest.",
  };
  const suggest = vi.fn().mockResolvedValue([idea]);
  const send = vi.fn().mockResolvedValue({ toName: "Reader" });
  render(
    <WrappingTable initial={DEFAULT_WRAP} recipient="Reader" onSend={send} onSuggest={suggest} />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Help me choose with AI" }));
  expect(suggest).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Get three gift ideas with AI" }));
  await screen.findByText(idea.reason, { exact: false });
  fireEvent.click(screen.getByRole("button", { name: "Use this idea" }));
  expect(screen.getByLabelText("Your message")).toHaveValue(idea.message);
  fireEvent.change(screen.getByLabelText("Your message"), {
    target: { value: "My own revised letter." },
  });
  nextStep(4);
  fireEvent.click(screen.getByRole("button", { name: "Wrap it up" }));
  expect(send).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Send this real present" }));
  await act(async () => {});
  expect(send.mock.calls[0]![0]).toMatchObject({
    title: "A winter chapter",
    message: "My own revised letter.",
    ornament: "orn-book",
    postage: "st-collector",
  });
});
it("guides one step at a time and sends the selected picture, background and ornament together", async () => {
  const send = vi.fn().mockResolvedValue({ toName: "Reader" });
  const draft = vi.fn();
  render(
    <WrappingTable initial={DEFAULT_WRAP} recipient="Reader" onSend={send} onDraftChange={draft} />,
  );
  expect(screen.getByRole("progressbar", { name: "Step 1 of 8" })).toHaveAttribute("value", "1");
  expect(screen.queryByRole("button", { name: "Wrap it up" })).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Your message")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Gingerbread friend" }));
  nextStep();
  expect(screen.queryByRole("button", { name: "Gingerbread friend" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Penguin Post/ }));
  nextStep();
  fireEvent.click(screen.getByRole("button", { name: "Forest green" }));
  fireEvent.click(screen.getByRole("button", { name: /Little stars/ }));
  fireEvent.click(screen.getByRole("button", { name: "Dotted edge" }));
  expect(draft).toHaveBeenLastCalledWith(
    expect.objectContaining({
      illustration: "penguin-post",
      ornament: "orn-gingerbread",
      cardBackground: "forest",
      cardPattern: "stars",
      cardBorder: "dots",
    }),
  );
  nextStep(5);
  expect(screen.getByRole("region", { name: "Inside your present" })).toHaveTextContent(
    "Gingerbread friend",
  );
  fireEvent.click(screen.getByRole("button", { name: "Wrap it up" }));
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Change the ornament" }));
  fireEvent.click(screen.getByRole("button", { name: "Winter storybook" }));
  expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  expect(send).not.toHaveBeenCalled();
  nextStep(7);
  fireEvent.click(screen.getByRole("button", { name: "Wrap it up" }));
  expect(screen.getByRole("checkbox")).not.toBeChecked();
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Send this real present" }));
  await act(async () => {});
  expect(send.mock.calls[0]![0]).toMatchObject({
    illustration: "penguin-post",
    ornament: "orn-book",
    message: DEFAULT_WRAP.message,
    cardBackground: "forest",
    cardPattern: "stars",
    cardBorder: "dots",
  });
});
it("stops at the letter step when the message is blank, without losing earlier choices", () => {
  render(<WrappingTable initial={{ ...DEFAULT_WRAP, message: "" }} onSend={vi.fn()} />);
  nextStep(3);
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Write a little message");
  expect(screen.getByRole("progressbar", { name: "Step 4 of 8" })).toBeVisible();
  fireEvent.change(screen.getByLabelText("Your message"), {
    target: { value: "A warm Christmas hello" },
  });
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  nextStep();
  expect(screen.getByRole("progressbar", { name: "Step 5 of 8" })).toBeVisible();
  backStep();
  expect(screen.getByLabelText("Your message")).toHaveValue("A warm Christmas hello");
});

it("uses the same single-step painted-card flow in the local preview without offering a real send", () => {
  render(<WrappingTable initial={DEFAULT_WRAP} />);
  expect(screen.getByRole("heading", { name: "Choose a gift" })).toBeVisible();
  expect(screen.queryByRole("navigation", { name: "Wrapping steps" })).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Your message")).not.toBeInTheDocument();
  nextStep();
  expect(screen.getByRole("button", { name: /Snowy Christmas house$/ })).toBeVisible();
  expect(screen.getByRole("button", { name: /Funny Christmas animals$/ })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: /Snowy Christmas house$/ }));
  nextStep(2);
  fireEvent.change(screen.getByLabelText("Your message"), {
    target: { value: "A tiny Christmas hello." },
  });
  nextStep(4);
  expect(screen.getByRole("heading", { name: "Check your gift" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Wrap it up" }));
  expect(screen.queryByRole("button", { name: "Send this real present" })).not.toBeInTheDocument();
  expect(screen.getByText("Wrapped and sealed. In this preview it goes nowhere.")).toBeVisible();
  backStep(4);
  expect(screen.getByLabelText("Your message")).toHaveValue("A tiny Christmas hello.");
});

it("shows a specific AI refusal, keeps the letter and can retry", async () => {
  const suggest = vi
    .fn()
    .mockRejectedValueOnce(new Error("Confirm your email before asking for ideas."))
    .mockResolvedValueOnce([
      {
        title: "A winter page",
        message: "A cosy bookish Christmas.",
        ornament: "orn-book",
        reason: "For a reader.",
      },
    ]);
  render(
    <WrappingTable
      initial={{ ...DEFAULT_WRAP, message: "Keep my own message." }}
      onSend={vi.fn()}
      onSuggest={suggest}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Help me choose with AI" }));
  fireEvent.click(screen.getByRole("button", { name: "Get three gift ideas with AI" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Confirm your email");
  expect(screen.getByLabelText("Your message")).toHaveValue("Keep my own message.");
  fireEvent.click(screen.getByRole("button", { name: "Get three gift ideas with AI" }));
  expect(await screen.findByText("A winter page")).toBeVisible();
  expect(suggest).toHaveBeenCalledTimes(2);
  expect(screen.getByLabelText("Your message")).toHaveValue("Keep my own message.");
});
