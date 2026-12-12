import type { ReactNode } from "react";
import { whatsappHref, WA_LINK_ATTRS } from "@/lib/contact";
import { ButtonLink } from "./Button";
import { WhatsApp } from "./icons";

type Props = {
  /** Pre-filled message. Ignored when `href` is passed. */
  message?: string;
  /** Full WhatsApp URL (group invite or wa.me). */
  href?: string | null;
  variant?: "whatsapp" | "outline";
  size?: "md" | "lg";
  className?: string;
  children?: ReactNode;
  "aria-label"?: string;
};

/** Always a real WhatsApp `<a>` — never a fake button. Hidden when no destination exists. */
export function WhatsAppLink({
  message,
  href,
  variant = "whatsapp",
  size,
  className,
  children = "WhatsApp",
  "aria-label": ariaLabel,
}: Props) {
  const url = href ?? whatsappHref(message);
  if (!url) return null;
  return (
    <ButtonLink href={url} {...WA_LINK_ATTRS} variant={variant} size={size} className={className} aria-label={ariaLabel}>
      <WhatsApp /> {children}
    </ButtonLink>
  );
}
