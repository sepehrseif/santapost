/** Privileged exchange reads. Each exported operation requires a checked actor identity. */
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { AppDatabase } from "@/services/app-database";
import type { AccountGiftRow } from "@/services/exchange-types";
import type { Gift } from "@/game/types";
import { AUTH_COPY } from "@/content/club";
import { publicProfileName } from "./club-rules";
import { GIFT_PREVIEW_COPY, postcardPicture } from "@/content/wrapping";
import { avatarFromProfile, readAvatarLook } from "./avatar-rules";
import { parcelSchema } from "./exchange-rules";
export const exchangeDb = supabaseAdmin as unknown as SupabaseClient<AppDatabase>;
export function exchangeFailure(error?: { code?: string; message?: string } | null) {
  const message = error?.message ?? "";
  return {
    ok: false as const,
    code:
      error?.code === "42P01" || error?.code === "PGRST202" || error?.code === "PGRST205"
        ? "setup"
        : (["unavailable", "expired", "limit", "forbidden"].find((c) => message.includes(c)) ??
          "error"),
  };
}
export function projectGift(row: AccountGiftRow, actor: string): Gift {
  const parcel = parcelSchema.parse(row.payload);
  const outgoing = row.sender_id === actor;
  const reveal =
    outgoing ||
    row.reveal_sender === "open" ||
    (row.reveal_sender === "reveal_after" && !!row.opened_at);
  return {
    recipientOpenedAt: row.opened_at,
    id: row.id,
    kind: parcel.card === "airmail" ? "letter" : "postcard",
    tone: "sweet",
    title:
      parcel.title?.trim() ||
      GIFT_PREVIEW_COPY.previewTitle,
    message: parcel.message,
    design: {
      template: postcardPicture(parcel).id,
      paper: parcel.cardBackground ?? "frost",
      font: "hand",
      stamp: parcel.postage ?? "st-collector",
      stickers: [],
      border: parcel.cardBorder ?? (parcel.card === "airmail" ? "airmail" : "none"),
    },
    wrap: { paper: "stripes", ribbon: "red", tag: "For you", seal: "red", sticker: null },
    parcel,
    senderLook: reveal ? readAvatarLook(row.sender_look) : null,
    fromName: reveal ? row.sender_name : "A mystery Santa",
    toName: outgoing ? "Your secret recipient" : "You",
    direction: outgoing ? "out" : "in",
    source: "club",
    simulated: false,
    createdAt: row.created_at,
    number: parseInt(row.id.replaceAll("-", "").slice(0, 7), 16),
    ornament:
      parcel.ornament ??
      (parcel.card === "postcard"
        ? "orn-cabin"
        : parcel.card === "airmail"
          ? "orn-envelope"
          : "orn-star"),
    openedAt: outgoing ? row.created_at : row.opened_at,
    pos: null,
    reactions: row.reactions,
    thankYou: row.thank_you,
  };
}
export async function ownedGifts(actor: string) {
  const result = await exchangeDb
    .from("account_gifts")
    .select("*")
    .or(`sender_id.eq.${actor},recipient_id.eq.${actor}`)
    .order("created_at", { ascending: false })
    .limit(1000);
  return { gifts: result.data?.map((row) => projectGift(row, actor)) ?? [], error: result.error };
}
export async function senderSnapshot(actor: string, email: string | null) {
  const { data } = await exchangeDb.from("profiles").select("*").eq("id", actor).single();
  return {
    name: publicProfileName(data?.display_name, email, AUTH_COPY.publicName),
    look: avatarFromProfile(data),
  };
}
