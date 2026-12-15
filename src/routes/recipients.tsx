/** Design preview of choosing a mystery recipient. Isolated for review: reads and saves nothing. */
import { createFileRoute } from "@tanstack/react-router";
import { Recipients } from "@/components/design/Recipients";
import { Shell } from "@/components/Shell";
import { seo } from "@/lib/seo";
export const Route = createFileRoute("/recipients")({
  head: () => ({ meta: [...seo("Mystery recipients preview", "Design preview of choosing a mystery recipient in Santa's Surprise Club.").meta, { name: "robots", content: "noindex, nofollow" }] }),
  component: () => <Shell><Recipients /></Shell>,
});
