"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { site, whatsappMessages } from "@/config/site";
import { whatsappHref } from "@/lib/contact";
import { scrollToSection } from "@/lib/hooks";
import { ResponsiveVideo } from "@/components/media/ResponsiveVideo";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { EASE, MaskedLines } from "@/components/motion/Reveal";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ArrowRight, WhatsApp } from "@/components/ui/icons";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const enquiry = useEnquiry();
  const wa = whatsappHref(whatsappMessages.booking);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  return (
    <section
      ref={ref}
      id="home"
      aria-label={`${site.name} — ${site.tagline}`}
      className="relative isolate flex h-hero min-h-[34rem] flex-col justify-end overflow-hidden bg-ink"
    >
      <motion.div className="absolute inset-0 -z-10" style={{ scale: mediaScale }}>
        <ResponsiveVideo
          name="homepage"
          priority
          alt="Players in action across badminton, pickleball and table tennis courts at Play4All Arena"
          positionMobile="50% 35%"
          positionDesktop="50% 45%"
          controlClassName="bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 md:right-10 xl:right-16"
        />
      </motion.div>

      {/* Cinematic grade: top shade for the nav, deep bottom fade for type, soft vignette. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-ink/90 via-ink/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[78%] bg-gradient-to-t from-ink via-ink/75 to-transparent vwide:h-[70%] vwide:via-ink/55" />
        <div className="absolute inset-y-0 left-0 hidden w-[60%] bg-gradient-to-r from-ink/70 to-transparent vwide:block" />
        <div className="vignette absolute inset-0" />
      </div>

      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="shell relative pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-24 lg:pb-36">
        <motion.p
          className="eyebrow text-white/80"
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
        >
          {site.name} · {site.location.city}
        </motion.p>

        <h1 className="display mt-4 text-[clamp(2.55rem,12.4vw,3.5rem)] md:mt-5 md:text-[clamp(3.75rem,6.6vw,6.5rem)]">
          <MaskedLines
            animateOnMount
            delay={0.3}
            stagger={0.12}
            lines={[
              "Your game.",
              <>
                Your arena<span className="text-ember">.</span>
              </>,
            ]}
          />
        </h1>

        <motion.p
          className="mt-5 max-w-md text-base leading-relaxed text-white/80 md:mt-6 md:text-lg"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.75 }}
        >
          <span className="block font-semibold text-white">Badminton. Pickleball. Table Tennis.</span>
          One arena. Endless ways to play.
        </motion.p>

        <motion.div
          className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap md:mt-8"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.9 }}
        >
          <Button onClick={() => scrollToSection("sports")} icon={<ArrowRight />}>
            Explore the arena
          </Button>
          <Button variant="outline" onClick={() => enquiry.open("general")}>
            Enquire now
          </Button>
          {wa ? (
            <ButtonLink href={wa} target="_blank" rel="noopener noreferrer" variant="whatsapp">
              <WhatsApp /> WhatsApp
            </ButtonLink>
          ) : (
            <Button variant="whatsapp" onClick={() => enquiry.open("general")}>
              <WhatsApp /> WhatsApp
            </Button>
          )}
        </motion.div>
      </motion.div>

      <motion.div
        aria-hidden
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
      >
        <span className="text-[0.65rem] font-medium uppercase tracking-[0.3em] text-white/55">Scroll</span>
        <span className="scroll-cue relative block h-12 w-px overflow-hidden bg-white/20" />
      </motion.div>
    </section>
  );
}
