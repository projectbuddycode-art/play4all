"use client";

import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { galleryStills } from "@/lib/media";
import { useFocusTrap, useScrollLock } from "@/lib/hooks";
import { EASE, MaskedLines, Reveal } from "@/components/motion/Reveal";
import { ChevronLeft, ChevronRight, Close, Expand } from "@/components/ui/icons";

/**
 * Editorial grid spans, in galleryStills order. Mobile: 2 columns; desktop: 4.
 * Both layouts tile into a clean rectangle with no gaps.
 */
const SPANS = [
  "col-span-2 lg:row-span-2", // arena wide
  "row-span-2", // shuttle (portrait)
  "row-span-2", // table tennis focus (portrait)
  "col-span-2", // pickleball serve
  "col-span-2", // badminton rally
  "row-span-2", // table tennis arena (portrait)
  "lg:col-span-2 lg:row-span-2", // academy coach
  "", // pickleball doubles
  "col-span-2 lg:col-span-1", // table tennis rally
];

export function Gallery() {
  const [index, setIndex] = useState<number | null>(null);

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="relative bg-ink pb-24 md:pb-32 lg:pb-40">
      <div className="shell">
        <div className="flex flex-col gap-6 border-t border-white/10 pt-16 md:flex-row md:items-end md:justify-between md:pt-24">
          <div>
            <Reveal>
              <p className="eyebrow">Gallery</p>
            </Reveal>
            <h2 id="gallery-title" className="display mt-6 text-[clamp(3.4rem,15vw,5rem)] lg:text-[6rem]">
              <MaskedLines lines={[<>Inside the arena<span className="text-ember">.</span></>]} />
            </h2>
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-xs text-mist">Moments from the courts, tables and training sessions at Play4All Arena.</p>
          </Reveal>
        </div>

        <ul className="mt-12 grid grid-flow-dense auto-rows-[42vw] grid-cols-2 gap-3 sm:gap-4 md:mt-16 lg:auto-rows-[clamp(11rem,19vw,19rem)] lg:grid-cols-4 lg:gap-5">
          {galleryStills.map((img, i) => (
            <motion.li
              key={img.src}
              className={SPANS[i] ?? ""}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -5% 0px" }}
              transition={{ duration: 0.8, ease: EASE, delay: (i % 4) * 0.06 }}
            >
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`View image ${i + 1} of ${galleryStills.length}: ${img.alt}`}
                className="group relative block size-full overflow-hidden rounded-[1.1rem] bg-ink-2 lg:rounded-[1.4rem]"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover transition-transform duration-[1.2s] ease-out-expo group-hover:scale-[1.06]"
                />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-70 transition-opacity duration-500 vwide:opacity-0 vwide:group-hover:opacity-100 vwide:group-focus-visible:opacity-100" />
                <span
                  aria-hidden
                  className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-white/90 text-ink opacity-90 shadow-lg transition-all duration-500 ease-out-expo vwide:scale-90 vwide:opacity-0 vwide:group-hover:scale-100 vwide:group-hover:opacity-100"
                >
                  <Expand width={16} height={16} />
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>

      <Lightbox index={index} onChange={setIndex} />
    </section>
  );
}

function Lightbox({ index, onChange }: { index: number | null; onChange: (i: number | null) => void }) {
  const open = index !== null;
  const ref = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState(0);
  const count = galleryStills.length;

  const close = useCallback(() => onChange(null), [onChange]);
  const step = useCallback(
    (delta: number) => {
      if (index === null) return;
      setDirection(delta);
      onChange((index + delta + count) % count);
    },
    [index, count, onChange],
  );

  useScrollLock(open);
  useFocusTrap(ref, open, close);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) step(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) step(-1);
  };

  const img = index !== null ? galleryStills[index] : null;

  return (
    <AnimatePresence>
      {open && img && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label="Image gallery"
          className="fixed inset-0 z-[90] flex flex-col bg-ink/97 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="shell flex h-16 shrink-0 items-center justify-between pt-[env(safe-area-inset-top)] lg:h-20">
            <p className="text-sm tabular-nums text-white/60" aria-live="polite">
              <span className="text-white">{String(index! + 1).padStart(2, "0")}</span> / {String(count).padStart(2, "0")}
            </p>
            <button
              type="button"
              onClick={close}
              data-autofocus
              aria-label="Close gallery"
              className="grid size-11 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-white/60"
            >
              <Close />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 lg:px-24">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={img.src}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ x: d >= 0 ? 80 : -80, opacity: 0 }),
                  center: { x: 0, opacity: 1 },
                  exit: (d: number) => ({ x: d >= 0 ? -80 : 80, opacity: 0 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.45, ease: EASE }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.6}
                onDragEnd={onDragEnd}
                className="relative size-full cursor-grab touch-pan-y active:cursor-grabbing"
              >
                <Image src={img.src} alt={img.alt} fill sizes="100vw" className="pointer-events-none object-contain select-none" draggable={false} />
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous image"
              className="absolute left-4 hidden size-12 place-items-center rounded-full border border-white/20 bg-ink/50 text-white transition-colors hover:border-white/60 sm:grid lg:left-8"
            >
              <ChevronLeft />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next image"
              className="absolute right-4 hidden size-12 place-items-center rounded-full border border-white/20 bg-ink/50 text-white transition-colors hover:border-white/60 sm:grid lg:right-8"
            >
              <ChevronRight />
            </button>
          </div>

          <div className="shell flex shrink-0 items-center justify-between gap-4 py-5 pb-safe">
            <p className="max-w-2xl text-sm leading-relaxed text-white/70">{img.alt}</p>
            <div className="flex gap-2 sm:hidden">
              <button type="button" onClick={() => step(-1)} aria-label="Previous image" className="grid size-11 place-items-center rounded-full border border-white/20">
                <ChevronLeft />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next image" className="grid size-11 place-items-center rounded-full border border-white/20">
                <ChevronRight />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
