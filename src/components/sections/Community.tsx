"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { site, whatsappMessages } from "@/config/site";
import { whatsappHref } from "@/lib/contact";
import { communityStills } from "@/lib/media";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { MaskedLines, Reveal } from "@/components/motion/Reveal";
import { Button, ButtonLink } from "@/components/ui/Button";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { WhatsApp } from "@/components/ui/icons";
import { PlaceholderHint } from "@/components/ui/PlaceholderHint";

const POINTS = [
  { title: "Play", text: "Find partners for your next game, whatever your level." },
  { title: "Connect", text: "Meet people who love the same sports you do." },
  { title: "Grow", text: "Improve alongside a community that keeps showing up." },
];

export function Community() {
  const enquiry = useEnquiry();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const yA = useTransform(scrollYProgress, [0, 1], ["6%", "-6%"]);
  const yB = useTransform(scrollYProgress, [0, 1], ["-4%", "8%"]);

  const communityLink = site.social.whatsappCommunity || whatsappHref(whatsappMessages.community);

  return (
    <section id="community" aria-labelledby="community-title" className="relative overflow-hidden bg-ink py-24 md:py-32 lg:py-40">
      <div className="shell grid items-center gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6 lg:pr-8">
          <Reveal>
            <p className="eyebrow">Community</p>
          </Reveal>
          <h2 id="community-title" className="display mt-6 text-[clamp(3.8rem,18.5vw,6.5rem)] lg:text-[clamp(6rem,8.5vw,9.5rem)]">
            <MaskedLines lines={["More than", <>a game<span className="text-ember">.</span></>]} />
          </h2>
          <Reveal delay={0.15}>
            <p className="mt-8 max-w-md text-xl leading-relaxed text-white/85">
              A place to play, connect and grow together.
            </p>
          </Reveal>

          <dl className="mt-10 space-y-0 border-t border-white/10">
            {POINTS.map((p, i) => (
              <Reveal key={p.title} delay={0.1 + i * 0.08} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-white/10 py-5">
                <dt className="display text-2xl text-ember">{p.title}</dt>
                <dd className="text-[0.98rem] leading-relaxed text-mist">{p.text}</dd>
              </Reveal>
            ))}
          </dl>

          <Reveal delay={0.2} className="mt-10 space-y-6">
            {communityLink ? (
              <ButtonLink href={communityLink} target="_blank" rel="noopener noreferrer" variant="whatsapp" className="w-full sm:w-auto">
                <WhatsApp /> Join on WhatsApp
              </ButtonLink>
            ) : (
              <Button variant="whatsapp" onClick={() => enquiry.open("general")} className="w-full sm:w-auto">
                <WhatsApp /> Join on WhatsApp
              </Button>
            )}
            {!site.social.whatsappCommunity && (
              <div>
                <PlaceholderHint>Add WhatsApp community invite link</PlaceholderHint>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-4">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/50">Follow the arena</p>
              <SocialLinks />
            </div>
          </Reveal>
        </div>

        <div ref={ref} className="relative grid grid-cols-2 gap-3 sm:gap-5 lg:col-span-6">
          <motion.figure style={{ y: yA }} className="relative mt-12 aspect-[3/4] overflow-hidden rounded-[1.5rem] sm:mt-20">
            <Image
              src={communityStills.highFive.src}
              alt={communityStills.highFive.alt}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover"
            />
          </motion.figure>
          <motion.div style={{ y: yB }} className="space-y-3 sm:space-y-5">
            <figure className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem]">
              <Image
                src={communityStills.coaching.src}
                alt={communityStills.coaching.alt}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover"
              />
            </figure>
            <figure className="relative aspect-square overflow-hidden rounded-[1.5rem]">
              <Image
                src={communityStills.arena.src}
                alt={communityStills.arena.alt}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover object-[50%_35%]"
              />
            </figure>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
