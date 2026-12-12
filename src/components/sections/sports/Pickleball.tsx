"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ResponsiveVideo } from "@/components/media/ResponsiveVideo";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { EASE, MaskedLines, Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "@/components/ui/icons";
import { SportChapter } from "./SportChapter";

const LINES = ["Bring your energy.", "Find your people.", "Play your game."];

export function Pickleball() {
  const enquiry = useEnquiry();
  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start end", "end start"] });
  const frameY = useTransform(scrollYProgress, [0, 1], ["4%", "-4%"]);

  return (
    <section
      id="pickleball"
      aria-labelledby="pickleball-title"
      className="relative overflow-hidden bg-ink-2 py-24 md:py-32 lg:py-40"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -left-40 size-[36rem] rounded-full bg-ember/10 blur-[120px]"
      />
      <div className="shell relative grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5 lg:pr-6">
          <SportChapter index="02" name="Pickleball" />
          <h2 id="pickleball-title" className="display mt-6 text-[clamp(4.2rem,21vw,7rem)] lg:text-[clamp(6rem,8.4vw,9rem)]">
            <MaskedLines lines={["Find your", <>rally<span className="text-ember">.</span></>]} />
          </h2>

          <ul className="mt-8 space-y-3 md:mt-10">
            {LINES.map((line, i) => (
              <motion.li
                key={line}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.1 }}
                className="flex items-center gap-4 text-lg text-white/85 md:text-xl"
              >
                <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-[#e9f542] shadow-[0_0_18px_rgb(233_245_66/0.6)]" />
                {line}
              </motion.li>
            ))}
          </ul>

          <Reveal delay={0.35} className="mt-10 hidden lg:block">
            <Button onClick={() => enquiry.open("pickleball")} icon={<ArrowRight />}>
              Explore pickleball
            </Button>
          </Reveal>
        </div>

        <motion.div ref={frameRef} style={{ y: frameY }} className="relative lg:col-span-7">
          <div className="relative mx-auto aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] vwide:aspect-[16/11] lg:rounded-[2rem]">
            <ResponsiveVideo
              name="pickleball"
              alt="Pickleball players rallying at the net on an indoor court"
              positionMobile="50% 45%"
              positionDesktop="50% 50%"
              controlClassName="top-4 right-4"
            />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-2/70 via-transparent to-transparent" />
            <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-white/10 ring-inset" />
          </div>
          {/* Corner brackets framing the footage. */}
          <span aria-hidden className="absolute -top-3 -left-3 size-10 border-t-2 border-l-2 border-ember lg:-top-4 lg:-left-4" />
          <span aria-hidden className="absolute -right-3 -bottom-3 size-10 border-r-2 border-b-2 border-ember lg:-right-4 lg:-bottom-4" />
        </motion.div>

        <Reveal className="lg:hidden">
          <Button onClick={() => enquiry.open("pickleball")} icon={<ArrowRight />} className="w-full sm:w-auto">
            Explore pickleball
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
