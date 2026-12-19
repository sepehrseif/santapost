/** Validate saved option ids without changing the approved portrait artwork. */
import { z } from "zod";
import { CHARACTER_OPTIONS, BACKDROPS, FACE_SHAPES, DEFAULT_LOOK, EXTRAS, GLASSES, HAIR_COLORS, HAIRS, HATS, JUMPERS, MOODS, SKINS, type AvatarLook } from "@/content/avatar";
import { cleanText } from "./club-rules";
const choices = { character: CHARACTER_OPTIONS, face: FACE_SHAPES, skin: SKINS, hair: HAIRS, hairColor: HAIR_COLORS, mood: MOODS, jumper: JUMPERS, hat: HATS, glasses: GLASSES, backdrop: BACKDROPS };
const option = (list: { id: string }[]) => z.string().max(40).refine((id) => list.some((x) => x.id === id), "Unknown portrait option");
export const avatarLookSchema = z.strictObject({
  character: option(CHARACTER_OPTIONS).optional(),
  face: option(FACE_SHAPES).optional(), skin: option(SKINS), hair: option(HAIRS), hairColor: option(HAIR_COLORS), mood: option(MOODS),
  jumper: option(JUMPERS), hat: option(HATS), glasses: option(GLASSES), backdrop: option(BACKDROPS),
  extras: z.array(option(EXTRAS)).max(EXTRAS.length).transform((ids) => [...new Set(ids)]),
});
export const portraitInput = z.strictObject({
  look: avatarLookSchema,
  name: z.string().max(80).transform(cleanText).pipe(z.string().min(1).max(40)),
  bio: z.string().max(480).transform(cleanText).pipe(z.string().max(240)),
});
export type PortraitInput = z.input<typeof portraitInput>;
/** Old/removed ids use the current default; malformed records keep the animal fallback. */
export function readAvatarLook(value: unknown): AvatarLook | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const saved = value as Record<string, unknown>;
  if (!Object.keys(choices).some((key) => typeof saved[key] === "string")) return null;
  const result: AvatarLook = { ...DEFAULT_LOOK, extras: [] as string[] };
  for (const [key, list] of Object.entries(choices)) {
    const k = key as keyof typeof choices;
    if (list.some((item) => item.id === saved[k])) result[k] = saved[k] as string;
  }
  result.extras = Array.isArray(saved["extras"]) ? [...new Set(saved["extras"].filter((id): id is string => typeof id === "string" && EXTRAS.some((x) => x.id === id)))] : [];
  return result;
}
export function avatarFromProfile(profile: unknown): AvatarLook | null {
  return profile && typeof profile === "object" && "avatar_look" in profile ? readAvatarLook(profile.avatar_look) : null;
}
