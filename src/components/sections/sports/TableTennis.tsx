"use client";

import { motion } from "framer-motion";
import { ResponsiveVideo } from "@/components/media/ResponsiveVideo";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { EASE, Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "@/components/ui/icons";
import { SportChapter } from "./SportChapter";

const WORDS = ["React.", "Play.", "Repeat."];

export function TableTennis() {
  const enquiry = useEnquiry();
  return (
    <section
      id="table-tennis"
      aria-labelledby="table-tennis-title"
      className="relative overflow-hidden bg-ink py-24 md:py-32 lg:py-40"
    >
      <div className="shell">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <SportChapter index="03" name="Table Tennis" />
            <h2
              id="table-tennis-title"
              className="display mt-6 flex flex-col text-[clamp(3rem,15vw,5.25rem)] md:flex-row md:flex-wrap md:gap-x-[0.22em] md:text-[clamp(4.5rem,8.5vw,8rem)]"
            >
              {WORDS.map((word, i) => (
                <span key={word} className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
                  <motion.span
                    className={`block ${i === 2 ? "text-ember" : ""}`}
                    initial={{ y: "105%" }}
                    whileInView={{ y: "0%" }}
                    viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                    transition={{ duration: 0.8, ease: EASE, delay: i * 0.14 }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h2>
          </div>
          <Reveal delay={0.25} className="max-w-xs md:pb-4 md:text-right">
            <p className="text-lg leading-relaxed text-mist md:text-xl">Fast reflexes. Sharp focus. Endless rallies.</p>
          </Reveal>
        </div>
      </div>

      {/* Letterboxed widescreen frame on large screens, tight portrait crop on phones. */}
      <Reveal y={40} className="relative mt-12 md:mt-16">
        <div className="shell">
          <div className="relative aspect-[9/14] overflow-hidden rounded-[1.75rem] bg-black vwide:aspect-[2/1] vwide:rounded-[0.75rem]">
            <ResponsiveVideo
              name="table-tennis"
              alt="Close-up of a table tennis ball and paddle mid-rally"
              positionMobile="50% 45%"
              positionDesktop="50% 50%"
              controlClassName="top-4 right-4"
            />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(0_0_0/0.55))]" />
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />
            <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-white/10 ring-inset" />
          </div>
        </div>
      </Reveal>

      <div className="shell mt-10 flex flex-col gap-6 md:mt-12 md:flex-row md:items-center md:justify-between">
        <Reveal>
          <p className="max-w-lg text-[0.95rem] leading-relaxed text-white/60">
            From a casual knock-up with a friend to a hard-fought match, table tennis at Play4All Arena is quick to
            start and hard to put down.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <Button onClick={() => enquiry.open("table-tennis")} icon={<ArrowRight />} className="w-full sm:w-auto">
            Enquire about table tennis
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
