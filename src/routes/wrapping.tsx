/** Local-only wrapping-table design preview; no gifts are saved or delivered. */
import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { WrappingTable } from "@/components/design/WrappingTable";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/wrapping")({
  head: () => ({ meta: [...seo("Wrapping table preview", "A local-only design preview of Christmas gift wrapping.").meta, { name: "robots", content: "noindex, nofollow" }] }),
  component: () => <Shell><WrappingTable /></Shell>,
});
