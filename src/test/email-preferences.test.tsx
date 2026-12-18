import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
const api = vi.hoisted(() => ({ set: vi.fn(), enabled: false }));
vi.mock("@/lib/session", () => ({ useSession: () => ({ ready: true, user: { id: "reader" } }) }));
vi.mock("@tanstack/react-router", () => ({ Link: () => null }));
vi.mock("@/services/account", () => ({
  preferencesQuery: () => ({
    queryKey: ["preferences", "reader"],
    queryFn: async () => ({ email_notifications: api.enabled }),
  }),
}));
vi.mock("@/lib/email-preferences.functions", () => ({
  giftEmailReadiness: async () => ({ configured: false }),
  setGiftEmailPreference: api.set,
}));
import { EmailPreferences } from "@/components/EmailPreferences";
afterEach(() => {
  cleanup();
  api.set.mockClear();
  api.enabled = false;
});
it("offers the email option and saves consent without claiming an unconfigured sender can deliver", async () => {
  api.set.mockImplementation(async ({ data }) => {
    api.enabled = data.enabled;
    return { ok: true };
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <EmailPreferences />
    </QueryClientProvider>,
  );
  const toggle = await screen.findByRole("switch", { name: /Email me when a gift arrives/ });
  await screen.findByText(/no configured email sender yet/);
  expect(toggle).not.toBeDisabled();
  expect(toggle).not.toBeChecked();
  fireEvent.click(toggle);
  await screen.findByText("Email notification preference saved.");
  expect(toggle).toBeChecked();
  expect(api.set).toHaveBeenCalledWith({ data: { enabled: true } });
  expect(screen.queryByText(/emails are configured/)).not.toBeInTheDocument();
});
