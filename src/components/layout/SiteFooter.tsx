"use client";

import { site, whatsappMessages } from "@/config/site";
import { mailHref, telHref, whatsappHref } from "@/lib/contact";
import { scrollToSection } from "@/lib/hooks";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { Logo } from "@/components/ui/Logo";
import { Button, ButtonLink } from "@/components/ui/Button";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { ArrowRight, ArrowUpRight, WhatsApp } from "@/components/ui/icons";

const COLUMNS = [
  {
    title: "Sports",
    links: [
      { id: "badminton", label: "Badminton" },
      { id: "pickleball", label: "Pickleball" },
      { id: "table-tennis", label: "Table Tennis" },
    ],
  },
  {
    title: "Arena",
    links: [
      { id: "membership", label: "Membership" },
      { id: "academy", label: "Citi Smashers Academy" },
      { id: "community", label: "Community" },
      { id: "gallery", label: "Gallery" },
    ],
  },
];

export function SiteFooter() {
  const enquiry = useEnquiry();
  const wa = whatsappHref(whatsappMessages.general);
  const tel = telHref();
  const mail = mailHref();
  const year = new Date().getFullYear();

  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToSection(id);
  };

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-ink">
      <div className="shell pt-20 pb-10 md:pt-28">
        <div className="flex flex-col gap-10 border-b border-white/10 pb-16 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="display text-[clamp(3rem,13vw,5.5rem)] lg:text-[7rem]">
              Ready to <span className="text-ember">play?</span>
            </p>
            <p className="mt-5 max-w-md text-lg text-mist">Membership, court bookings and coaching — one message away.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => enquiry.open("membership")} icon={<ArrowRight />}>
              Membership enquiry
            </Button>
            {wa ? (
              <ButtonLink href={wa} target="_blank" rel="noopener noreferrer" variant="outline">
                <WhatsApp /> WhatsApp
              </ButtonLink>
            ) : (
              <Button variant="outline" onClick={() => enquiry.open("general")}>
                <WhatsApp /> WhatsApp
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <Logo size="lg" />
            <p className="mt-6 max-w-xs text-[0.95rem] leading-relaxed text-mist">
              Indoor badminton, pickleball and table tennis in {site.location.city}. Home of {site.academy.name}.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title} className="lg:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/45">{col.title}</p>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.id}>
                    <a href={`#${l.id}`} onClick={jump(l.id)} className="text-white/85 transition-colors hover:text-ember">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="sm:col-span-2 lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/45">Contact</p>
            <ul className="mt-5 space-y-3 text-white/85">
              <li>
                {[site.location.streetAddress, site.location.city, site.location.region].filter(Boolean).join(", ")}
              </li>
              {tel && (
                <li>
                  <a href={tel} className="transition-colors hover:text-ember">
                    {site.contact.phone}
                  </a>
                </li>
              )}
              {mail && (
                <li>
                  <a href={mail} className="transition-colors hover:text-ember">
                    {site.contact.email}
                  </a>
                </li>
              )}
              <li>
                <a href="#contact" onClick={jump("contact")} className="inline-flex items-center gap-1.5 transition-colors hover:text-ember">
                  Send an enquiry <ArrowUpRight width={16} height={16} />
                </a>
              </li>
            </ul>
            <div className="mt-6">
              <SocialLinks />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 pt-8 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <a href="#home" onClick={jump("home")} className="inline-flex items-center gap-2 self-start transition-colors hover:text-white sm:self-auto">
            Back to top <ArrowUpRight width={14} height={14} className="-rotate-45" />
          </a>
        </div>
      </div>

      <p
        aria-hidden
        className="display pointer-events-none -mb-[0.18em] text-center text-[25vw] leading-none text-white/[0.035] select-none"
      >
        Play4All
      </p>
    </footer>
  );
}
