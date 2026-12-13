"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId, useRef, useState } from "react";
import { enquiryInterests, site, type EnquiryInterest } from "@/config/site";
import { isWhatsAppConfigured, mailHref, normalizeIndianPhone, openWhatsApp, whatsappHref } from "@/lib/contact";
import { useHasMounted } from "@/lib/hooks";
import { ArrowRight, Check, WhatsApp } from "@/components/ui/icons";
import { buttonClass } from "@/components/ui/Button";
import { EASE } from "@/components/motion/Reveal";

type Props = {
  defaultInterest?: EnquiryInterest;
  idPrefix: string;
  autoFocusFirst?: boolean;
};

type Fields = {
  name: string;
  phone: string;
  interest: EnquiryInterest | "";
  date: string;
  time: string;
  batch: string;
  message: string;
};

type Errors = Partial<Record<"name" | "phone" | "interest", string>>;

const TIME_PREFERENCES = ["Early morning", "Morning", "Afternoon", "Evening", "Late evening", "Flexible"];

function validate(f: Fields): Errors {
  const errors: Errors = {};
  const name = f.name.trim();
  if (!name) errors.name = "Please enter your name.";
  else if (name.length < 2 || !/[a-zA-Z\u0900-\u0DFF]/.test(name)) errors.name = "Please enter a valid name.";
  if (!f.phone.trim()) errors.phone = "Please enter your phone number.";
  else if (!normalizeIndianPhone(f.phone)) errors.phone = "Enter a valid 10-digit Indian mobile number.";
  if (!f.interest) errors.interest = "Choose what you're enquiring about.";
  return errors;
}

function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

function composeMessage(f: Fields) {
  const interest = enquiryInterests.find((i) => i.id === f.interest)!;
  const batch = site.academy.schedule.find((b) => b.id === f.batch);
  const lines = [
    interest.message,
    "",
    `Name: ${f.name.trim()}`,
    `Phone: +91 ${normalizeIndianPhone(f.phone)}`,
    `Interested in: ${interest.label}`,
  ];
  if (f.interest === "academy" && batch) {
    lines.push(`Preferred batch: ${batch.period}${batch.group ? ` (${batch.group})` : ""}, ${batch.days}, ${batch.time}`);
  } else {
    if (f.date) lines.push(`Preferred date: ${formatDate(f.date)}`);
    if (f.time) lines.push(`Preferred time: ${f.time}`);
  }
  if (f.message.trim()) lines.push(`Message: ${f.message.trim()}`);
  return lines.join("\n");
}

const inputClass =
  "block w-full rounded-xl border border-white/12 bg-ink/60 px-4 min-h-12 text-base text-white placeholder:text-white/35 transition-colors outline-none hover:border-white/25 focus:border-ember focus:ring-2 focus:ring-ember/25 aria-[invalid=true]:border-red-400/80";

const labelClass = "mb-2 block text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-mist";

export function EnquiryForm({ defaultInterest, idPrefix, autoFocusFirst = false }: Props) {
  const uid = useId();
  const id = (field: string) => `${idPrefix}-${field}-${uid}`;
  const formRef = useRef<HTMLFormElement>(null);

  const [fields, setFields] = useState<Fields>({
    name: "",
    phone: "",
    interest: defaultInterest ?? "",
    date: "",
    time: "",
    batch: "",
    message: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<null | { channel: "crm" | "whatsapp" | "email" | "setup"; href: string | null; text: string }>(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const mounted = useHasMounted();
  const min = mounted ? todayISO() : undefined;

  const update = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    const next = { ...fields, [key]: value };
    setFields(next);
    if (touched) setErrors(validate(next));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setSubmitError(null);
    const found = validate(fields);
    setErrors(found);
    const firstInvalid = (["name", "phone", "interest"] as const).find((k) => found[k]);
    if (firstInvalid) {
      const target =
        firstInvalid === "interest"
          ? formRef.current?.querySelector<HTMLInputElement>(`input[name="${id("interest")}"]`)
          : formRef.current?.querySelector<HTMLInputElement>(`#${CSS.escape(id(firstInvalid))}`);
      target?.focus();
      return;
    }

    const text = composeMessage(fields);
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.name,
          phone: fields.phone,
          interest: fields.interest,
          date: fields.date || undefined,
          time: fields.time || undefined,
          batch: fields.batch || undefined,
          message: fields.message || undefined,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setSubmitError(payload.error || "We couldn’t save your enquiry just now. Please try again shortly.");
        return;
      }
    } catch {
      setSubmitError("We couldn’t save your enquiry just now. Please try again shortly.");
      return;
    } finally {
      setSubmitting(false);
    }

    const wa = whatsappHref(text);
    if (wa) {
      openWhatsApp(wa);
      setResult({ channel: "whatsapp", href: wa, text });
      return;
    }
    const interestLabel = enquiryInterests.find((i) => i.id === fields.interest)?.label ?? "Enquiry";
    const mail = mailHref(`${site.name} enquiry — ${interestLabel}`, text);
    if (mail) {
      window.location.href = mail;
      setResult({ channel: "email", href: mail, text });
      return;
    }
    setResult({ channel: "crm", href: null, text });
  };

  const copy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const reset = () => {
    setResult(null);
    setCopied(false);
    setTouched(false);
    setErrors({});
    setFields((f) => ({ ...f, date: "", time: "", batch: "", message: "" }));
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {result ? (
        <motion.div
          key="result"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.45, ease: EASE }}
          role="status"
          aria-live="polite"
          className="py-2"
        >
          {result.channel === "setup" ? (
            <div className="rounded-2xl border border-white/10 bg-ink/50 p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-ember">Copy and send</p>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-white/85">
                Your enquiry is ready. Copy the message below and send it to Play4All Arena on WhatsApp, or we&rsquo;ll
                get back to you as soon as the team is in touch.
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ember text-ink">
                <Check width={22} height={22} />
              </span>
              <div>
                <p className="display text-3xl">{result.channel === "crm" ? "Received." : "Almost there."}</p>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-mist">
                  {result.channel === "whatsapp"
                    ? "We’ve saved your enquiry. WhatsApp has also opened if you’d like to message the team directly."
                    : result.channel === "email"
                      ? "We’ve saved your enquiry. Your email app has opened if you’d like to send extra detail."
                      : "We’ve received your enquiry. Our team will get back to you shortly."}
                </p>
              </div>
            </div>
          )}

          <pre className="mt-5 max-h-56 overflow-auto rounded-2xl border border-white/10 bg-ink/70 p-4 font-sans text-[0.85rem] leading-relaxed whitespace-pre-wrap text-white/80">
            {result.text}
          </pre>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            {result.href && (
              <a
                href={result.href}
                target={result.channel === "whatsapp" ? "_blank" : undefined}
                rel={result.channel === "whatsapp" ? "noopener noreferrer" : undefined}
                className={buttonClass(result.channel === "whatsapp" ? "whatsapp" : "primary", "md", "flex-1")}
              >
                {result.channel === "whatsapp" ? "Open WhatsApp again" : "Open email again"}
              </a>
            )}
            <button type="button" onClick={copy} className={buttonClass("outline", "md", "flex-1")}>
              {copied ? "Copied" : "Copy message"}
            </button>
            <button type="button" onClick={reset} className={buttonClass("ghost", "md", "sm:px-3!")}>
              New enquiry
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          ref={formRef}
          noValidate
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="space-y-6"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor={id("name")} className={labelClass}>
                Name <span className="text-ember" aria-hidden>*</span>
              </label>
              <input
                id={id("name")}
                type="text"
                autoComplete="name"
                required
                data-autofocus={autoFocusFirst || undefined}
                value={fields.name}
                onChange={(e) => update("name", e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? id("name-error") : undefined}
                placeholder="Your full name"
                className={inputClass}
              />
              <FieldError id={id("name-error")} message={errors.name} />
            </div>
            <div>
              <label htmlFor={id("phone")} className={labelClass}>
                Phone number <span className="text-ember" aria-hidden>*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-base text-white/50">+91</span>
                <input
                  id={id("phone")}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  required
                  value={fields.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? id("phone-error") : undefined}
                  placeholder="98XXX XXXXX"
                  className={`${inputClass} pl-14`}
                />
              </div>
              <FieldError id={id("phone-error")} message={errors.phone} />
            </div>
          </div>

          <fieldset aria-describedby={errors.interest ? id("interest-error") : undefined}>
            <legend className={labelClass}>
              Interested in <span className="text-ember" aria-hidden>*</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {enquiryInterests.map((option) => {
                const checked = fields.interest === option.id;
                return (
                  <label
                    key={option.id}
                    className={`relative inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ember ${
                      checked
                        ? "border-ember bg-ember text-ink"
                        : "border-white/15 text-white/85 hover:border-white/40 hover:text-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name={id("interest")}
                      value={option.id}
                      checked={checked}
                      onChange={() => update("interest", option.id)}
                      className="sr-only"
                    />
                    {option.label}
                  </label>
                );
              })}
            </div>
            <FieldError id={id("interest-error")} message={errors.interest} />
          </fieldset>

          {fields.interest === "academy" ? (
            <div>
              <label htmlFor={id("batch")} className={labelClass}>
                Preferred batch <span className="font-normal normal-case tracking-normal text-white/40">(optional)</span>
              </label>
              <select
                id={id("batch")}
                value={fields.batch}
                onChange={(e) => update("batch", e.target.value)}
                className={`${inputClass} appearance-none bg-[url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23AAB2C0' stroke-width='1.6'><path d='m1 1.5 5 5 5-5'/></svg>")] bg-[position:right_1rem_center] bg-no-repeat pr-10`}
              >
                <option value="">Not sure yet</option>
                {site.academy.schedule.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.period}
                    {b.group ? ` (${b.group})` : ""} · {b.days} · {b.time}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor={id("date")} className={labelClass}>
                  Preferred date <span className="font-normal normal-case tracking-normal text-white/40">(optional)</span>
                </label>
                <input
                  id={id("date")}
                  type="date"
                  min={min}
                  value={fields.date}
                  onChange={(e) => update("date", e.target.value)}
                  className={`${inputClass} [color-scheme:dark]`}
                />
              </div>
              <div>
                <label htmlFor={id("time")} className={labelClass}>
                  Preferred time <span className="font-normal normal-case tracking-normal text-white/40">(optional)</span>
                </label>
                <select
                  id={id("time")}
                  value={fields.time}
                  onChange={(e) => update("time", e.target.value)}
                  className={`${inputClass} appearance-none bg-[url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23AAB2C0' stroke-width='1.6'><path d='m1 1.5 5 5 5-5'/></svg>")] bg-[position:right_1rem_center] bg-no-repeat pr-10`}
                >
                  <option value="">Any time</option>
                  {TIME_PREFERENCES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <label htmlFor={id("message")} className={labelClass}>
              Message <span className="font-normal normal-case tracking-normal text-white/40">(optional)</span>
            </label>
            <textarea
              id={id("message")}
              rows={3}
              maxLength={600}
              value={fields.message}
              onChange={(e) => update("message", e.target.value)}
              placeholder="Group size, skill level, questions…"
              className={`${inputClass} h-auto min-h-24 resize-y py-3`}
            />
          </div>

          <div className="space-y-3 pt-1">
            {submitError ? (
              <p className="text-center text-sm text-red-300" role="alert">
                {submitError}
              </p>
            ) : null}
            <button type="submit" disabled={submitting} className={buttonClass(isWhatsAppConfigured ? "whatsapp" : "primary", "lg", "w-full")}>
              {isWhatsAppConfigured ? <WhatsApp width={20} height={20} /> : null}
              <span>{submitting ? "Sending…" : isWhatsAppConfigured ? "Send on WhatsApp" : "Send enquiry"}</span>
              {!isWhatsAppConfigured && <ArrowRight />}
            </button>
            <p className="text-center text-xs leading-relaxed text-white/45">
              This sends an enquiry — not a confirmed booking. Our team will reply with availability and details.
            </p>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="pt-2 text-sm text-red-300"
          role="alert"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
