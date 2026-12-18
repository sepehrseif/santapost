import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
const api = vi.hoisted(() => ({ wallet: vi.fn() }));
vi.mock("@/lib/session", () => ({ useSession: () => ({ user: { id: "shopper" } }) }));
vi.mock("@/lib/market.functions", () => ({ myWallet: api.wallet }));
vi.mock("@/components/PostageArt", () => ({
  PostageArt: ({ name }: { name: string }) => <img alt={name} />,
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
import { PostageCollection } from "@/components/PostageCollection";
afterEach(cleanup);
it("shows bought postage alongside the three free stamps and updates with the shop wallet", async () => {
  api.wallet.mockResolvedValue({ ok: true, coins: 85, owned: ["sv-robin"] });
  const cache = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={cache}>
      <PostageCollection />
    </QueryClientProvider>,
  );
  expect(await screen.findByAltText("sv-robin")).toBeVisible();
  expect(screen.getAllByRole("listitem")).toHaveLength(4);
  expect(screen.getByText("Bought · yours to use")).toBeVisible();
  expect(screen.queryByAltText("sv-snowglobe")).not.toBeInTheDocument();
  api.wallet.mockResolvedValue({ ok: true, coins: 75, owned: ["sv-robin", "sv-snowglobe"] });
  await cache.invalidateQueries({ queryKey: ["wallet", "shopper"] });
  expect(await screen.findByAltText("sv-snowglobe")).toBeVisible();
});
it("keeps free postage visible when bought stamps cannot load, with an honest retry", async () => {
  api.wallet.mockResolvedValue({ ok: false, code: "setup" });
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <PostageCollection />
    </QueryClientProvider>,
  );
  expect(await screen.findByRole("alert")).toBeVisible();
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  expect(screen.getByRole("button")).toBeVisible();
});
