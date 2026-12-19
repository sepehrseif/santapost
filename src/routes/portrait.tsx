/** Connects Lovable's approved studio to the authenticated player's passport. */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SignInNeeded } from "@/components/Account";
import { Studio, type StudioSave } from "@/components/avatar/Studio";
import { Shell } from "@/components/Shell";
import { ACCOUNT_STUDIO_COPY as C, DEFAULT_LOOK } from "@/content/avatar";
import { avatarFromProfile, portraitInput } from "@/lib/avatar-rules";
import { actions, getState } from "@/game/store";
import { savePortrait } from "@/lib/portrait.functions";
import { seo } from "@/lib/seo";
import { useSession } from "@/lib/session";
import { profileQuery } from "@/services/account";
export const Route = createFileRoute("/portrait")({
  head: () => ({ meta: [...seo("My Christmas portrait", C.signInNote).meta, { name: "robots", content: "noindex" }] }),
  component: () => <Shell><AccountStudio /></Shell>,
});
function AccountStudio() {
  const { ready, user } = useSession();
  const cache = useQueryClient();
  const profile = useQuery({ ...profileQuery(user?.id ?? ""), enabled: !!user });
  if (!ready) return <p role="status">{C.loading}</p>;
  if (!user) return <SignInNeeded title={C.signIn} redirect="/portrait"><p>{C.signInNote}</p><Link to="/studio" className="link-ink">Try the sample studio</Link></SignInNeeded>;
  if (profile.isError) return <p role="alert">{C.error} <button className="link-ink" onClick={() => void profile.refetch()}>Try again</button></p>;
  if (!profile.data) return <p role="status">{C.loading}</p>;
  const p = profile.data;
  const save = async (value: StudioSave) => {
    const parsed = portraitInput.safeParse(value);
    if (!parsed.success) throw new Error(value.name.trim() ? C.error : C.nameRequired);
    let result: Awaited<ReturnType<typeof savePortrait>>;
    try { result = await savePortrait({ data: parsed.data }); } catch { throw new Error(C.error); }
    if (!result.ok) throw new Error(result.code === "setup" ? C.setup : C.error);
    const player = getState().player;
    if (player) actions.savePlayer({ ...player, name: parsed.data.name });
    await cache.invalidateQueries({ queryKey: ["profile", user.id] });
    await cache.invalidateQueries({ queryKey: ["club"] });
  };
  return <Studio key={user.id} initial={{ look: avatarFromProfile(p) ?? { ...DEFAULT_LOOK, character: p.avatar_id }, name: p.display_name, bio: p.bio }} onSave={save} passportNumber={p.id.slice(0, 6).toUpperCase()} />;
}
