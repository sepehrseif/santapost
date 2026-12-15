/** Design preview of the portrait studio. Isolated for review: reads and saves nothing. */
import { createFileRoute } from "@tanstack/react-router";
import { Studio } from "@/components/avatar/Studio";
import { Shell } from "@/components/Shell";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/studio")({
  head: () => ({ meta: [...seo("Portrait studio preview", "Design preview of the Santa's Surprise Club portrait studio.").meta, { name: "robots", content: "noindex, nofollow" }] }),
  component: () => <Shell><Studio /></Shell>,
});
