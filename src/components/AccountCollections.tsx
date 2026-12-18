/** Bridges the separate account store to versioned cloud storage; never imports a guest silently. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { COLLECTION_COPY as C } from "@/content/club";
import {
  actions,
  connectAccount,
  connectRemoteGifts,
  disconnectAccount,
  getState,
  initialState,
  registerAccountRefresh,
  onAccountChange,
  type RemoteGiftAction,
} from "@/game/store";
import type { GameState } from "@/game/types";
import { actOnAccountGift } from "@/lib/gifts.functions";
import { mergeOwnedGifts } from "@/lib/gift-projection";
import { onlineProblem } from "@/content/online";
import { loadCollection, saveCollection } from "@/lib/collections.functions";
import { readCollection } from "@/lib/collection-rules";
import { useSession } from "@/lib/session";
import { myWallet } from "@/lib/market.functions";
import { profileQuery } from "@/services/account";

const recoveryKey = (id: string) => `santas-surprise-club.v1.account.${id}`;
export function AccountCollections({ children }: { children: ReactNode }) {
  const { ready, user } = useSession();
  const cache = useQueryClient();
  const [openedFor, setOpenedFor] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const [recovery, setRecovery] = useState(false);
  const [reload, setReload] = useState(0);
  const retry = useRef<() => void>(() => setReload((n) => n + 1));
  const restore = useRef<() => void>(() => {});
  useEffect(() => {
    disconnectAccount();
    setOpenedFor(null);
    setProblem("");
    setStatus("");
    setRecovery(false);
    if (!user) return;
    const userId = user.id;
    let cancelled = false;
    let version = 0;
    let timer: ReturnType<typeof setTimeout>;
    let poll: ReturnType<typeof setInterval>;
    let unsubscribe: (() => void) | undefined;
    let pending: GameState | null = null;
    let saving = false;
    const clearRecovery = () => {
      try {
        localStorage.removeItem(recoveryKey(userId));
      } catch {
        /* optional recovery */
      }
    };
    const flush = async () => {
      if (cancelled || saving || !pending) return;
      saving = true;
      const snapshot = pending;
      pending = null;
      setStatus(C.saving);
      setProblem("");
      try {
        const result = await saveCollection({ data: { version, state: snapshot } });
        if (cancelled) return;
        if (!result.ok) {
          failed = true;
          pending ??= snapshot;
          setProblem(
            result.code === "conflict" ? C.conflict : result.code === "setup" ? C.setup : C.error,
          );
          setStatus("");
          return;
        }
        version = result.version;
        if (!pending) {
          clearRecovery();
          setStatus(C.saved);
        }
      } catch {
        if (!cancelled) {
          failed = true;
          pending ??= snapshot;
          setStatus("");
          setProblem(C.error);
        }
      } finally {
        saving = false;
        if (!cancelled && pending && !problemAtFlush()) timer = setTimeout(() => void flush(), 800);
      }
    };
    // A failed save is retried explicitly, so a version conflict never becomes an overwrite loop.
    let failed = false;
    const problemAtFlush = () => failed;
    const safeFlush = async () => {
      failed = false;
      await flush();
    };
    const enqueue = (state: GameState) => {
      pending = state;
      clearTimeout(timer);
      if (!failed) timer = setTimeout(() => void safeFlush(), 800);
    };
    const boot = async () => {
      setStatus(C.loading);
      try {
        const [result, p] = await Promise.all([
          loadCollection(),
          cache.ensureQueryData(profileQuery(userId)),
        ]);
        if (cancelled) return;
        if (!result.ok) throw new Error(result.code === "setup" ? C.setup : C.error);
        // The database grants starter coins once; failure must not block opening keepsakes.
        void myWallet().catch(() => {});
        version = result.version;
        const state = mergeOwnedGifts(
          result.state ?? {
            ...initialState,
            mode: "player" as const,
            player: {
              name: p?.display_name ?? "Friend",
              avatar: p?.avatar_id ?? "av-fox",
              answers: {},
            },
          },
          result.remoteGifts,
        );
        const inFlight = new Map<string, Promise<void>>();
        const handle = (action: RemoteGiftAction): Promise<void> => {
          const key = `${action.giftId}:${action.action}`;
          const existing = inFlight.get(key);
          if (existing) return existing;
          const task = (async () => {
            const result = await actOnAccountGift({ data: action });
            if (!result.ok) throw new Error(onlineProblem(result.code));
            const fresh = await loadCollection();
            if (!fresh.ok) throw new Error(onlineProblem(fresh.code));
            if (!cancelled) {
              const merged = mergeOwnedGifts(getState(), fresh.remoteGifts);
              if (action.action === "open") merged.justHung = action.giftId;
              connectAccount(userId, merged);
              connectRemoteGifts(
                fresh.remoteGifts.map((g) => g.id),
                handle,
              );
              enqueue(merged);
              await cache.invalidateQueries({ queryKey: ["notifications", userId] });
            }
          })().finally(() => inFlight.delete(key));
          inFlight.set(key, task);
          return task;
        };
        connectRemoteGifts(
          result.remoteGifts.map((g) => g.id),
          handle,
        );
        registerAccountRefresh(async () => {
          const fresh = await loadCollection();
          if (!fresh.ok) throw new Error(onlineProblem(fresh.code));
          if (!cancelled) {
            connectAccount(userId, mergeOwnedGifts(getState(), fresh.remoteGifts));
            connectRemoteGifts(
              fresh.remoteGifts.map((g) => g.id),
              handle,
            );
          }
        });
        connectAccount(userId, state);
        setOpenedFor(userId);
        setStatus(C.saved);
        let local: GameState | null = null;
        try {
          local = readCollection(JSON.parse(localStorage.getItem(recoveryKey(userId)) ?? "null"));
        } catch {
          /* no recovery */
        }
        if (local) {
          setRecovery(true);
          restore.current = () => {
            if (!cancelled && local) {
              const recovered = mergeOwnedGifts(local, result.remoteGifts);
              connectAccount(userId, recovered);
              enqueue(recovered);
              actions.claimWelcome();
              setRecovery(false);
            }
          };
        }
        unsubscribe = onAccountChange(enqueue);
        if (!local) {
          if (!state.welcomeClaimed) actions.claimWelcome();
          else if (!result.state) enqueue(state);
        }
        poll = setInterval(async () => {
          if (cancelled || pending || saving || failed) return;
          try {
            const fresh = await loadCollection();
            if (
              !cancelled &&
              !pending &&
              !saving &&
              fresh.ok &&
              fresh.state &&
              fresh.version >= version
            ) {
              version = fresh.version;
              connectAccount(userId, mergeOwnedGifts(fresh.state, fresh.remoteGifts));
              connectRemoteGifts(
                fresh.remoteGifts.map((g) => g.id),
                handle,
              );
            }
          } catch {
            /* a later poll can recover; edits still save explicitly */
          }
        }, 30_000);
        retry.current = () => {
          if (!cancelled) {
            failed = false;
            void safeFlush();
          }
        };
      } catch (error) {
        if (!cancelled) {
          setProblem(error instanceof Error ? error.message : C.error);
          setStatus("");
        }
      }
    };
    retry.current = () => setReload((n) => n + 1);
    void boot();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      clearInterval(poll);
      unsubscribe?.();
      disconnectAccount();
    };
  }, [user?.id, reload, cache]);
  if (!ready) return <>{children}</>;
  if (!user) return <>{children}</>;
  const open = openedFor === user.id;
  return (
    <>
      <div className="bg-paper type-label mx-auto max-w-6xl px-4 py-2 text-sm" role="status">
        {problem || (recovery ? C.recovery : status)}
        {problem || recovery ? (
          <span className="ml-3 inline-flex flex-wrap gap-3">
            {recovery ? (
              <button className="link-ink" onClick={() => restore.current()}>
                {C.restore}
              </button>
            ) : (
              <button className="link-ink" onClick={() => retry.current()}>
                {C.retry}
              </button>
            )}
            <button
              className="link-ink"
              onClick={() => {
                try {
                  localStorage.removeItem(recoveryKey(user.id));
                } catch {
                  /* optional */
                }
                setReload((n) => n + 1);
              }}
            >
              {C.reload}
            </button>
          </span>
        ) : null}
      </div>
      {open ? children : null}
    </>
  );
}
