import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DEFAULT_LOOK } from "@/content/avatar";
import { Portrait } from "@/components/avatar/Portrait";
vi.mock("@/components/Art", () => ({ Art: ({ name }: { name: string }) => <img alt={name} /> }));
afterEach(cleanup);
it.each([undefined, "av-fairy-ink", "av-fairy-sketch"])("covers a tinted frame when plain paper is chosen for %s", (character) => {
  const { container } = render(<div style={{ background: "skyblue" }}><Portrait look={{ ...DEFAULT_LOOK, ...(character ? { character } : {}), backdrop: "plain" }} /></div>);
  const paper = container.querySelector('rect[fill="var(--paper)"]');
  expect(paper).toBeInTheDocument();
  expect(paper).toHaveAttribute("width", "220");
  expect(paper).toHaveAttribute("height", "260");
});
it("replaces plain paper with the selected snowy background", () => {
  const { container } = render(<Portrait look={{ ...DEFAULT_LOOK, character: "av-fairy-sketch", backdrop: "snow" }} />);
  expect(container.querySelector('rect[fill="var(--paper)"]')).not.toBeInTheDocument();
  expect(container.querySelector('svg > g > rect')).toHaveAttribute("fill", "#CFDFE6");
});
