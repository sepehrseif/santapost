/** Participant checks precede every privileged conversation read and write. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { exchangeDb as db, exchangeFailure } from "./exchange.server";
import { accountOf } from "./clubs.server";
import { publicProfileName } from "./club-rules";
import { avatarFromProfile } from "./avatar-rules";
import { friendActionInput } from "./friends-rules";
import { FRIENDS_COPY as C } from "@/content/friends";
const fail = (error: { message?: string; code?: string }) => ({
  ok: false as const,
  code:
    ["anonymous", "blocked", "forbidden", "limit", "verified"].find((code) =>
      error.message?.includes(code),
    ) ?? exchangeFailure(error).code,
});
export const myGiftFriends = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const actor = context.userId;
    const result = await db
      .from("gift_friendships")
      .select("*")
      .or(`a.eq.${actor},b.eq.${actor}`)
      .order("created_at", { ascending: false })
      .limit(100);
    if (result.error) return exchangeFailure(result.error);
    const threads = await Promise.all(
      (result.data ?? []).map(async (f) => {
        const peer = f.a === actor ? f.b : f.a;
        const blocked = f.blocked_a || f.blocked_b;
        const [{ data: profile }, account, messages] = await Promise.all([
          db.from("profiles").select("*").eq("id", peer).maybeSingle(),
          accountOf(peer),
          db
            .from("gift_messages")
            .select("id", { count: "exact", head: true })
            .eq("friendship_id", f.id)
            .neq("sender_id", actor)
            .gt("created_at", (f.a === actor ? f.read_a : f.read_b) ?? "1970-01-01T00:00:00Z"),
        ]);
        // Pending requests expose only the requester's chosen profile, never an anonymous recipient's identity.
        const mayShow = f.status === "accepted" || f.requester !== actor;
        return {
          id: f.id,
          giftId: f.gift_id,
          nickname: blocked
            ? C.them
            : mayShow
              ? publicProfileName(profile?.display_name, account?.email ?? null, C.them)
              : C.them,
          look: mayShow && !blocked ? avatarFromProfile(profile) : null,
          status: f.status,
          canAccept: f.requester !== actor && f.status === "pending" && !blocked,
          requestedByMe: f.requester === actor,
          blocked,
          unread: blocked ? 0 : (messages.count ?? 0),
        };
      }),
    );
    return { ok: true as const, threads };
  });
export const friendHistory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.strictObject({ threadId: z.uuid(), before: z.uuid().optional() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const f = await db
      .from("gift_friendships")
      .select("*")
      .eq("id", data.threadId)
      .or(`a.eq.${context.userId},b.eq.${context.userId}`)
      .maybeSingle();
    if (f.error) return exchangeFailure(f.error);
    if (!f.data || f.data.status !== "accepted") return { ok: false as const, code: "forbidden" };
    if (f.data.blocked_a || f.data.blocked_b) return { ok: false as const, code: "blocked" };
    let query = db
      .from("gift_messages")
      .select("id, body, sender_id, created_at")
      .eq("friendship_id", f.data.id);
    if (data.before) {
      const cursor = await db
        .from("gift_messages")
        .select("id, created_at")
        .eq("id", data.before)
        .eq("friendship_id", f.data.id)
        .maybeSingle();
      if (cursor.error || !cursor.data) return { ok: false as const, code: "forbidden" };
      query = query.or(
        `created_at.lt.${cursor.data.created_at},and(created_at.eq.${cursor.data.created_at},id.lt.${cursor.data.id})`,
      );
    }
    const messages = await query
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(100);
    if (messages.error) return exchangeFailure(messages.error);
    return {
      ok: true as const,
      messages: (messages.data ?? []).reverse().map((m) => ({
        id: m.id,
        body: m.body,
        mine: m.sender_id === context.userId,
        at: m.created_at,
      })),
    };
  });
export const actOnFriendship = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => friendActionInput.parse(input))
  .handler(async ({ data, context }) => {
    if (data.action === "report") {
      const thread = await db
        .from("gift_friendships")
        .select("id")
        .eq("id", data.threadId)
        .or(`a.eq.${context.userId},b.eq.${context.userId}`)
        .maybeSingle();
      if (thread.error || !thread.data) return { ok: false as const, code: "forbidden" };
      const report = await db
        .from("gift_reports")
        .upsert(
          { reporter: context.userId, friendship_id: data.threadId, reason: data.body },
          { onConflict: "reporter,friendship_id" },
        );
      return report.error
        ? exchangeFailure(report.error)
        : { ok: true as const, threadId: data.threadId };
    }
    const result = await db.rpc("gift_chat_action", {
      p_actor: context.userId,
      p_action: data.action,
      ...("giftId" in data ? { p_gift: data.giftId } : { p_thread: data.threadId }),
      ...("messageId" in data ? { p_message: data.messageId } : {}),
      ...("body" in data ? { p_body: data.body } : {}),
    });
    return result.error ? fail(result.error) : { ok: true as const, threadId: result.data };
  });

/** Badge counts don't need to fetch private profiles or message bodies. */
export const friendActivity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const actor = context.userId;
    const threads = await db
      .from("gift_friendships")
      .select("id, a, b, requester, status, read_a, read_b")
      .or(`a.eq.${actor},b.eq.${actor}`)
      .eq("blocked_a", false)
      .eq("blocked_b", false)
      .limit(100);
    if (threads.error) return exchangeFailure(threads.error);
    const rows = threads.data ?? [];
    const invitations = rows.filter((t) => t.status === "pending" && t.requester !== actor).length;
    const accepted = rows.filter((t) => t.status === "accepted");
    if (!accepted.length) return { ok: true as const, invitations, unread: 0 };
    const messages = await db
      .from("gift_messages")
      .select("friendship_id, created_at")
      .in(
        "friendship_id",
        accepted.map((t) => t.id),
      )
      .neq("sender_id", actor)
      .order("created_at", { ascending: false })
      .limit(1000);
    if (messages.error) return exchangeFailure(messages.error);
    const read = new Map(
      accepted.map((t) => [t.id, (t.a === actor ? t.read_a : t.read_b) ?? "1970-01-01T00:00:00Z"]),
    );
    const unread = (messages.data ?? []).filter(
      (m) => Date.parse(m.created_at) > Date.parse(read.get(m.friendship_id)!),
    ).length;
    return { ok: true as const, invitations, unread };
  });
