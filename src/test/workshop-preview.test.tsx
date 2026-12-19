import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
vi.mock("@/components/Art", () => ({ Art: ({ name }: { name: string }) => <img alt={name} /> }));
vi.mock("@/lib/sound", () => ({ play: vi.fn() }));
vi.mock("@/lib/use-ready", () => ({ useCalm: () => true }));
vi.mock("@/components/Shell", () => ({
  Shell: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  NeedsPlayer: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  Says: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/game/store", () => ({
  useGame: () => ({ assignment: { name: "Otto", hints: [], demo: true }, stamps: {}, counter: 0 }),
  actions: {},
}));
import { Route } from "@/routes/workshop";
const Workshop = Route.options.component!;
afterEach(cleanup);
it("updates the actual postcard immediately for gift choices and keeps custom text and artwork", () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Workshop />
    </QueryClientProvider>,
  );
  expect(screen.getByRole("heading", { name: "A practice gift for Otto" })).toBeVisible();
  expect(screen.getByRole("note")).toHaveTextContent(
    "Otto is a sample character, not a real recipient",
  );
  const preview = within(screen.getByRole("complementary", { name: "Live postcard preview" }));
  fireEvent.click(screen.getByRole("button", { name: /Magical encouragement/ }));
  expect(preview.getByText("A Tiny Push Forward")).toBeVisible();
  expect(preview.getByAltText("card-animals")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: /Heartfelt letter/ }));
  expect(preview.getByText("A Few Warm Words")).toBeVisible();
  expect(preview.getByAltText("card-santa")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  fireEvent.click(screen.getByRole("button", { name: "Sweet" }));
  expect(preview.getByRole("status")).toHaveTextContent("Sweet");
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  fireEvent.change(screen.getByLabelText("Title on the front"), {
    target: { value: "Just for Otto" },
  });
  fireEvent.change(screen.getByLabelText("Your message"), { target: { value: "Keep smiling!" } });
  expect(preview.getByText("Keep smiling!")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  fireEvent.click(screen.getByRole("button", { name: /Snowy Christmas house/ }));
  fireEvent.click(screen.getByRole("button", { name: "1. Gift type" }));
  fireEvent.click(screen.getByRole("button", { name: /Personalized award/ }));
  expect(preview.getByText("Just for Otto")).toBeVisible();
  expect(preview.getByText("Keep smiling!")).toBeVisible();
  expect(preview.getByAltText("card-house")).toBeVisible();
});
