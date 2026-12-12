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

/** Enquire CTA that opens WhatsApp with a pre-filled message when a number is set. */
export function EnquireLink({ interest = "general", variant = "primary", size, className, children }: Props) {
  const href = enquireHref(interest);
  const enquiry = useEnquiry();
  const label = (
    <>
      <WhatsApp /> {children}
    </>
  );

  if (href) {
    return (
      <ButtonLink href={href} {...WA_LINK_ATTRS} variant={variant} size={size} className={className}>
        {label}
      </ButtonLink>
    );
  }

  return (
    <Button variant={variant} size={size} className={className} onClick={() => enquiry.open(interest)}>
      {label}
    </Button>
  );
}
