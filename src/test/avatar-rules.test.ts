import { describe, expect, it } from "vitest";
import { DEFAULT_LOOK } from "@/content/avatar";
import { avatarLookSchema, portraitInput, readAvatarLook } from "@/lib/avatar-rules";
describe("account portrait validation", () => {
  it("rejects unknown options and caller-supplied owner ids", () => {
    expect(avatarLookSchema.safeParse({ ...DEFAULT_LOOK, hat: "not-an-option" }).success).toBe(false);
    expect(portraitInput.safeParse({ look: DEFAULT_LOOK, name: "Ada", bio: "", userId: "someone-else" }).success).toBe(false);
  });
  it("deduplicates accessories and preserves optional empty biographies", () => {
    const result = portraitInput.parse({ look: { ...DEFAULT_LOOK, extras: ["bow", "bow"] }, name: " Ada ", bio: "" });
    expect(result.look.extras).toEqual(["bow"]); expect(result.name).toBe("Ada"); expect(result.bio).toBe("");
  });
  it("reads old portraits with missing or retired option ids safely", () => {
    expect(readAvatarLook(null)).toBeNull();
    expect(readAvatarLook({})).toBeNull();
    const saved = readAvatarLook({ ...DEFAULT_LOOK, hat: "retired", backdrop: undefined, extras: ["bow", "unknown", "bow"] });
    expect(saved?.hat).toBe(DEFAULT_LOOK.hat); expect(saved?.backdrop).toBe(DEFAULT_LOOK.backdrop); expect(saved?.extras).toEqual(["bow"]);
  });
});

it("accepts and reloads new portrait options without requiring a new field on old saved looks", () => {
  const old = { ...DEFAULT_LOOK }; delete old.face;
  expect(avatarLookSchema.safeParse(old).success).toBe(true);
  expect(readAvatarLook(old)?.face).toBe("soft");
  for (const hair of ["quiff", "buzz", "shortcurls", "sidepart"]) {
    const look = { ...DEFAULT_LOOK, face: "angular", hair, extras: ["stubble"] };
    expect(avatarLookSchema.safeParse(look).success).toBe(true);
    expect(readAvatarLook(JSON.parse(JSON.stringify(look)))).toEqual(look);
  }
  expect(avatarLookSchema.safeParse({ ...DEFAULT_LOOK, face: "unknown" }).success).toBe(false);
});
