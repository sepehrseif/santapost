/** Finds an illustration by name so screens can share the same artwork. */
import type { ImgHTMLAttributes } from "react";

const files = import.meta.glob<string>("../assets/art/*.webp", { eager: true, import: "default" });
const ART: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) {
  const name = path.split("/").pop()?.replace(".webp", "");
  if (name) ART[name] = url;
}

/** One illustration from the club's art folder. Decorative unless `alt` is given. */
export function Art({ name, alt = "", ...rest }: { name: string; alt?: string } & ImgHTMLAttributes<HTMLImageElement>) {
  return <img src={ART[name]} alt={alt} draggable={false} {...rest} />;
}
