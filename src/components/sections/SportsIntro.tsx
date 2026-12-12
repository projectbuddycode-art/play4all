"use client";

import { motion } from "framer-motion";
import { scrollToSection } from "@/lib/hooks";
import { EASE, MaskedLines, Reveal } from "@/components/motion/Reveal";
import { ArrowRight } from "@/components/ui/icons";

const SPORTS = [
  {
    id: "badminton",
    name: "Badminton",
    line: "Indoor courts for singles, doubles and coaching.",
    image: "/images/posters/badminton-desktop.webp",
  },
  {
    id: "pickleball",
    name: "Pickleball",
    line: "The fast-growing paddle sport, made for social play.",
    image: "/images/posters/pickleball-desktop.webp",
  },
  {
    id: "table-tennis",
    name: "Table Tennis",
    line: "Quick-fire rallies for every level of player.",
    image: "/images/posters/table-tennis-desktop.webp",
  },
];

export function SportsIntro() {
  return (
    <section id="sports" aria-labelledby="sports-title" className="relative bg-ink py-24 md:py-32 lg:py-40">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="eyebrow">The sports</p>
            </Reveal>
            <h2 id="sports-title" className="display mt-6 text-[clamp(2.6rem,12vw,4.25rem)] lg:text-[5.25rem]">
              <MaskedLines lines={["Three sports.", <span key="a" className="text-ember">One arena.</span>]} />
            </h2>
          </div>
          <Reveal delay={0.15} className="lg:col-span-6 lg:col-start-7 lg:self-end">
            <p className="text-lg leading-relaxed text-mist md:text-xl">
              Play4All Arena is an indoor sports destination in Bengaluru built for badminton, pickleball and table
              tennis. Book a court with friends, become a member, or train with Citi Smashers Academy — whatever your
              game, there&rsquo;s a place for it here.
            </p>
          </Reveal>
        </div>

        <ol className="mt-16 border-t border-white/10 md:mt-24">
          {SPORTS.map((sport, i) => (
            <motion.li
              key={sport.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -8% 0px" }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.08 }}
              className="border-b border-white/10"
            >
              <a
                href={`#${sport.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(sport.id);
                }}
                className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 py-6 md:grid-cols-[4rem_1fr_1fr_auto] md:gap-x-8 md:py-9"
              >
                <span className="self-start pt-2 text-xs font-medium tabular-nums text-white/40 md:self-center md:pt-0 md:text-sm">
                  0{i + 1}
                </span>
                <span className="display text-[2.15rem] tracking-tight transition-colors duration-300 group-hover:text-ember sm:text-[2.5rem] md:text-5xl lg:text-6xl">
                  {sport.name}
                </span>
                <span className="col-start-2 row-start-2 text-[0.95rem] text-mist md:col-start-3 md:row-start-1 md:text-base">
                  {sport.line}
                </span>
                <span className="relative col-start-3 row-span-2 row-start-1 flex items-center gap-4 md:col-start-4 md:row-span-1">
                  <span className="relative hidden h-20 w-32 overflow-hidden rounded-xl md:block lg:h-24 lg:w-40">
                    <img
                      src={sport.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-110"
                    />
                  </span>
                  <span className="grid size-11 place-items-center rounded-full border border-white/20 transition-all duration-300 group-hover:border-ember group-hover:bg-ember group-hover:text-ink md:size-12">
                    <ArrowRight className="transition-transform duration-300 group-hover:rotate-90" />
                  </span>
                </span>
              </a>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
