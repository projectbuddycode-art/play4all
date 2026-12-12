"use client";

import type { ReactNode } from "react";
import type { EnquiryInterest } from "@/config/site";
import { enquireHref, WA_LINK_ATTRS } from "@/lib/contact";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { Button, ButtonLink } from "./Button";
import { WhatsApp } from "./icons";

type Props = {
  interest?: EnquiryInterest;
  variant?: "primary" | "outline" | "whatsapp";
  size?: "md" | "lg";
  className?: string;
  children: ReactNode;
};

function useEnquireAction(interest: EnquiryInterest) {
  const href = enquireHref(interest);
  const enquiry = useEnquiry();
  return {
    href,
    onClick: () => enquiry.open(interest),
  };
}

/** Enquire CTA that opens WhatsApp with a pre-filled message when a number is set. */
export function EnquireLink({ interest = "general", variant = "primary", size, className, children }: Props) {
  const { href, onClick } = useEnquireAction(interest);

  if (href) {
    return (
      <ButtonLink href={href} {...WA_LINK_ATTRS} variant={variant} size={size} className={className}>
        <WhatsApp /> {children}
      </ButtonLink>
    );
  }

  return (
    <Button variant={variant} size={size} className={className} onClick={onClick}>
      <WhatsApp /> {children}
    </Button>
  );
}

const iconClass =
  "inline-flex shrink-0 items-center justify-center rounded-full bg-whatsapp text-ink shadow-[0_10px_32px_-8px_rgb(37_211_102/0.55)] transition-[transform,filter] duration-300 ease-out-expo hover:brightness-110 active:scale-[0.96]";

/** Round WhatsApp icon that opens the same chat as Enquire now. */
export function WhatsAppIconButton({
  interest = "general",
  className = "size-12",
  iconSize = 22,
  "aria-label": ariaLabel = "Chat on WhatsApp",
}: {
  interest?: EnquiryInterest;
  className?: string;
  iconSize?: number;
  "aria-label"?: string;
}) {
  const { href, onClick } = useEnquireAction(interest);
  const icon = <WhatsApp width={iconSize} height={iconSize} />;

  if (href) {
    return (
      <a href={href} {...WA_LINK_ATTRS} aria-label={ariaLabel} className={`${iconClass} ${className}`}>
        {icon}
      </a>
    );
  }

  return (
    <button type="button" aria-label={ariaLabel} className={`${iconClass} ${className}`} onClick={onClick}>
      {icon}
    </button>
  );
}
