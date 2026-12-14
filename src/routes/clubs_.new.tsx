/** Lets a signed-in player create a real club. */
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { SignInNeeded } from "@/components/Account";
import { ClubForm, emptyClub } from "@/components/club/ClubForm";
import { Shell } from "@/components/Shell";
import { attempt } from "@/lib/attempt";
import type { ClubInput } from "@/lib/club-schemas";
import { createClub } from "@/lib/clubs.functions";
import { play } from "@/lib/sound";
import { seo } from "@/lib/seo";
import { useSession } from "@/lib/session";
import { profileQuery } from "@/services/account";

export const Route = createFileRoute("/clubs_/new")({
  head: () => ({ meta: [...seo("Build a club", "Create a private Secret Santa club: name, gifts, budget, dates and your invitation letter.").meta, { name: "robots", content: "noindex" }] }),
  component: () => <Shell><NewClub /></Shell>,
});

function NewClub() {
  const { ready, user } = useSession();
  const profile = useQuery({ ...profileQuery(user?.id ?? ""), enabled: !!user });
  const create = useServerFn(createClub);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  if (!ready) return <div className="min-h-[50svh]" role="status" aria-label="Loading" />;
  if (!user) return <SignInNeeded title="A house needs a keeper" redirect="/clubs/new"><p>Sign in to build a real club your friends can join from their own devices.</p></SignInNeeded>;
  if (profile.isPending) return <div className="min-h-[50svh]" role="status" aria-label="Loading" />;

  const submit = async (club: ClubInput) => {
    setBusy(true);
    const made = await attempt(() => create({ data: club }));
    setBusy(false);
    if (!made) return;
    play("bell");
    await queryClient.invalidateQueries({ queryKey: ["clubs"] });
    void navigate({ to: "/clubs/$clubId", params: { clubId: made.clubId } });
  };
  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/clubs" className="link-ink text-sm">Back to clubs</Link>
      <p className="type-label text-orange mt-4">Private Secret Santa</p>
      <h1 className="text-4xl leading-none font-black sm:text-6xl">Build a new house</h1>
      <p className="mt-3 mb-7 max-w-xl">You become its first member. Everything here can still change until names are drawn.</p>
      <ClubForm initial={emptyClub(profile.data?.display_name ?? "")} submitLabel="Create my club" busy={busy} onSubmit={(club) => void submit(club)} />
    </div>
  );
}
