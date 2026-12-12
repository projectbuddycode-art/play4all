import { site } from "@/config/site";

/** Visible marker for client-supplied details that are still missing. */
export function PlaceholderHint({ children, className = "" }: { children: string; className?: string }) {
  if (!site.showPlaceholderHints) return null;
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-md border border-dashed border-ember/50 px-2.5 py-1 text-[0.7rem] font-medium tracking-wide text-ember/90 ${className}`}
      title="Placeholder — update src/config/site.ts"
    >
      <span aria-hidden className="size-1.5 rounded-full bg-ember/80" />
      {children}
    </span>
  );
}
