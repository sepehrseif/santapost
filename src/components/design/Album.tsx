/** Approved stamp album, with preview-only or server-confirmed ownership. */
import { useState } from "react";
import { motion } from "motion/react";
import { FestiveInk } from "@/components/design/FestiveInk";
import { CollectStamp, InkStamp } from "@/components/design/Stamps";
import { ALBUM_COPY as PREVIEW_COPY, ACCOUNT_ALBUM_COPY, STAMP_SERIES, POSTMARKS, type CollectibleStamp } from "@/content/collection";
import { SAMPLE_ALBUM } from "@/content/samples";
import { useCalm } from "@/lib/use-ready";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export function Album({ earned, seen, onHinge, embedded = false }: { earned?: Record<string, string>; seen?: string[]; onHinge?: (id: string) => void; embedded?: boolean }) {
  const C = earned ? { ...PREVIEW_COPY, ...ACCOUNT_ALBUM_COPY } : PREVIEW_COPY;
  const calm = useCalm();
  const [previewOwned, setOwned] = useState<Record<string, string>>(SAMPLE_ALBUM);
  const owned = earned ? Object.fromEntries(Object.entries(earned).filter(([id]) => seen?.includes(id))) : previewOwned;
  const [detail, setDetail] = useState<CollectibleStamp | null>(null);
  const [arrival, setArrival] = useState<CollectibleStamp | null>(null);
  const [opened, setOpened] = useState(false);
  const all = STAMP_SERIES.flatMap((s) => s.stamps);
  const next = all.find((s) => !owned[s.id] && (!earned || !!earned[s.id]));
  return <div className="mx-auto max-w-5xl px-4 pb-20 pt-6 sm:px-6">
    {!embedded ? <p role="note" className="airmail mb-6 p-1"><span className="type-label block bg-background px-3 py-2">{C.banner}</span></p> : null}
    <p className="type-label text-primary">{C.kicker}</p>{embedded ? <h2 className="mt-1 text-3xl sm:text-4xl">{C.title}</h2> : <h1 className="mt-1 text-4xl sm:text-5xl">{C.title}</h1>}<p className="mt-3 max-w-2xl text-lg text-foreground/80">{C.lead}</p>
    {!earned ? <div className="mt-6 flex flex-wrap gap-3"><button className="btn btn-paper btn-sm" onClick={() => setOwned(SAMPLE_ALBUM)}>{C.sample}</button><button className="btn btn-paper btn-sm" onClick={() => setOwned({})}>{C.empty}</button></div> : null}
      <FestiveInk kind="theatre" className="mt-5 w-full max-w-lg" />
    {STAMP_SERIES.map((series) => <section key={series.id} className="paper-sheet mt-8 p-5 sm:p-8" aria-label={series.name}>
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]"><div><h2 className="text-2xl">{series.name}</h2><p className="mt-1 text-foreground/70">{series.note}</p></div><p className="type-label self-end text-primary">{C.of(series.stamps.filter((s) => owned[s.id]).length, series.stamps.length)}</p></div>
      <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3">{series.stamps.map((s, i) => <button key={s.id} className="group min-w-0 text-center" onClick={() => setDetail(s)} aria-label={`${s.name} · ${owned[s.id] ? C.collected : s.how}`}>
        {owned[s.id] ? <motion.div initial={false} animate={{ opacity: 1, y: 0 }} className={`mx-auto w-full max-w-44 ${i % 2 ? "rotate-2" : "-rotate-2"}`}><CollectStamp art={s.art} value={s.value} office={C.denomination} /></motion.div> : <div className="mx-auto flex aspect-square w-full max-w-44 items-center justify-center border border-dashed border-foreground/30 bg-background/50 px-4"><p className="font-hand text-xl text-foreground/60">{s.how}</p></div>}
        <span className="mt-3 block font-hand text-xl">{s.name}</span><span className="type-label mt-1 block text-foreground/60">{owned[s.id] ? `${C.arrivedOn} ${owned[s.id]}` : C.howTo}</span>
      </button>)}</div>
    </section>)}
    <section className="scallop mt-10 p-6"><h2 className="text-2xl">{C.arriveTitle}</h2><p className="mt-2 max-w-xl text-foreground/75">{C.arriveLead}</p><button data-sfx="envelope" className="btn btn-red mt-4" disabled={!next} onClick={() => { if (next) { setArrival(next); setOpened(false); } }}>{C.arrive}</button>{!next ? <p className="mt-2 text-sm">{C.arriveDone}</p> : null}</section>
    <section className="mt-10"><h2 className="text-2xl">{C.postmarks}</h2><p className="mt-2 text-foreground/75">{C.postmarksLead}</p><div className="mt-5 grid grid-cols-2 gap-6 sm:grid-cols-4">{POSTMARKS.map((p, i) => <figure key={p.id}><InkStamp top={p.top} bottom={p.bottom} center={p.center} className={`mx-auto w-32 max-w-full ${i % 2 ? "rotate-6 text-forest" : "-rotate-6 text-primary"}`} /><figcaption className="mt-2 text-center font-hand text-xl">{p.top}<span className="type-label block text-foreground/60">{C.sample}</span></figcaption></figure>)}</div></section>
    <Dialog open={!!detail} onOpenChange={(o) => { if (!o) setDetail(null); }}><DialogContent className="paper-sheet max-w-sm">{detail ? <><DialogTitle className="font-display text-2xl">{detail.name}</DialogTitle><DialogDescription>{detail.story}</DialogDescription><CollectStamp art={detail.art} value={detail.value} office={C.denomination} className="mx-auto w-44" /><p className="type-label text-primary">{C.howTo}</p><p>{detail.how}</p><button className="btn btn-paper btn-sm" onClick={() => setDetail(null)}>{C.detailClose}</button></> : null}</DialogContent></Dialog>
    <Dialog open={!!arrival} onOpenChange={(o) => { if (!o) setArrival(null); }}><DialogContent className="paper-sheet max-w-sm"><DialogTitle className="font-display text-2xl">{C.envelopeFor}</DialogTitle><DialogDescription>{C.banner}</DialogDescription>{arrival ? opened ? <><motion.div initial={calm ? false : { y: 30, rotate: -8, opacity: 0 }} animate={{ y: 0, rotate: 2, opacity: 1 }}><CollectStamp art={arrival.art} value={arrival.value} office={C.denomination} className="mx-auto w-44" /></motion.div><p className="font-hand text-2xl">{arrival.name}</p><p>{arrival.story}</p><button data-sfx="stamp" className="btn btn-green" onClick={() => { setOwned((o) => ({ ...o, [arrival.id]: earned?.[arrival.id] ?? "Sample arrival" })); onHinge?.(arrival.id); setArrival(null); }}>{C.hinge}</button></> : <button data-sfx="envelope" className="airmail p-1" onClick={() => setOpened(true)}><span className="paper-sheet block px-5 py-10"><InkStamp top="NORTH POLE" bottom="STAMP POST" center="★" className="mx-auto mb-4 w-24 -rotate-12 text-primary" /><span className="font-hand text-2xl">{C.open}</span></span></button> : null}</DialogContent></Dialog>
  </div>;
}
