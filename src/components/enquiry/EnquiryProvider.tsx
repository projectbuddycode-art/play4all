"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { EnquiryInterest } from "@/config/site";
import { enquireHref, openWhatsApp } from "@/lib/contact";
import { EnquiryModal } from "./EnquiryModal";

type EnquiryContextValue = {
  open: (interest?: EnquiryInterest) => void;
  close: () => void;
  isOpen: boolean;
};

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [interest, setInterest] = useState<EnquiryInterest>("general");
  // Bumped on every open so the form remounts with fresh state.
  const [session, setSession] = useState(0);

  const open = useCallback((next: EnquiryInterest = "general") => {
    const href = enquireHref(next);
    if (href) {
      openWhatsApp(href);
      return;
    }
    setInterest(next);
    setSession((s) => s + 1);
    setIsOpen(true);
  }, []);
  const close = useCallback(() => setIsOpen(false), []);

  const value = useMemo(() => ({ open, close, isOpen }), [open, close, isOpen]);

  return (
    <EnquiryContext.Provider value={value}>
      {children}
      <EnquiryModal key={session} isOpen={isOpen} interest={interest} onClose={close} />
    </EnquiryContext.Provider>
  );
}

export function useEnquiry() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) throw new Error("useEnquiry must be used inside <EnquiryProvider>");
  return ctx;
}
