/** Lets an organizer write and decorate a personal invitation. */
import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Art } from "@/components/Art";
import { PAPERS, POSTAGE, SEALS } from "@/content/christmas";
import { DEFAULT_INVITE } from "@/content/club";
import { attempt, copyText, inviteLink } from "@/lib/attempt";
import { fillLetter } from "@/lib/club-rules";
import { createInvitation } from "@/lib/invitations.functions";
import { play } from "@/lib/sound";
import { InviteLetter, type LetterStationery } from "./InviteLetter";

/** The link and joining code, with every way to hand them over. Shown once: only a hash of the link is kept. */
export function SharePanel({ link, name, clubName, joinCode, onDone }: { link: string; name: string; clubName: string; joinCode: string; onDone: () => void }) {
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  return (
    <div className="scallop p-5 sm:p-6" role="status">
      <h3 className="text-2xl font-black">{name}’s letter is sealed</h3>
      <p className="mt-1 text-sm">This private link opens only {name}’s letter. Send it yourself, by message or email. Keep it somewhere now: for safety the club cannot show it again, only make a fresh one.</p>
      <label htmlFor="share-link" className="type-label mt-4 block">Private invitation link</label>
      <input id="share-link" readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="field font-type mt-1 text-sm" />
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn btn-red btn-sm" onClick={() => void copyText(link, "Invitation link")}>Copy invitation link</button>
        {canShare ? <button type="button" className="btn btn-paper btn-sm" onClick={() => void navigator.share({ title: `An invitation to ${clubName}`, text: "Psst... someone has sent you a little Christmas magic.", url: link }).catch(() => undefined)}>Share...</button> : null}
        <button type="button" className="btn btn-paper btn-sm" onClick={() => void copyText(joinCode, "Joining code")}>Copy club code {joinCode}</button>
        <button type="button" className="link-ink text-sm" onClick={onDone}>Done</button>
      </div>
      <p className="text-muted-foreground mt-3 text-xs">The club code lets anyone join the club, but never shows a personal letter.</p>
    </div>
  );
}

export function InviteComposer({ clubId, clubName, joinCode, template, organizer, onClose }: { clubId: string; clubName: string; joinCode: string; template: string; organizer: string; onClose: () => void }) {
  const queryClient = useQueryClient();
  const create = useServerFn(createInvitation);
  const base = template.trim() || DEFAULT_INVITE;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [signature, setSignature] = useState(organizer);
  const [custom, setCustom] = useState<string | null>(null);
  const [stationery, setStationery] = useState<LetterStationery>({ paper: "cream", stamp: "st-helper", seal: "red" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ link: string; name: string } | null>(null);
  // Until the organizer edits the text, the letter follows the name and signature fields.
  const message = custom ?? fillLetter(base, name, signature);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const made = await attempt(() => create({ data: { clubId, recipientName: name, recipientEmail: email.trim() || null, message, signature, stationery } }));
    setBusy(false);
    if (!made) return;
    play("stamp");
    await queryClient.invalidateQueries({ queryKey: ["invitations", clubId] });
    setSent({ link: inviteLink(made.token), name: name.trim() });
    setName("");
    setEmail("");
    setCustom(null);
  };

  if (sent) return <SharePanel link={sent.link} name={sent.name} clubName={clubName} joinCode={joinCode} onDone={() => setSent(null)} />;

  return (
    <form onSubmit={(e) => void submit(e)} className="grid items-start gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="iv-name" className="type-label block">Who is it for?</label>
            <input id="iv-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} required className="field font-hand mt-1 text-2xl" />
          </div>
          <div>
            <label htmlFor="iv-signature" className="type-label block">Signed</label>
            <input id="iv-signature" value={signature} onChange={(e) => setSignature(e.target.value)} maxLength={40} required className="field font-hand mt-1 text-2xl" />
          </div>
        </div>
        <div>
          <label htmlFor="iv-email" className="type-label block">Their email · optional</label>
          <input id="iv-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} className="field mt-1" aria-describedby="iv-email-hint" />
          <p id="iv-email-hint" className="text-muted-foreground mt-1 text-xs">With an email, only the owner of that address can accept. The club does not send the email itself yet: you share the link.</p>
        </div>
        <div>
          <label htmlFor="iv-message" className="type-label block">Your letter</label>
          <textarea id="iv-message" value={message} onChange={(e) => setCustom(e.target.value)} maxLength={1200} rows={10} required className="field font-hand mt-1 text-xl leading-snug" />
          {custom !== null ? <button type="button" className="link-ink mt-1 text-xs" onClick={() => setCustom(null)}>Start again from the club’s letter</button> : null}
        </div>
        <div role="radiogroup" aria-label="Stationery">
          <p className="type-label">Stationery</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {PAPERS.map((p) => <button key={p.id} type="button" role="radio" aria-checked={stationery.paper === p.id} aria-label={p.label} data-sfx="paper" className="chip p-1.5" onClick={() => setStationery({ ...stationery, paper: p.id })}><span className="border-ink/30 block h-8 w-10 border" style={{ background: p.bg }} /></button>)}
          </div>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <div role="radiogroup" aria-label="Postage stamp">
            <p className="type-label">Stamp</p>
            <div className="mt-1 flex gap-2">
              {POSTAGE.map((p) => <button key={p.id} type="button" role="radio" aria-checked={stationery.stamp === p.id} aria-label={p.label} data-sfx="stamp" className="chip p-1" onClick={() => setStationery({ ...stationery, stamp: p.id })}><Art name={p.id} className="h-10 w-10 object-contain" /></button>)}
            </div>
          </div>
          <div role="radiogroup" aria-label="Wax seal">
            <p className="type-label">Wax seal</p>
            <div className="mt-1 flex gap-2">
              {SEALS.map((s) => <button key={s.id} type="button" role="radio" aria-checked={stationery.seal === s.id} aria-label={s.label} data-sfx="paper" className="chip p-2" onClick={() => setStationery({ ...stationery, seal: s.id })}><span className="border-ink/30 block h-7 w-7 rounded-full border" style={{ background: s.color }} /></button>)}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 pt-1">
          <button className="btn btn-red" data-sfx="none" disabled={busy}>{busy ? "Sealing..." : "Seal this letter"}</button>
          <button type="button" className="link-ink text-sm" onClick={onClose}>Not now</button>
        </div>
      </div>
      <div className="lg:sticky lg:top-4">
        <p className="type-label text-muted-foreground mb-2">Live preview · what {name.trim() || "your friend"} will unfold</p>
        <InviteLetter message={message} clubName={clubName} stationery={stationery} className="rotate-[0.6deg]" />
      </div>
    </form>
  );
}
