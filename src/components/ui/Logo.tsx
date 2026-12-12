type LogoProps = { className?: string; size?: "sm" | "lg" };

/** Text wordmark — replace with the official logo file once supplied. */
export function Logo({ className = "", size = "sm" }: LogoProps) {
  const big = size === "lg";
  return (
    <span className={`inline-flex flex-col leading-none select-none ${className}`}>
      <span
        className={`font-display font-extrabold uppercase tracking-[-0.01em] ${big ? "text-6xl sm:text-7xl lg:text-[clamp(3.25rem,5vw,4.75rem)]" : "text-[1.4rem]"}`}
        style={{ fontStretch: "88%" }}
      >
        Play<span className="text-ember">4</span>All
      </span>
      <span
        className={`font-sans font-semibold uppercase text-mist ${big ? "mt-3 text-sm tracking-[0.62em]" : "mt-[3px] text-[0.56rem] tracking-[0.58em]"}`}
      >
        Arena
      </span>
    </span>
  );
}
