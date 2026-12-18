import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
const api = vi.hoisted(() => ({
  toast: vi.fn(),
  navigate: vi.fn(),
  read: vi.fn(),
  notices: [] as { id: string; kind: string; text: string; at: string; read: boolean }[],
}));
vi.mock("@tanstack/react-router", () => ({
  Link: () => null,
  useLocation: () => "/tree",
  useNavigate: () => api.navigate,
}));
vi.mock("@/components/ClubNavigation", () => ({ ClubNavigation: () => null }));
vi.mock("@/components/GameToaster", () => ({ gameToast: api.toast }));
vi.mock("@/game/store", () => ({
  actions: { readNotice: api.read, deliverDue: vi.fn() },
  useGame: () => ({ settings: { calm: false }, notices: api.notices }),
}));
vi.mock("@/lib/sound", () => ({ play: vi.fn() }));
vi.mock("@/services/account", () => ({ notificationsQuery: vi.fn() }));
vi.mock("@/lib/friends.functions", () => ({ friendActivity: vi.fn() }));
vi.mock("@/components/Account", () => ({ AccountLink: () => null }));
vi.mock("@/components/SoundPanel", () => ({ MusicCredits: () => null, SoundToggle: () => null }));
import { useClubChores } from "@/components/Shell";
function Inside() {
  useClubChores();
  return null;
}
afterEach(() => {
  cleanup();
  api.notices = [];
  vi.clearAllMocks();
});
it("opens the actual personal stamp page and acknowledges only that stamp notice", () => {
  const view = render(<Inside />);
  api.notices = [
    { id: "old", kind: "gift", text: "A gift", at: new Date().toISOString(), read: false },
  ];
  view.rerender(<Inside />);
  api.notices = [
    {
      id: "stamp",
      kind: "stamp",
      text: "A new stamp for your collection: First Gift.",
      at: new Date().toISOString(),
      read: false,
    },
    ...api.notices,
  ];
  view.rerender(<Inside />);
  const options = api.toast.mock.calls.at(-1)?.[1];
  expect(options.action.label).toBe("See my stamp");
  const stopPropagation = vi.fn();
  options.action.onClick({ stopPropagation });
  expect(stopPropagation).toHaveBeenCalledOnce();
  expect(api.read).toHaveBeenCalledExactlyOnceWith("stamp");
  expect(api.navigate).toHaveBeenCalledExactlyOnceWith({ to: "/stamps" });
});
