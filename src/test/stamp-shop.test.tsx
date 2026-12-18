import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
const api = vi.hoisted(() => ({ coins: 100, owned: [] as string[], buy: vi.fn() }));
vi.mock("@/components/Art", () => ({ Art: ({ name }: { name: string }) => <img alt={name} /> }));
vi.mock("@/components/Shell", () => ({
  Shell: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/components/Account", () => ({ SignInNeeded: () => null }));
vi.mock("@/lib/session", () => ({
  useSession: () => ({ ready: true, user: { id: "test-shopper" } }),
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
vi.mock("@/lib/market.functions", () => ({
  myWallet: async () => ({ ok: true, coins: api.coins, owned: [...api.owned] }),
  buyPostage: (input: unknown) => api.buy(input),
}));
import { Route } from "@/routes/shop";
const Shop = Route.options.component!;
afterEach(() => {
  cleanup();
  api.coins = 100;
  api.owned = [];
  vi.clearAllMocks();
});
it("shows the new catalog, waits for confirmation, then updates balance and ownership", async () => {
  api.buy.mockImplementation(async ({ data }: { data: { itemId: string } }) => {
    api.coins -= 15;
    api.owned.push(data.itemId);
    return { ok: true, coins: api.coins };
  });
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Shop />
    </QueryClientProvider>,
  );
  await screen.findByText("Chocolate coins: 100");
  const card = screen.getByRole("heading", { name: "A Robin’s Letter" }).closest("li")!;
  expect(screen.getByAltText("sv-letterbird")).toBeVisible();
  expect(screen.getAllByRole("button", { name: /Get for (10|15) coins/ })).toHaveLength(14);
  fireEvent.click(within(card).getByRole("button", { name: "Get for 15 coins" }));
  expect(api.buy).not.toHaveBeenCalled();
  expect(screen.getByText("Coins left after this: 85")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Keep browsing" }));
  expect(api.buy).not.toHaveBeenCalled();
  fireEvent.click(within(card).getByRole("button", { name: "Get for 15 coins" }));
  fireEvent.click(screen.getByRole("button", { name: "Get this stamp" }));
  await screen.findByText("Chocolate coins: 85");
  expect(api.buy).toHaveBeenCalledTimes(1);
  expect(api.buy).toHaveBeenCalledWith({ data: { itemId: "sv-letterbird" } });
  expect(within(card).getByText("Yours · ready to use")).toBeVisible();
  expect(within(card).queryByRole("button")).not.toBeInTheDocument();
});
