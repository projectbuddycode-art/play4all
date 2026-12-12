"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { EnquiryInterest } from "@/config/site";
import { useFocusTrap, useScrollLock } from "@/lib/hooks";
import { Close } from "@/components/ui/icons";
import { EnquiryForm } from "./EnquiryForm";
import { EASE } from "@/components/motion/Reveal";

type Props = { isOpen: boolean; interest: EnquiryInterest; onClose: () => void };

export function EnquiryModal({ isOpen, interest, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [finePointer, setFinePointer] = useState(false);
  useScrollLock(isOpen);
  useFocusTrap(panelRef, isOpen, onClose);
  useEffect(() => {
    setFinePointer(window.matchMedia("(pointer: fine)").matches);
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-ink/75 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="enquiry-title"
            className="relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-[1.75rem] border border-white/10 bg-ink-2 shadow-2xl sm:max-w-xl sm:rounded-[1.75rem]"
            initial={{ y: "100%", opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <div aria-hidden className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-white/20 sm:hidden" />
            <div className="flex shrink-0 items-start justify-between gap-6 px-6 pt-5 pb-2 sm:px-8 sm:pt-8">
              <div>
                <p className="eyebrow">Enquire</p>
                <h2 id="enquiry-title" className="display mt-3 text-[2.4rem] sm:text-5xl">
                  Let&rsquo;s get you <span className="text-ember">playing.</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close enquiry form"
                className="grid size-11 shrink-0 place-items-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-white/50 hover:text-white"
              >
                <Close />
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain px-6 pt-4 pb-safe sm:px-8 sm:pb-8">
              {/* Touch devices: don't summon the keyboard on open. */}
              <EnquiryForm
                defaultInterest={interest}
                idPrefix="modal"
                autoFocusFirst={finePointer}
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
