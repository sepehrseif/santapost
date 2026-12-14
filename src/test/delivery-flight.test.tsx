import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { Gift } from "@/game/types";
vi.mock("@/components/Art", () => ({ Art: ({ name }: { name: string }) => <span>{name}</span> }));
vi.mock("@/components/Envelope", () => ({ Envelope: () => <span>Delivery envelope</span> }));
vi.mock("@/components/Postcard", () => ({ PostcardFront: () => <span>Delivery card</span> }));
vi.mock("motion/react", () => ({ motion: { div: ({ children, animate, onAnimationComplete, initial: _initial, transition: _transition, ...props }: any) => <div {...props} data-animation={JSON.stringify(animate)} onAnimationEnd={onAnimationComplete}>{children}</div> } }));
import { DeliveryFlight } from "@/components/DeliveryFlight";
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
function viewport(desktop: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: desktop }));
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ left: 700, top: 300, width: 448, height: 288 } as DOMRect);
  vi.stubGlobal("innerWidth", 1920);
  vi.stubGlobal("innerHeight", 1080);
}
it("flies past the desktop viewport through a portal, then completes", () => {
  viewport(true);
  const done = vi.fn();
  const { container } = render(<DeliveryFlight sent={{ toName: "Otto" } as Gift} onComplete={done} />);
  const envelope = screen.getByText("Delivery envelope");
  expect(container).not.toContainElement(envelope);
  const flight = envelope.parentElement!;
  const target = JSON.parse(flight.getAttribute("data-animation")!);
  // The whole 224px-wide envelope finishes beyond the right edge, even on a wide screen.
  expect(700 + 224 + target.x.at(-1)).toBeGreaterThan(1920 + 224);
  expect(300 + target.y.at(-1) + 288).toBeLessThan(0);
  fireEvent.animationEnd(flight);
  expect(done).toHaveBeenCalledOnce();
});
it("keeps the existing local flight on phones", () => {
  viewport(false);
  const { container } = render(<DeliveryFlight sent={{ toName: "Otto" } as Gift} onComplete={vi.fn()} />);
  expect(container).toContainElement(screen.getByText("Delivery envelope"));
});
