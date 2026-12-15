import { beforeEach, expect, it, vi } from "vitest";
const db = vi.hoisted(() => ({ name: "secret.person", failUpdate: false, writes: [] as { table: string; op: string; value: unknown; filters: unknown[] }[] }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {
  auth: { admin: { getUserById: async () => ({ data: { user: { id: "actor", email: "secret.person@example.invalid", email_confirmed_at: "2026-12-15" } }, error: null }) } },
  from(table: string) {
    let op = "select", value: unknown; const filters: unknown[] = [];
    const result = () => {
      if (op !== "select") db.writes.push({ table, op, value, filters });
      if (table === "profiles" && op === "select") return { data: { display_name: db.name }, error: null };
      if (table === "profiles" && op === "update") {
        if (db.failUpdate) return { data: null, error: { message: "unavailable" } };
        db.name = (value as { display_name: string }).display_name;
        return { data: { id: "actor" }, error: null };
      }
      return { data: null, error: null, count: 0 };
    };
    const q = {
      select: () => q, eq: (key: string, val: unknown) => { filters.push([key, val]); return q; },
      update: (val: unknown) => { op = "update"; value = val; return q; },
      insert: (val: unknown) => { op = "insert"; value = val; return q; },
      maybeSingle: async () => result(),
      then: (resolve: (v: unknown) => unknown) => Promise.resolve(result()).then(resolve),
    }; return q;
  },
} }));
import { addMember, ensurePublicProfileName } from "@/lib/clubs.server";
beforeEach(() => { db.name = "secret.person"; db.failUpdate = false; db.writes.length = 0; });
it("repairs an email-derived profile before exposing it through a new membership", async () => {
  expect(await addMember({ id: "club", status: "open", join_deadline: null }, "actor")).toEqual({ ok: true, already: false });
  expect(db.writes[1]).toMatchObject({ table: "profiles", op: "update", value: { display_name: "A mystery Santa" }, filters: [["id", "actor"], ["display_name", "secret.person"]] });
  expect(db.writes.at(-1)).toMatchObject({ table: "club_members", op: "insert", value: { user_id: "actor", display_name: "A mystery Santa" } });
});
it("refuses to create a membership if the private default could not be repaired", async () => {
  db.failUpdate = true;
  expect(await addMember({ id: "club", status: "open", join_deadline: null }, "actor")).toEqual({ ok: false, code: "error" });
  expect(db.writes.some((w) => w.op === "insert")).toBe(false);
});
it("preserves a public nickname while sanitizing an inherited organizer default", async () => {
  db.name = "Winter Fox";
  expect(await ensurePublicProfileName("actor", "secret.person")).toEqual({ ok: true, name: "A mystery Santa" });
  expect(db.writes).toEqual([]);
});
