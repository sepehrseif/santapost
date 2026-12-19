/** Displays saved gifts and prepares postcard downloads. */
import { useRef, useState } from "react";
import { ChatInvitation } from "./ChatInvitation";
import { toPng } from "html-to-image";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ONLINE_COPY } from "@/content/online";
import { PlayerPortrait } from "./avatar/PlayerPortrait";
import { ORNAMENT_LABELS, REACTIONS } from "@/content/christmas";
import { actions } from "@/game/store";
import type { Gift } from "@/game/types";
import { play } from "@/lib/sound";
import { Art } from "./Art";
import { FlipCard, PostcardSheet } from "./Postcard";

export function DownloadCard({ gift }: { gift: Gift }) {
  const sheet = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  const [url, setUrl] = useState<string | null>(null);
  const name = `${gift.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "postcard"}.png`;
  const prepare = async () => {
    if (!sheet.current) return;
    setState("busy");
    try {
      setUrl(
        await toPng(sheet.current, {
          pixelRatio: 2,
          backgroundColor: getComputedStyle(document.body).backgroundColor,
        }),
      );
      setState("idle");
    } catch {
      setState("error");
    }
  };
  return (
    <>
      {url ? (
        <a className="btn btn-green btn-sm" href={url} download={name}>
          Save the PNG
        </a>
      ) : (
        <button
          type="button"
          className="btn btn-paper btn-sm"
          onClick={prepare}
          disabled={state === "busy"}
        >
          {state === "busy"
            ? "Printing..."
            : state === "error"
              ? "Try the download again"
              : "Download as PNG"}
        </button>
      )}
      <div className="pointer-events-none fixed top-0 -left-[3000px]" aria-hidden="true">
        <div ref={sheet}>
          <PostcardSheet card={gift} />
        </div>
      </div>
    </>
  );
}

export function GiftDialog({ gift, onClose }: { gift: Gift | null; onClose: () => void }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const mutation = useRef(false);
  const update = async (action: () => void | Promise<void>, done?: () => void) => {
    if (mutation.current) return;
    mutation.current = true;
    setBusy(true);
    setProblem("");
    try {
      await action();
      done?.();
    } catch {
      setProblem(ONLINE_COPY.reactionsFailed);
    } finally {
      mutation.current = false;
      setBusy(false);
    }
  };
  const incoming = gift?.direction === "in";
  return (
    <Dialog
      open={!!gift}
      onOpenChange={(o) => {
        if (!o) {
          onClose();
          setNote("");
        }
      }}
    >
      <DialogContent className="bg-background grain sketch max-h-[92svh] max-w-2xl overflow-y-auto p-5 sm:p-7">
        {gift ? (
          <>
            <div className="flex items-start gap-3 pr-8">
              <Art name={gift.ornament} className="w-14 shrink-0" />
              <div className="min-w-0">
                <DialogTitle className="font-display text-2xl leading-tight font-black">
                  {gift.title}
                </DialogTitle>
                <DialogDescription className="type-label text-muted-foreground mt-1">
                  {incoming ? `From ${gift.fromName}` : `Sent to ${gift.toName}`} ·{" "}
                  {new Date(gift.createdAt).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                  {gift.source === "welcome"
                    ? " · Santa’s welcome gift"
                    : gift.simulated
                      ? " · demo delivery"
                      : ""}
                </DialogDescription>
                <p className="font-hand text-lg">{ORNAMENT_LABELS[gift.ornament] ?? "Ornament"}</p>
              </div>
            </div>
            {problem ? (
              <p role="alert" className="text-primary">
                {problem}
              </p>
            ) : null}
            {gift.senderLook ? (
              <PlayerPortrait
                look={gift.senderLook}
                label={gift.fromName}
                className="mx-auto w-20"
              />
            ) : null}
            {!gift.simulated &&
            gift.source === "club" &&
            (incoming ? !!gift.openedAt : !!gift.recipientOpenedAt) ? (
              <ChatInvitation key={`chat-${gift.id}`} giftId={gift.id} />
            ) : null}
            <FlipCard
              key={`postcard-${gift.id}`}
              card={gift}
              extra={<DownloadCard gift={gift} />}
            />
            {incoming ? (
              <div className="space-y-4">
                <div>
                  <p className="type-label mb-2">How did it land?</p>
                  <div className="flex flex-wrap gap-2">
                    {REACTIONS.map((r) => (
                      <button
                        key={r}
                        type="button"
                        className="chip text-sm"
                        aria-pressed={gift.reactions.includes(r)}
                        disabled={busy}
                        onClick={() => void update(() => actions.react(gift.id, r))}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                {gift.thankYou ? (
                  <div className="paper-sheet -rotate-1 p-4">
                    <p className="type-label">Your thank-you note</p>
                    <p className="font-hand text-2xl">{gift.thankYou}</p>
                  </div>
                ) : (
                  <form
                    className="space-y-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (note.trim())
                        void update(
                          () => actions.thank(gift.id, note),
                          () => {
                            play("pencil");
                            setNote("");
                          },
                        );
                    }}
                  >
                    <label htmlFor="thanks" className="type-label block">
                      Write a thank-you note
                    </label>
                    <textarea
                      id="thanks"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={200}
                      rows={2}
                      className="sketch font-hand bg-paper w-full p-3 text-xl"
                      placeholder="Thank you, mysterious friend..."
                    />
                    <button className="btn btn-red btn-sm" disabled={!note.trim() || busy}>
                      Tuck it in the scrapbook
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div>
                <p className="type-label mb-2">Reactions received</p>
                {gift.reactions.length ? (
                  <div className="flex flex-wrap gap-2">
                    {gift.reactions.map((r, i) => (
                      <span key={i} className="chip bg-butter cursor-default text-sm">
                        {r}
                        {gift.simulated ? " (demo)" : ""}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    Nothing yet. The Post Bird is still on the way.
                  </p>
                )}
              </div>
            )}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
