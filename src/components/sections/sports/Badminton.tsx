"use client";

import { motion } from "framer-motion";
import { ResponsiveVideo } from "@/components/media/ResponsiveVideo";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { MaskedLines, Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "@/components/ui/icons";
import { scrollToSection } from "@/lib/hooks";
import { SportChapter } from "./SportChapter";

/** Badminton court markings (doubles outline, service lines, centre line) drawn in on scroll. */
function CourtLines() {
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    shown: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: { pathLength: { duration: 1.8, ease: [0.16, 1, 0.3, 1] as const, delay: 0.2 + i * 0.15 }, opacity: { duration: 0.2, delay: 0.2 + i * 0.15 } },
    }),
  };
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 610 1340"
      preserveAspectRatio="none"
      className="pointer-events-none absolute top-[6%] -right-[3%] hidden h-[88%] w-[28%] max-w-[26rem] text-white/[0.13] vwide:block"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.3 }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <motion.rect x="1" y="1" width="608" height="1338" variants={draw} custom={0} vectorEffect="non-scaling-stroke" />
      <motion.path d="M46 1V1339M564 1V1339" variants={draw} custom={1} vectorEffect="non-scaling-stroke" />
      <motion.path d="M1 670H609" variants={draw} custom={2} className="text-ember/60" stroke="currentColor" vectorEffect="non-scaling-stroke" />
      <motion.path d="M1 472H609M1 868H609M1 77H609M1 1263H609" variants={draw} custom={3} vectorEffect="non-scaling-stroke" />
      <motion.path d="M305 1V472M305 868V1339" variants={draw} custom={4} vectorEffect="non-scaling-stroke" />
    </motion.svg>
  );
}

export function Badminton() {
  const enquiry = useEnquiry();
  return (
    <section
      id="badminton"
      aria-labelledby="badminton-title"
      className="relative isolate flex min-h-hero flex-col justify-end overflow-hidden bg-ink"
    >
      <ResponsiveVideo
        name="badminton"
        alt="A badminton player smashing a shuttle on an indoor court"
        positionMobile="50% 40%"
        positionDesktop="50% 40%"
        className="-z-10"
        controlClassName="top-20 right-5 md:right-10 lg:top-24"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-ink via-ink/70 to-transparent" />
        <div className="absolute inset-y-0 left-0 hidden w-2/3 bg-gradient-to-r from-ink/80 via-ink/30 to-transparent vwide:block" />
        <div className="vignette absolute inset-0" />
      </div>
      <CourtLines />

      <div className="shell relative pt-32 pb-20 md:pb-24 lg:pb-32">
        <SportChapter index="01" name="Badminton" />
        <h2 id="badminton-title" className="display mt-6 text-[clamp(4.2rem,22vw,7rem)] md:text-[clamp(7rem,13vw,12.5rem)]">
          <MaskedLines lines={["Own the", <>court<span className="text-ember">.</span></>]} />
        </h2>
        <Reveal delay={0.2} className="mt-6 max-w-md md:mt-8">
          <p className="text-lg leading-relaxed text-white/85 md:text-xl">Power, precision and every rally in between.</p>
        </Reveal>
        <Reveal delay={0.3} className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center md:mt-10">
          <Button onClick={() => enquiry.open("badminton")} icon={<ArrowRight />}>
            Enquire about badminton
          </Button>
          <a
            href="#academy"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("academy");
            }}
            className="group inline-flex items-center gap-2 self-start text-sm font-medium text-white/80 transition-colors hover:text-white sm:self-auto"
          >
            <span className="border-b border-white/30 pb-0.5 transition-colors group-hover:border-ember">
              Coaching at Citi Smashers Academy
            </span>
            <ArrowRight width={16} height={16} className="transition-transform group-hover:translate-x-1" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
