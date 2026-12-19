import { cleanup, fireEvent, render, screen, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Gift } from "@/game/types";

// Keep real motion components so a waiting exit animation cannot hide a new scene.
vi.mock("@/components/Art", () => ({
  Art: ({ name, alt }: { name: string; alt?: string }) => <img alt={alt ?? name} />,
}));
vi.mock("@/components/GiftBox", () => ({ GiftBox: () => <div>Wrapped present</div> }));
vi.mock("@/components/Postcard", () => ({ FlipCard: () => <div>Gift postcard</div> }));
vi.mock("@/lib/audio", () => ({ duckMusic: () => () => {} }));
vi.mock("@/lib/sound", () => ({ play: vi.fn() }));
vi.mock("@/lib/use-ready", () => ({ useCalm: () => false, useReady: () => true }));
vi.mock("@/components/Shell", () => ({
  Logo: () => null,
  SoundToggle: () => null,
  Says: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useClubChores: () => {},
}));
const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  claim: vi.fn(),
  player: { name: "Guest" } as { name: string } | null,
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  useNavigate: () => mocks.navigate,
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
vi.mock("@/game/store", () => ({
  useGame: () => ({ mode: "demo", player: mocks.player, welcomeClaimed: false }),
  actions: {
    claimWelcome: mocks.claim,
    seeWelcome: vi.fn(),
    startPlayer: vi.fn(),
    savePlayer: vi.fn(),
  },
}));
import { Unwrap } from "@/components/Unwrap";
import { Route } from "@/routes/welcome";

const Welcome = Route.options.component!;
const gift = {
  fromName: "Santa",
  source: "welcome",
  title: "The Midnight Debugger",
  ornament: "orn-computer",
  wrap: {},
} as Gift;

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
beforeEach(() => {
  mocks.navigate.mockReset();
  mocks.claim.mockReset();
  mocks.player = { name: "Guest" };
});

describe("gift transitions", () => {
  it("mounts the letter immediately after breaking the seal", () => {
    render(<Welcome />);
    expect(screen.getByText("Click the seal to open")).toBeVisible();
    expect(
      screen.getByRole("button", { name: /break the red wax seal/i }),
    ).toHaveAccessibleDescription("Click the seal to open");
    fireEvent.click(screen.getByRole("button", { name: /break the red wax seal/i }));
    expect(screen.getByRole("button", { name: "Find My Missing Gift" })).toBeVisible();
  });

  it("shows navigation progress, blocks repeat taps, and allows retry after failure", async () => {
    let reject!: (reason: Error) => void;
    mocks.navigate.mockImplementation(
      () =>
        new Promise((_, no) => {
          reject = no;
        }),
    );
    render(<Welcome />);
    fireEvent.click(screen.getByRole("button", { name: /break the red wax seal/i }));
    fireEvent.click(screen.getByRole("button", { name: "Find My Missing Gift" }));
    const busy = screen.getByRole("button", { name: "Finding your present…" });
    expect(busy).toBeDisabled();
    fireEvent.click(busy);
    expect(mocks.claim).toHaveBeenCalledTimes(1);
    await act(async () => reject(new Error("Offline")));
    expect(screen.getByRole("status")).toHaveTextContent("Please try");
    expect(screen.getByRole("button", { name: "Find My Missing Gift" })).toBeEnabled();
  });

  it("shows progress and a retry to a new player who has just answered the questions", async () => {
    mocks.player = null;
    let reject!: (reason: Error) => void;
    mocks.navigate.mockImplementation(
      () =>
        new Promise((_, no) => {
          reject = no;
        }),
    );
    render(<Welcome />);
    fireEvent.click(screen.getByRole("button", { name: /break the red wax seal/i }));
    fireEvent.click(screen.getByRole("button", { name: "Find My Missing Gift" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip the questions" }));
    expect(screen.getByRole("status")).toHaveTextContent("Finding your present");
    await act(async () => reject(new Error("Offline")));
    expect(screen.getByRole("status")).toHaveTextContent("Please try");
    fireEvent.click(screen.getByRole("button", { name: "Find My Missing Gift" }));
    expect(mocks.claim).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("status")).toHaveTextContent("Finding your present");
  });

  it("shows an ornament immediately after the postcard, before hanging it", () => {
    vi.useFakeTimers();
    const done = vi.fn();
    render(<Unwrap gift={gift} onDone={done} onCancel={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Pull the ribbon" }));
    fireEvent.click(screen.getByRole("button", { name: "Tear the paper" }));
    expect(screen.getByRole("status")).toHaveTextContent("Christmas magic");
    act(() => vi.advanceTimersByTime(1900));
    expect(screen.getByText("Gift postcard")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reveal my ornament" }));
    expect(screen.getByText("A new ornament")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Hang it on my tree" }));
    expect(done).toHaveBeenCalledOnce();
  });
});
