/** Shared account portrait, with existing animal illustrations as a compatible fallback. */
import { readAvatarLook } from "@/lib/avatar-rules";
import { Portrait } from "./Portrait";
import { Art } from "../Art";
export function PlayerPortrait({ look, fallback = "av-fox", label = "Portrait", className = "" }: { look?: unknown; fallback?: string; label?: string; className?: string }) {
  const parsed = readAvatarLook(look);
  return parsed ? <Portrait look={parsed} title={label} className={className} /> : <Art name={fallback} alt={label} className={className} />;
}
