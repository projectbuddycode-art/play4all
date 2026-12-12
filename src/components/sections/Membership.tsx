"use client";

import { site, whatsappMessages } from "@/config/site";
import { whatsappHref } from "@/lib/contact";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { MaskedLines, Reveal } from "@/components/motion/Reveal";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ArrowRight, WhatsApp } from "@/components/ui/icons";
import { PlaceholderHint } from "@/components/ui/PlaceholderHint";

export function Membership() {
  const enquiry = useEnquiry();
  const { membership } = site;
  const wa = whatsappHref(whatsappMessages.membership);
  const price = new Intl.NumberFormat("en-IN").format(membership.startingPrice);

  return (
    <section
      id="membership"
      aria-labelledby="membership-title"
      className="relative isolate overflow-hidden bg-ink-2 py-24 md:py-32 lg:py-40"
    >
      {/* Court-line backdrop and warm glow. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_85%_20%,rgb(255_107_36/0.18),transparent_65%)]" />
        <svg className="absolute top-1/2 left-1/2 h-[140%] w-auto -translate-x-1/2 -translate-y-1/2 text-white/[0.04]" viewBox="0 0 610 1340" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="1" y="1" width="608" height="1338" />
          <path d="M46 1V1339M564 1V1339M1 670H609M1 472H609M1 868H609M1 77H609M1 1263H609M305 1V472M305 868V1339" />
        </svg>
      </div>

      <div className="shell grid gap-14 lg:grid-cols-12 lg:items-end lg:gap-10">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="eyebrow">Membership</p>
          </Reveal>
          <h2 id="membership-title" className="display mt-6 text-[clamp(3.6rem,17vw,6rem)] lg:text-[clamp(6rem,8.5vw,9.5rem)]">
            <MaskedLines lines={["Your game", <>starts here<span className="text-ember">.</span></>]} />
          </h2>
          <Reveal delay={0.15} className="mt-8 max-w-xl space-y-4">
            <p className="text-xl font-medium text-white md:text-2xl">Find your place at Play4All Arena.</p>
            <p className="text-lg leading-relaxed text-mist">
              Make the arena your regular game. Tell us which sport you play and how often you&rsquo;d like to be on
              court, and our team will walk you through the current membership options.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.2} className="min-w-0 lg:col-span-5">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-ink/70 p-6 backdrop-blur-sm sm:p-10">
            <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-ember via-ember-soft to-transparent" />
            {membership.showStartingPrice ? (
              <>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-mist">Memberships from</p>
                <p className="mt-3 flex items-start gap-1 font-display leading-none font-extrabold" style={{ fontStretch: "66%" }}>
                  <span className="mt-3 text-4xl text-ember sm:text-5xl">{membership.currencySymbol}</span>
                  <span className="text-[6.5rem] tracking-tight sm:text-[8rem]">{price}</span>
                  {!membership.priceConfirmed && <span className="mt-3 text-3xl text-ember" aria-hidden>*</span>}
                </p>
                {!membership.priceConfirmed && (
                  <p className="mt-4 text-sm leading-relaxed text-white/55">
                    *Indicative starting price. Current plans, inclusions and validity are confirmed by our team when you
                    enquire.
                  </p>
                )}
                {!membership.priceConfirmed && <PlaceholderHint className="mt-4">Client to confirm ₹699 offer</PlaceholderHint>}
              </>
            ) : (
              <p className="display text-5xl">Plans for every kind of player.</p>
            )}

            <div className="mt-8 flex flex-col gap-3">
              <Button onClick={() => enquiry.open("membership")} icon={<ArrowRight />} className="w-full">
                Membership enquiry
              </Button>
              {wa ? (
                <ButtonLink href={wa} target="_blank" rel="noopener noreferrer" variant="outline" className="w-full">
                  <WhatsApp /> Ask on WhatsApp
                </ButtonLink>
              ) : (
                <Button variant="outline" onClick={() => enquiry.open("membership")} className="w-full">
                  <WhatsApp /> Ask on WhatsApp
                </Button>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
