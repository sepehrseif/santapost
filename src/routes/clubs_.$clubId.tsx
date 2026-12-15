/** Shows one real club and its membership and organizer controls. */
import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { gameToast as toast } from "@/components/GameToaster";
import { SignInNeeded } from "@/components/Account";
import { MatchingDesk } from "@/components/club/MatchingDesk";
import { Art } from "@/components/Art";
import { PlayerPortrait } from "@/components/avatar/PlayerPortrait";
import { avatarFromProfile } from "@/lib/avatar-rules";
import { ClubForm, fromClub } from "@/components/club/ClubForm";
import { InviteComposer, SharePanel } from "@/components/club/InviteComposer";
import { Says, Shell } from "@/components/Shell";
import { GIFT_LABELS, SENDER_LABELS, STATUS_LABELS, trouble } from "@/content/club";
import { attempt, copyText, inviteLink } from "@/lib/attempt";
import { inviteState, isEditable } from "@/lib/club-rules";
import type { ClubInput } from "@/lib/club-schemas";
import { leaveClub, removeMember, renameSelf, setRegistration, updateClub } from "@/lib/clubs.functions";
import { refreshInvitation, revokeInvitation } from "@/lib/invitations.functions";
import { seo } from "@/lib/seo";
import { useSession } from "@/lib/session";
import { clubQuery, invitationsQuery } from "@/services/account";

export const Route = createFileRoute("/clubs_/$clubId")({
  head: () => ({ meta: [...seo("Club house", "A private Secret Santa club.").meta, { name: "robots", content: "noindex" }] }),
  component: () => <Shell><ClubPage /></Shell>,
});

const when = (iso: string | null, timeZone: string) => {
  if (!iso) return "Not set yet";
  try {
    return `${new Date(iso).toLocaleString("en-GB", { timeZone, weekday: "short", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })} (${timeZone.replaceAll("_", " ")})`;
  } catch {
    return new Date(iso).toLocaleString("en-GB");
  }
};
const money = (budget: number | null, currency: string) => (budget === null ? "No set budget" : new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 2 }).format(budget));

const INVITE_LABELS: Record<string, string> = { open: "Waiting for an answer", accepted: "Said yes", declined: "Said maybe next Christmas", revoked: "Called back", expired: "Gone back to the North Pole" };

function ClubPage() {
  const { clubId } = Route.useParams();
  const { ready, user } = useSession();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const club = useQuery({ ...clubQuery(clubId), enabled: !!user });
  const [panel, setPanel] = useState<"none" | "invite" | "edit">("none");
  const [busy, setBusy] = useState(false);
  const update = useServerFn(updateClub);
  const registration = useServerFn(setRegistration);
  const leave = useServerFn(leaveClub);
  const remove = useServerFn(removeMember);

  if (!ready) return <div className="min-h-[50svh]" role="status" aria-label="Loading" />;
  if (!user) return <SignInNeeded title="This house is for members" redirect={`/clubs/${clubId}`}><p>Sign in to step inside.</p></SignInNeeded>;
  if (club.isPending) return <div className="py-16 text-center" role="status"><Art name="reindeer" className="anim-jiggle mx-auto w-28" /><p className="font-hand mt-3 text-2xl">Finding the right door...</p></div>;
  const c = club.data;
  if (club.isError || !c) {
    return (
      <div className="py-10">
        <Says who="house"><p className="font-display text-xl font-bold">This house is not on your street.</p><p className="mt-1 text-sm">It may have closed, or you may not be a member of it.</p></Says>
        <Link to="/clubs" className="btn btn-paper btn-sm">Back to my clubs</Link>
      </div>
    );
  }

  const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: ["club", clubId] }), queryClient.invalidateQueries({ queryKey: ["clubs"] })]);
  const members = c.club_members.filter((m) => m.membership_status === "active").sort((a, b) => (a.role === "organizer" ? -1 : b.role === "organizer" ? 1 : a.joined_at.localeCompare(b.joined_at)));
  const me = members.find((m) => m.user_id === user.id);
  const organizer = members.find((m) => m.role === "organizer");
  const iOrganize = c.organizer_id === user.id;
  const editable = isEditable(c.status);
  const identity = (c.identity_settings ?? {}) as Record<string, unknown>;

  const save = async (input: ClubInput) => {
    setBusy(true);
    const ok = await attempt(() => update({ data: { clubId, club: input } }));
    setBusy(false);
    if (!ok) return;
    await refresh();
    setPanel("none");
    toast("Club details saved. Members have been told.");
  };
  const toggleDoor = async () => {
    if (await attempt(() => registration({ data: { clubId, open: c.status !== "open" } }))) await refresh();
  };
  const leaveNow = async () => {
    if (!window.confirm(`Leave ${c.name}? You can come back with the club code while the door is open.`)) return;
    if (!(await attempt(() => leave({ data: { clubId } })))) return;
    await queryClient.invalidateQueries({ queryKey: ["clubs"] });
    toast(`You left ${c.name}.`);
    void navigate({ to: "/clubs" });
  };
  const removeNow = async (memberId: string, name: string) => {
    if (!window.confirm(`Take ${name} off the list?`)) return;
    if (await attempt(() => remove({ data: { clubId, memberId } }))) await refresh();
  };

  return (
    <div>
      <Link to="/clubs" className="link-ink text-sm">Back to clubs</Link>
      <section className="scallop mt-4 p-5 sm:p-7" aria-label={c.name}>
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
          <Art name={c.emblem} className="h-16 w-16 object-contain sm:h-20 sm:w-20" />
          <div className="min-w-0">
            <p className="type-label text-orange">{STATUS_LABELS[c.status] ?? c.status} · {iOrganize ? "you organize this club" : `organized by ${organizer?.display_name ?? "a friend"}`}</p>
            <h1 className="text-4xl leading-none font-black break-words sm:text-5xl">{c.name}</h1>
          </div>
        </div>
        {c.description ? <p className="font-hand mt-4 text-2xl leading-tight">{c.description}</p> : null}
        <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <div><dt className="type-label text-muted-foreground">Gifts</dt><dd>{GIFT_LABELS[c.gift_type] ?? c.gift_type}</dd></div>
          <div><dt className="type-label text-muted-foreground">Budget</dt><dd>{money(c.budget, c.currency)}</dd></div>
          <div><dt className="type-label text-muted-foreground">Join by</dt><dd>{when(c.join_deadline, c.timezone)}</dd></div>
          <div><dt className="type-label text-muted-foreground">Gift exchange</dt><dd>{when(c.exchange_date, c.timezone)}</dd></div>
          <div className="sm:col-span-2"><dt className="type-label text-muted-foreground">The mystery</dt><dd>{SENDER_LABELS[typeof identity["senders"] === "string" ? identity["senders"] : "secret"]}{identity["guessing"] === true ? " · guessing allowed" : ""}</dd></div>
        </dl>
        {c.status === "open" ? (
          <p className="border-ink/25 mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-dashed pt-4 text-sm">
            <span className="type-label">Club code</span>
            <button type="button" className="bg-background border-ink font-type border px-2 py-0.5 text-lg tracking-[0.250em]" aria-label={`Copy club code ${c.join_code}`} onClick={() => void copyText(c.join_code, "Club code")}>{c.join_code}</button>
            <span className="text-muted-foreground">Anyone with this code can move in while the door is open.</span>
          </p>
        ) : null}
      </section>

      <section className="mt-9" aria-label="Members">
        <h2 className="text-3xl font-black">Who lives here <span className="type-label text-muted-foreground align-middle">· {members.length}</span></h2>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-6">
          {members.map((m, i) => (
            <li key={m.id} className="w-24 text-center">
              <div className={`stamp-edge ${m.role === "organizer" ? "bg-primary" : "bg-pine"} ${i % 2 ? "rotate-2" : "-rotate-2"}`}><PlayerPortrait look={avatarFromProfile(m.profiles)} fallback={m.profiles?.avatar_id ?? "av-fox"} className="bg-paper w-full" /></div>
              <p className="font-display mt-2 leading-tight font-bold break-words">{m.display_name}{m.user_id === user.id ? " (you)" : ""}</p>
              <p className="type-label text-muted-foreground">{m.role === "organizer" ? "organizer" : "member"}</p>
              {iOrganize && editable && m.role !== "organizer" ? <button type="button" className="link-ink text-xs" onClick={() => void removeNow(m.id, m.display_name)}>Remove</button> : null}
            </li>
          ))}
        </ul>
        {members.length < 3 ? <p className="mt-4 max-w-xl text-sm">Heads up: with fewer than three people there is no mystery about who sent what.</p> : null}
        <MatchingDesk clubId={clubId} organizer={iOrganize} status={c.status} />
      </section>

      {me && !iOrganize ? <MyPlace clubId={clubId} name={me.display_name} canLeave={editable} onSaved={refresh} onLeave={() => void leaveNow()} /> : null}

      {iOrganize ? (
        <section className="border-ink/25 mt-10 border-t border-dashed pt-7" aria-label="Organizer’s desk">
          <h2 className="text-3xl font-black">Organizer’s desk</h2>
          {editable ? (
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" className="btn btn-red btn-sm" aria-expanded={panel === "invite"} disabled={c.status !== "open"} onClick={() => setPanel(panel === "invite" ? "none" : "invite")}>Write an invitation</button>
              <button type="button" className="btn btn-paper btn-sm" aria-expanded={panel === "edit"} onClick={() => setPanel(panel === "edit" ? "none" : "edit")}>Edit club details</button>
              <button type="button" className="btn btn-paper btn-sm" onClick={() => void toggleDoor()}>{c.status === "open" ? "Close registration" : "Reopen registration"}</button>
            </div>
          ) : <p className="mt-2">{trouble("locked")}</p>}
          {c.status === "closed" ? <p className="mt-3 text-sm">The door is closed: no new members or invitations until you reopen it.</p> : null}
          {panel === "invite" && c.status === "open" ? (
            <div className="mt-6"><InviteComposer clubId={clubId} clubName={c.name} joinCode={c.join_code} template={c.invitation_letter} organizer={me?.display_name ?? ""} onClose={() => setPanel("none")} /></div>
          ) : null}
          {panel === "edit" && editable ? (
            <div className="mt-6 max-w-3xl"><ClubForm initial={fromClub(c, me?.display_name ?? "")} submitLabel="Save club details" busy={busy} onSubmit={(input) => void save(input)} /></div>
          ) : null}
          <Invitations clubId={clubId} clubName={c.name} joinCode={c.join_code} />
        </section>
      ) : null}
    </div>
  );
}

function MyPlace({ clubId, name, canLeave, onSaved, onLeave }: { clubId: string; name: string; canLeave: boolean; onSaved: () => Promise<unknown>; onLeave: () => void }) {
  const rename = useServerFn(renameSelf);
  const [value, setValue] = useState(name);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!(await attempt(() => rename({ data: { clubId, displayName: value } })))) return;
    await onSaved();
    toast("Name tag updated.");
  };
  return (
    <section className="border-ink/25 mt-10 border-t border-dashed pt-7" aria-label="Your place in this club">
      <h2 className="text-3xl font-black">Your place</h2>
      <form onSubmit={(e) => void submit(e)} className="mt-3 flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-56 sm:max-w-xs">
          <label htmlFor="my-name" className="type-label block">Your name in this club</label>
          <input id="my-name" value={value} onChange={(e) => setValue(e.target.value)} maxLength={40} required className="field font-hand mt-1 text-2xl" />
        </div>
        <button className="btn btn-paper btn-sm" disabled={!value.trim() || value.trim() === name}>Save</button>
      </form>
      {canLeave ? <button type="button" className="link-ink mt-5 text-sm" onClick={onLeave}>Leave this club</button> : <p className="mt-4 text-sm">{trouble("locked")}</p>}
    </section>
  );
}

function Invitations({ clubId, clubName, joinCode }: { clubId: string; clubName: string; joinCode: string }) {
  const queryClient = useQueryClient();
  const list = useQuery(invitationsQuery(clubId));
  const renew = useServerFn(refreshInvitation);
  const revoke = useServerFn(revokeInvitation);
  const [fresh, setFresh] = useState<{ link: string; name: string } | null>(null);
  const now = new Date();
  const again = () => queryClient.invalidateQueries({ queryKey: ["invitations", clubId] });

  return (
    <div className="mt-9">
      <h3 className="text-2xl font-black">Letters you have sent</h3>
      {fresh ? <div className="mt-4"><SharePanel link={fresh.link} name={fresh.name} clubName={clubName} joinCode={joinCode} onDone={() => setFresh(null)} /></div> : null}
      {list.isError ? <p role="alert" className="mt-2">{trouble("error")}</p> : null}
      {list.data?.length === 0 ? <p className="font-hand mt-2 text-2xl">No letters yet. Write the first one above.</p> : null}
      <ul className="mt-4 grid gap-4 md:grid-cols-2">
        {(list.data ?? []).map((inv) => {
          const state = inviteState(inv.status, inv.expires_at, now);
          return (
            <li key={inv.id} className="paper-sheet relative overflow-hidden">
              <div className="airmail h-1.5" aria-hidden="true" />
              <div className="px-4 pt-3 pb-4">
                <p className="type-label text-orange">{INVITE_LABELS[state]}{state === "open" && inv.opened_at ? " · envelope opened" : ""}</p>
                <p className="font-hand text-3xl leading-tight break-words">{inv.recipient_name}</p>
                {inv.recipient_email ? <p className="text-muted-foreground truncate text-sm">{inv.recipient_email}</p> : <p className="text-muted-foreground text-sm">Anyone holding the link can accept</p>}
                <p className="type-label text-muted-foreground mt-1">Written {new Date(inv.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}{state === "open" ? ` · good until ${new Date(inv.expires_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ""}</p>
                {state === "open" || state === "expired" ? (
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                    {inv.status === "pending" ? (
                      <button type="button" className="link-ink" onClick={async () => { const r = await attempt(() => renew({ data: { id: inv.id } })); if (r) { setFresh({ link: inviteLink(r.token), name: inv.recipient_name }); await again(); } }}>Make a fresh link</button>
                    ) : null}
                    {state === "open" ? (
                      <button type="button" className="link-ink" onClick={async () => { if (!window.confirm(`Call back ${inv.recipient_name}’s letter? Their link will stop working.`)) return; if (await attempt(() => revoke({ data: { id: inv.id } }))) await again(); }}>Revoke</button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-muted-foreground mt-4 max-w-xl text-xs">Making a fresh link replaces the old one, which stops working. That is also how to send a letter again.</p>
    </div>
  );
}
