import { Reveal } from "@/components/motion/Reveal";

/** "01 — Badminton" chapter marker shared by the sport sections. */
export function SportChapter({ index, name, className = "" }: { index: string; name: string; className?: string }) {
  return (
    <Reveal y={12} className={className}>
      <p className="flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.28em] text-white/80">
        <span className="tabular-nums text-ember">{index}</span>
        <span aria-hidden className="h-px w-10 bg-white/40" />
        {name}
      </p>
    </Reveal>
  );
}
