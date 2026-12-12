"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { whatsappMessages } from "@/config/site";
import { whatsappHref } from "@/lib/contact";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { WhatsApp } from "@/components/ui/icons";
import { EASE } from "@/components/motion/Reveal";

/** Appears once the hero (which has its own CTAs) has mostly scrolled away. */
export function FloatingWhatsApp() {
  const [visible, setVisible] = useState(false);
  const enquiry = useEnquiry();
  const href = whatsappHref(whatsappMessages.booking);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const className =
    "group flex h-14 items-center gap-0 rounded-full bg-whatsapp pr-4 pl-4 text-ink shadow-[0_12px_40px_-8px_rgb(37_211_102/0.55)] transition-[gap,padding] duration-500 ease-out-expo hover:gap-3 hover:pr-6 focus-visible:gap-3 focus-visible:pr-6";
  const label = (
    <>
      <WhatsApp width={26} height={26} />
      <span className="max-w-0 overflow-hidden text-sm font-semibold whitespace-nowrap transition-[max-width] duration-500 ease-out-expo group-hover:max-w-40 group-focus-visible:max-w-40">
        Chat with us
      </span>
    </>
  );

  return (
    <AnimatePresence>
      {visible && !enquiry.isOpen && (
        <motion.div
          className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 md:right-8 md:bottom-8"
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Enquire about court booking on WhatsApp" className={className}>
              {label}
            </a>
          ) : (
            <button type="button" onClick={() => enquiry.open("general")} aria-label="Open WhatsApp enquiry form" className={className}>
              {label}
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
