/** Friendship starts with deliberate identity consent, never by opening a gift alone. */
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { FRIENDS_COPY as C, friendProblem } from "@/content/friends";
import { actOnFriendship } from "@/lib/friends.functions";
export function ChatInvitation({ giftId }: { giftId: string }) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const cache = useQueryClient();
  const invite = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await actOnFriendship({ data: { action: "request", giftId, consent: true } });
      setStatus(result.ok ? C.requested : friendProblem(result.code));
      if (result.ok) {
        setConfirm(false);
        await cache.invalidateQueries({ queryKey: ["gift-friends"] });
      }
    } catch {
      setStatus(C.error);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="paper-sheet border-primary/30 my-5 border-2 border-dashed p-5">
      <h2 className="font-display text-primary text-xl font-bold">{C.invitationTitle}</h2>
      <p className="mt-2 text-sm">{C.invitationLead}</p>
      <button className="btn btn-green mt-4" disabled={busy} onClick={() => setConfirm(true)}>
        {C.invite}
      </button>
      {confirm ? (
        <div className="mt-3">
          <p className="text-sm">{C.consent}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button className="btn btn-green btn-sm" disabled={busy} onClick={() => void invite()}>
              {C.request}
            </button>
            <button className="link-ink text-sm" disabled={busy} onClick={() => setConfirm(false)}>
              {C.cancel}
            </button>
          </div>
        </div>
      ) : null}
      <p role="status" className="mt-3 text-sm">
        {status}
      </p>
      <Link to="/friends" className="link-ink mt-2 inline-block text-sm">
        {C.open}
      </Link>
    </section>
  );
}
