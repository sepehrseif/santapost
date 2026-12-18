import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
const motion = vi.hoisted(() => ({ calm: false }));
vi.mock("@/lib/use-ready", () => ({ useCalm: () => motion.calm }));
import { Snowfall } from "@/components/Snowfall";
afterEach(() => {
  cleanup();
  motion.calm = false;
});
it("removes snowfall when calm or reduced motion is requested", () => {
  const view = render(<Snowfall />);
  expect(view.container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  motion.calm = true;
  view.rerender(<Snowfall />);
  expect(view.container).toBeEmptyDOMElement();
});
