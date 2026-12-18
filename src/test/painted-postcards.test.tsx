import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DEFAULT_WRAP, POSTCARD_PICTURES } from "@/content/wrapping";
import { parcelSchema } from "@/lib/exchange-rules";
import { PostcardFront, type CardLike } from "@/components/Postcard";
vi.mock("@/components/Art", () => ({ Art: ({ name }: { name: string }) => <img alt={name} /> }));
afterEach(cleanup);
const card: CardLike = {
  title: "Christmas wishes",
  message: "Hello",
  design: {
    template: "house",
    paper: "frost",
    font: "hand",
    stamp: "st-collector",
    stickers: [],
    border: "none",
  },
  fromName: "Santa",
  toName: "You",
  createdAt: "2026-12-18T00:00:00Z",
  number: 1,
  simulated: false,
  source: "club",
  parcel: DEFAULT_WRAP,
};
it("uses full painted scenes for every postcard choice, including the three new designs", () => {
  const view = render(<PostcardFront card={card} />);
  for (const picture of POSTCARD_PICTURES) {
    const parcel = parcelSchema.parse({ ...DEFAULT_WRAP, illustration: picture.id });
    view.rerender(<PostcardFront card={{ ...card, parcel }} />);
    expect(screen.getByAltText(picture.art)).toBeVisible();
  }
  expect(POSTCARD_PICTURES).toHaveLength(11);
  expect(parcelSchema.safeParse({ ...DEFAULT_WRAP, illustration: "arbitrary-file" }).success).toBe(
    false,
  );
});
it("replaces the old tiny stationery vignette with a full scene without changing old saved formats", () => {
  render(<PostcardFront card={card} />);
  expect(screen.getByAltText("card-tree")).toBeVisible();
  expect(screen.queryByAltText("sv-candles")).not.toBeInTheDocument();
});

it("renders selected paper colours and designs and rejects unknown background choices", () => {
  const view = render(
    <PostcardFront
      card={{
        ...card,
        parcel: { ...DEFAULT_WRAP, cardBackground: "forest", cardPattern: "plain" },
      }}
    />,
  );
  const paper = view.container.querySelector(".relative.h-full") as HTMLElement;
  expect(paper).toHaveStyle({ background: "var(--forest)", color: "var(--background)" });
  expect(view.container.querySelector(".speckle")).toBeNull();
  view.rerender(
    <PostcardFront card={{ ...card, parcel: { ...DEFAULT_WRAP, cardPattern: "stars" } }} />,
  );
  expect(view.container.querySelector("svg pattern")).not.toBeNull();
  for (const key of ["cardBackground", "cardPattern", "cardBorder"])
    expect(parcelSchema.safeParse({ ...DEFAULT_WRAP, [key]: "unknown" }).success).toBe(false);
});
