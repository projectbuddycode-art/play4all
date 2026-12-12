import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "outline" | "ghost" | "whatsapp";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-ember text-ink hover:bg-ember-soft shadow-[0_10px_40px_-12px_rgb(255_107_36/0.65)] hover:shadow-[0_14px_44px_-10px_rgb(255_107_36/0.8)]",
  outline:
    "border border-white/35 text-white bg-ink/20 backdrop-blur-sm hover:border-white hover:bg-white hover:text-ink",
  ghost: "text-white hover:text-ember px-0!",
  whatsapp: "bg-whatsapp text-ink hover:brightness-110",
};

const sizes: Record<Size, string> = {
  md: "min-h-12 px-5 text-[0.78rem]",
  lg: "min-h-14 px-6 text-[0.8rem] sm:px-7 sm:text-[0.85rem]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "lg", extra = "") {
  return [
    "group/btn relative inline-flex items-center justify-center gap-3 rounded-full py-2 text-center leading-tight font-semibold uppercase",
    "tracking-[0.1em] sm:tracking-[0.14em] sm:whitespace-nowrap",
    "transition-[background-color,color,border-color,box-shadow,transform,filter] duration-300 ease-out-expo",
    "active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none",
    variants[variant],
    sizes[size],
    extra,
  ].join(" ");
}

type Common = { variant?: Variant; size?: Size; icon?: ReactNode; children: ReactNode; className?: string };

export function Button({
  variant,
  size,
  icon,
  children,
  className,
  type = "button",
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      <span className="inline-flex items-center gap-3">{children}</span>
      {icon && <span className="transition-transform duration-300 ease-out-expo group-hover/btn:translate-x-1">{icon}</span>}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  icon,
  children,
  className,
  ...rest
}: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={buttonClass(variant, size, className)} {...rest}>
      <span className="inline-flex items-center gap-3">{children}</span>
      {icon && <span className="transition-transform duration-300 ease-out-expo group-hover/btn:translate-x-1">{icon}</span>}
    </a>
  );
}
