/** Local-only collectible stamp album preview, with explicitly invented progress. */
import { createFileRoute } from "@tanstack/react-router";
import { Album } from "@/components/design/Album";
import { Shell } from "@/components/Shell";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/album")({
  head: () => ({ meta: [...seo("Stamp album preview", "Design preview of collectible Christmas stamps and ink postmarks.").meta, { name: "robots", content: "noindex, nofollow" }] }),
  component: () => <Shell><Album /></Shell>,
});
