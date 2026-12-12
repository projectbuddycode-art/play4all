"use client";

import { motion } from "framer-motion";
import { site, whatsappMessages } from "@/config/site";
import { whatsappHref } from "@/lib/contact";
import { ResponsiveVideo } from "@/components/media/ResponsiveVideo";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { EASE, MaskedLines, Reveal } from "@/components/motion/Reveal";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ArrowRight, Clock, WhatsApp } from "@/components/ui/icons";
import { PlaceholderHint } from "@/components/ui/PlaceholderHint";

const PILLARS = [
  { title: "Personal coaching", text: "Attention on your grip, footwork and shot selection, session by session." },
  { title: "Consistent practice", text: "Regular batches that turn good habits into instinct." },
  { title: "Skill development", text: "Structured drills that build technique from the basics up." },
  { title: "Discipline", text: "Showing up, warming up and putting in the work — every time." },
  { title: "Confidence", text: "Belief that grows with every rally you win and every shot you master." },
  { title: "Progress", text: "Steady improvement you can see on court and feel in your game." },
];

export function Academy() {
  const enquiry = useEnquiry();
  const { academy } = site;
  const wa = whatsappHref(whatsappMessages.academy);

  return (
    <section id="academy" aria-labelledby="academy-title" className="relative bg-ink">
      {/* Brand film */}
      <div className="relative isolate flex min-h-[88svh] flex-col justify-end overflow-hidden vwide:min-h-[46rem] vwide:h-[92svh]">
        <ResponsiveVideo
          name="academy"
          alt="A Citi Smashers Academy coach guiding young badminton players through drills"
          positionMobile="50% 40%"
          positionDesktop="50% 35%"
          className="-z-10"
          controlClassName="top-20 right-5 md:right-10 lg:top-24"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[75%] bg-gradient-to-t from-ink via-ink/75 to-transparent" />
          <div className="vignette absolute inset-0" />
        </div>

        <div className="shell relative pb-14 md:pb-20">
          <Reveal y={12}>
            <p className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-ink/40 py-2 pr-4 pl-2 text-[0.68rem] font-semibold whitespace-nowrap uppercase tracking-[0.14em] text-white backdrop-blur-md sm:text-xs sm:tracking-[0.22em]">
              <span className="rounded-full bg-ember px-2.5 py-1 text-[0.65rem] text-ink">Academy</span>
              {academy.name}
            </p>
          </Reveal>
          <h2 id="academy-title" className="display mt-6 text-[clamp(3.9rem,19vw,6.5rem)] md:text-[clamp(6.5rem,11vw,11rem)]">
            <MaskedLines lines={["Built through", <>practice<span className="text-ember">.</span></>]} />
          </h2>
          <Reveal delay={0.2} className="mt-6 max-w-xl md:mt-8">
            <p className="text-lg leading-relaxed text-white/85 md:text-xl">
              Learn the game. Build your confidence. Improve with every session.
            </p>
          </Reveal>
        </div>
      </div>

      <div className="shell pt-12 pb-24 md:pt-20 md:pb-32 lg:pb-40">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">Badminton coaching</p>
            <p className="mt-6 text-2xl leading-snug font-medium text-white md:text-3xl">
              {academy.name} is the badminton coaching programme at Play4All Arena — for kids and adults who want to
              learn properly and keep getting better.
            </p>
            <p className="mt-5 text-lg leading-relaxed text-mist">
              Sessions focus on technique, movement and match play, with regular batches that make practice a habit.
            </p>
          </Reveal>

          <ol className="grid gap-x-8 sm:grid-cols-2 lg:col-span-7">
            {PILLARS.map((p, i) => (
              <motion.li
                key={p.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                transition={{ duration: 0.7, ease: EASE, delay: (i % 2) * 0.08 }}
                className="group border-t border-white/10 py-6"
              >
                <div className="flex items-baseline gap-4">
                  <span className="text-xs font-semibold tabular-nums text-ember">0{i + 1}</span>
                  <div>
                    <h3 className="display text-[1.9rem] transition-colors group-hover:text-ember">{p.title}</h3>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-mist">{p.text}</p>
                  </div>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>

        {/* Batch schedule */}
        <Reveal className="mt-20 md:mt-28">
          <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-ink-2">
            <div className="flex flex-col gap-4 border-b border-white/10 p-7 sm:p-10 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow">Batch timings</p>
                <h3 className="display mt-4 text-5xl md:text-6xl">Pick your session.</h3>
              </div>
              {!academy.scheduleConfirmed && (
                <div className="flex flex-col items-start gap-3 md:items-end">
                  <p className="text-sm text-white/55">Timings may change — please confirm when you enquire.</p>
                  <PlaceholderHint>Client to confirm batch timings</PlaceholderHint>
                </div>
              )}
            </div>
            <ul className="grid divide-y divide-white/10 md:grid-cols-2 md:divide-y-0 lg:grid-cols-4">
              {academy.schedule.map((batch, i) => (
                <li
                  key={batch.id}
                  className={`flex flex-col gap-3 px-6 py-6 sm:gap-4 sm:p-10 md:border-white/10 ${i % 2 === 1 ? "md:border-l" : ""} ${
                    i >= 2 ? "md:border-t lg:border-t-0" : ""
                  } ${i > 0 ? "lg:border-l" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    <p className="display text-3xl">{batch.period}</p>
                    {batch.group && (
                      <span className="rounded-full border border-ember/50 px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ember">
                        {batch.group}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-sm font-medium uppercase tracking-[0.14em] text-mist">{batch.days}</p>
                    <p className="flex items-center gap-2 text-xl font-semibold text-white">
                      <Clock width={18} height={18} className="text-ember" />
                      {batch.time}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => enquiry.open("academy")} icon={<ArrowRight />}>
            Enquire for coaching
          </Button>
          {wa ? (
            <ButtonLink href={wa} target="_blank" rel="noopener noreferrer" variant="outline">
              <WhatsApp /> Ask about coaching
            </ButtonLink>
          ) : (
            <Button variant="outline" onClick={() => enquiry.open("academy")}>
              <WhatsApp /> Ask about coaching
            </Button>
          )}
        </Reveal>
      </div>
    </section>
  );
}
