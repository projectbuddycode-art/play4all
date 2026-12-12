"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { navItems, site, whatsappMessages, type NavId } from "@/config/site";
import { scrollToSection, useFocusTrap, useHasMounted, useScrollLock } from "@/lib/hooks";
import { enquireHref, WA_LINK_ATTRS, whatsappHref } from "@/lib/contact";
import { useEnquiry } from "@/components/enquiry/EnquiryProvider";
import { Logo } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";
import { ArrowUpRight, MapPin, WhatsApp } from "@/components/ui/icons";
import { EASE } from "@/components/motion/Reveal";

/** Page sections → the nav item they belong to. */
const SECTION_TO_NAV: Record<string, NavId> = {
  home: "home",
  sports: "sports",
  badminton: "sports",
  pickleball: "sports",
  "table-tennis": "sports",
  membership: "membership",
  academy: "academy",
  community: "community",
  gallery: "community",
  contact: "contact",
};

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState<NavId>("home");
  const mounted = useHasMounted();
  const enquiry = useEnquiry();
  const menuRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = Object.keys(SECTION_TO_NAV)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(SECTION_TO_NAV[entry.target.id]);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useScrollLock(menuOpen);
  useFocusTrap(menuRef, menuOpen, closeMenu);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (menuOpen) {
      setMenuOpen(false);
      // Wait for the scroll lock to release before scrolling.
      requestAnimationFrame(() => requestAnimationFrame(() => scrollToSection(id)));
    } else {
      scrollToSection(id);
    }
  };

  const wa = whatsappHref(whatsappMessages.booking);
  const enquire = enquireHref("general");
  const solid = scrolled || menuOpen;

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[100] -translate-y-24 rounded-full bg-ember px-5 py-3 text-sm font-semibold text-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <div ref={menuRef}>
      <header
        className={`fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-[background-color,border-color,backdrop-filter] duration-500 ${
          solid ? "border-b border-white/8 bg-ink/85 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="shell flex h-16 items-center justify-between gap-6 lg:h-20">
          <a href="#home" onClick={go("home")} aria-label={`${site.name} — home`} className="relative z-10 -my-2 py-2">
            <Logo />
          </a>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={go(item.id)}
                    aria-current={active === item.id ? "true" : undefined}
                    className={`relative block px-3 py-2 text-[0.78rem] font-medium whitespace-nowrap uppercase tracking-[0.12em] transition-colors xl:px-4 xl:text-[0.8rem] xl:tracking-[0.16em] ${
                      active === item.id ? "text-white" : "text-white/65 hover:text-white"
                    }`}
                  >
                    {item.label}
                    {active === item.id &&
                      (mounted ? (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-x-3 -bottom-0.5 h-0.5 bg-ember xl:inset-x-4"
                          transition={{ duration: 0.5, ease: EASE }}
                        />
                      ) : (
                        <span className="absolute inset-x-3 -bottom-0.5 h-0.5 bg-ember xl:inset-x-4" />
                      ))}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            {enquire ? (
              <a href={enquire} {...WA_LINK_ATTRS} className={buttonClass("primary", "md", "h-11 max-sm:hidden")}>
                Enquire now
              </a>
            ) : (
              <button
                type="button"
                onClick={() => enquiry.open("general")}
                className={buttonClass("primary", "md", "h-11 max-sm:hidden")}
              >
                Enquire now
              </button>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="relative z-10 grid size-11 place-items-center rounded-full border border-white/20 bg-ink/30 backdrop-blur-md transition-colors hover:border-white/50 lg:hidden"
            >
              <span className="relative block h-3 w-[18px]">
                <span
                  className={`absolute left-0 block h-[1.5px] w-full bg-white transition-transform duration-500 ease-out-expo ${
                    menuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 block h-[1.5px] bg-white transition-all duration-500 ease-out-expo ${
                    menuOpen ? "top-1/2 w-full -translate-y-1/2 -rotate-45" : "bottom-0 w-2/3"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-ember"
          style={{ scaleX: progress }}
        />
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 flex flex-col bg-ink lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_100%_0%,rgb(255_107_36/0.16),transparent_70%)]" />
            <nav aria-label="Mobile" className="shell relative flex flex-1 flex-col justify-center pt-[calc(5rem+env(safe-area-inset-top))]">
              <ul className="space-y-1">
                {navItems.map((item, i) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: EASE, delay: 0.15 + i * 0.05 }}
                  >
                    <a
                      href={`#${item.id}`}
                      onClick={go(item.id)}
                      data-autofocus={i === 0 || undefined}
                      aria-current={active === item.id ? "true" : undefined}
                      className="group flex items-baseline gap-4 py-1.5"
                    >
                      <span className="w-6 text-xs font-medium tabular-nums text-white/35">0{i + 1}</span>
                      <span
                        className={`display text-[2.9rem] transition-colors xs:text-[3.25rem] ${
                          active === item.id ? "text-ember" : "text-white group-hover:text-ember"
                        }`}
                      >
                        {item.label}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="shell relative space-y-3 pb-safe pt-6"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.45 }}
            >
              {enquire ? (
                <a
                  href={enquire}
                  {...WA_LINK_ATTRS}
                  onClick={() => setMenuOpen(false)}
                  className={buttonClass("primary", "lg", "w-full")}
                >
                  Enquire now <ArrowUpRight />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    enquiry.open("general");
                  }}
                  className={buttonClass("primary", "lg", "w-full")}
                >
                  Enquire now <ArrowUpRight />
                </button>
              )}
              {wa && (
                <a href={wa} {...WA_LINK_ATTRS} className={buttonClass("outline", "lg", "w-full")}>
                  <WhatsApp /> WhatsApp us
                </a>
              )}
              <p className="flex items-center justify-center gap-2 pt-2 text-xs uppercase tracking-[0.2em] text-white/45">
                <MapPin width={14} height={14} /> {site.location.city}, {site.location.region}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </>
  );
}
