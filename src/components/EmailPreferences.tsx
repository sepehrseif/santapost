/** The option is available even before sender setup, with truthful readiness next to it. */
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { EMAIL_PREFERENCE as C } from "@/content/email";
import { useSession } from "@/lib/session";
import { preferencesQuery } from "@/services/account";
import { giftEmailReadiness, setGiftEmailPreference } from "@/lib/email-preferences.functions";
export function EmailPreferences() {
  const { user } = useSession();
  const cache = useQueryClient();
  const prefs = useQuery({ ...preferencesQuery(user?.id ?? ""), enabled: !!user });
  const mail = useQuery({
    queryKey: ["email-readiness", user?.id],
    queryFn: () => giftEmailReadiness(),
    enabled: !!user,
  });
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const update = async (enabled: boolean) => {
    if (!user || busy) return;
    setBusy(true);
    setStatus("");
    try {
      const result = await setGiftEmailPreference({ data: { enabled } });
      if (!result.ok) setStatus(C.error);
      else {
        await cache.invalidateQueries({ queryKey: ["preferences", user.id] });
        setStatus(C.saved);
      }
    } catch {
      setStatus(C.error);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="paper-sheet p-4">
      <label className="flex items-start gap-4">
        <input
          type="checkbox"
          role="switch"
          className="accent-primary mt-1 h-6 w-6 shrink-0"
          checked={!!prefs.data?.email_notifications}
          disabled={!user || !prefs.data || busy}
          onChange={(e) => void update(e.target.checked)}
        />
        <span>
          <span className="font-display block text-xl font-bold">{C.title}</span>
          <span className="mt-1 block text-sm">{C.lead}</span>
        </span>
      </label>
      {!user ? (
        <p className="mt-3 text-sm">
          {C.guest}{" "}
          <Link to="/auth" className="link-ink">
            {C.signIn}
          </Link>
        </p>
      ) : (
        <p className="mt-3 text-sm">{mail.data?.configured ? C.active : C.pending}</p>
      )}
      {prefs.error ? (
        <p role="alert" className="mt-3 text-sm">
          {C.error}{" "}
          <button className="link-ink" onClick={() => void prefs.refetch()}>
            {C.retry}
          </button>
        </p>
      ) : null}
      <p role="status" className="mt-2 text-sm">
        {status}
      </p>
    </section>
  );
}
