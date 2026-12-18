/** Painted shop stamps share the approved album's perforated paper frame. */
import { Art } from "@/components/Art";
import { CollectStamp } from "@/components/design/Stamps";
import { MARKET_COPY } from "@/content/market";

export function PostageArt({ name, className = "" }: { name: string; className?: string }) {
  return name.startsWith("sv-") ? (
    <CollectStamp art={name} value="" office={MARKET_COPY.office} className={className} />
  ) : (
    <Art name={name} className={className} />
  );
}
