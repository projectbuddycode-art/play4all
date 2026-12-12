import { site, whatsappMessages } from "@/config/site";
import { mailHref, telHref, whatsappHref } from "@/lib/contact";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { MaskedLines, Reveal, RevealItem } from "@/components/motion/Reveal";
import { Clock, Mail, MapPin, Phone, WhatsApp } from "@/components/ui/icons";
import { PlaceholderHint } from "@/components/ui/PlaceholderHint";

const STEPS = [
  { title: "Tell us your game", text: "Court booking, membership or coaching — choose what you're after." },
  { title: "Send your enquiry", text: "It goes straight to our team on WhatsApp, pre-filled with your details." },
  { title: "Get on court", text: "We reply with availability and next steps. Then it's game on." },
];

export function Contact() {
  const wa = whatsappHref(whatsappMessages.booking);
  const tel = telHref();
  const mail = mailHref();
  const { location, contact } = site;
  const address = [location.streetAddress, location.city, location.region].filter(Boolean).join(", ");

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden bg-ink-2 py-24 md:py-32 lg:py-40">
      <div aria-hidden className="pointer-events-none absolute -right-40 -bottom-40 size-[40rem] rounded-full bg-ember/10 blur-[140px]" />
      <div className="shell relative grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow">Enquire</p>
          </Reveal>
          <h2 id="contact-title" className="display mt-6 text-[clamp(3.6rem,17vw,5.5rem)] lg:text-[clamp(5rem,7vw,7.5rem)]">
            <MaskedLines
              lines={[
                "Let's get you",
                <span key="playing">
                  playing<span className="text-ember">.</span>
                </span>,
              ]}
            />
          </h2>
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-mist">
              Court bookings, memberships and badminton coaching — send us an enquiry and our team will get back to you.
            </p>
          </Reveal>

          <ol className="mt-10 space-y-6">
            {STEPS.map((s, i) => (
              <RevealItem key={s.title} delay={0.1 + i * 0.08} className="flex gap-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ember/60 text-sm font-semibold text-ember">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold text-white">{s.title}</p>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-mist">{s.text}</p>
                </div>
              </RevealItem>
            ))}
          </ol>

          <Reveal delay={0.2}>
            <ul className="mt-12 space-y-4 border-t border-white/10 pt-8 text-[0.98rem]">
              <li className="flex items-start gap-4">
                <MapPin className="mt-0.5 shrink-0 text-ember" />
                <div className="space-y-2">
                  {location.mapsUrl ? (
                    <a href={location.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-white underline-offset-4 hover:underline">
                      {address}
                    </a>
                  ) : (
                    <p className="text-white">{address}</p>
                  )}
                  {!location.streetAddress && <PlaceholderHint>Add full address &amp; map link</PlaceholderHint>}
                </div>
              </li>
              <li className="flex items-start gap-4">
                <WhatsApp className="mt-0.5 shrink-0 text-whatsapp" />
                {wa ? (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="text-white underline-offset-4 hover:underline">
                    Chat with us on WhatsApp
                  </a>
                ) : (
                  <PlaceholderHint>Add WhatsApp business number</PlaceholderHint>
                )}
              </li>
              <li className="flex items-start gap-4">
                <Phone className="mt-0.5 shrink-0 text-ember" />
                {tel ? (
                  <a href={tel} className="text-white underline-offset-4 hover:underline">
                    {contact.phone}
                  </a>
                ) : (
                  <PlaceholderHint>Add phone number</PlaceholderHint>
                )}
              </li>
              <li className="flex items-start gap-4">
                <Mail className="mt-0.5 shrink-0 text-ember" />
                {mail ? (
                  <a href={mail} className="text-white underline-offset-4 hover:underline">
                    {contact.email}
                  </a>
                ) : (
                  <PlaceholderHint>Add email address</PlaceholderHint>
                )}
              </li>
              <li className="flex items-start gap-4">
                <Clock className="mt-0.5 shrink-0 text-ember" />
                {contact.hours ? <p className="text-white">{contact.hours}</p> : <PlaceholderHint>Add opening hours</PlaceholderHint>}
              </li>
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="lg:col-span-7">
          <div className="rounded-[1.75rem] border border-white/10 bg-ink/70 p-6 sm:p-10 lg:p-12">
            <h3 className="display text-4xl md:text-5xl">Send an enquiry</h3>
            <p className="mt-3 mb-8 text-mist">Takes under a minute. Fields marked * are required.</p>
            <EnquiryForm idPrefix="contact" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
