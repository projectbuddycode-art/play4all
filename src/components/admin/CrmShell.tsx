"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/client";
import type { BusinessFilter } from "@/lib/crm/constants";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import { ToastProvider } from "./Toast";
import {
  IconAcademy,
  IconBell,
  IconCalendar,
  IconCard,
  IconChat,
  IconCourt,
  IconGear,
  IconGrid,
  IconLeads,
  IconLogout,
  IconMenu,
  IconSearch,
  IconUsers,
  IconClose,
} from "./icons";

const ITEMS = [
  { suffix: "", label: COPY.nav.dashboard, icon: IconGrid },
  { suffix: "/leads", label: COPY.nav.enquiries, icon: IconLeads },
  { suffix: "/customers", label: COPY.nav.customers, icon: IconUsers },
  { suffix: "/bookings", label: COPY.nav.bookings, icon: IconCourt },
  { suffix: "/memberships", label: COPY.nav.memberships, icon: IconCard },
  { suffix: "/membership-reminders", label: COPY.nav.reminders, icon: IconCalendar },
  { suffix: "/academy", label: COPY.nav.academy, icon: IconAcademy },
  { suffix: "/follow-ups", label: COPY.nav.callbacks, icon: IconBell },
  { suffix: "/whatsapp", label: COPY.nav.whatsapp, icon: IconChat },
  { suffix: "/settings", label: COPY.nav.settings, icon: IconGear },
];

export function CrmShell({ unread, children }: { unread: number; children: React.ReactNode }) {
  const { mode, basePath, email } = useCrm();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <ToastProvider>
      <div className="admin-app flex min-h-screen">
        {mode === "demo" && (
          <div className="fixed top-0 right-0 left-0 z-[60] bg-[#101827] py-1.5 text-center text-[0.68rem] font-semibold tracking-[0.18em] text-ember uppercase">
            {COPY.demo.banner}
          </div>
        )}
        <aside className={`sticky hidden h-screen w-64 shrink-0 flex-col bg-[var(--admin-navy)] text-white lg:flex ${mode === "demo" ? "top-8" : "top-0"}`}>
          <Brand mode={mode} />
          <Nav path={path} unread={unread} basePath={basePath} />
        </aside>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button className="absolute inset-0 bg-black/50" aria-label="Close menu" onClick={() => setOpen(false)} />
            <aside className="relative flex h-full w-72 flex-col bg-[var(--admin-navy)] text-white">
              <div className="flex items-center justify-between px-4">
                <Brand mode={mode} />
                <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-white/10">
                  <IconClose />
                </button>
              </div>
              <Nav path={path} unread={unread} basePath={basePath} onNavigate={() => setOpen(false)} />
            </aside>
          </div>
        )}

        <div className={`flex min-w-0 flex-1 flex-col ${mode === "demo" ? "pt-8" : ""}`}>
          <header className="sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b border-[var(--admin-line)] bg-white/90 px-4 py-3 backdrop-blur-md">
            <button type="button" className="rounded-lg p-2 hover:bg-zinc-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <IconMenu />
            </button>
            <UnitSelect basePath={basePath} />
            <SearchBox basePath={basePath} />
            <Link href={`${basePath}/follow-ups`} className="relative rounded-lg p-2 text-[var(--admin-muted)] hover:bg-zinc-100" aria-label="Call Backs">
              <IconBell />
              {unread > 0 && (
                <span className="absolute top-1 right-1 grid size-4 place-items-center rounded-full bg-ember text-[0.6rem] font-bold text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Link>
            <div className="flex items-center gap-2">
              <div className="hidden text-right sm:block">
                <p className="max-w-[12rem] truncate text-sm font-medium">{mode === "demo" ? "Client preview" : email}</p>
                <p className="text-[0.65rem] tracking-wide text-[var(--admin-muted)] uppercase">{mode === "demo" ? "Sample view" : "Owner"}</p>
              </div>
              {mode === "live" ? <LogoutButton /> : null}
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}

function Brand({ mode }: { mode: string }) {
  return (
    <div className="px-5 py-6">
      <p className="text-[0.65rem] font-semibold tracking-[0.22em] text-white/45 uppercase">{mode === "demo" ? "Sample dashboard" : "Business dashboard"}</p>
      <p className="mt-1 text-lg font-semibold">Play4All</p>
    </div>
  );
}

function Nav({
  path,
  unread,
  basePath,
  onNavigate,
}: {
  path: string;
  unread: number;
  basePath: string;
  onNavigate?: () => void;
}) {
  const params = useSearchParams();
  const unit = params.get("unit");
  const q = unit ? `?unit=${unit}` : "";
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3 pb-6">
      {ITEMS.map((item) => {
        const href = `${basePath}${item.suffix}${q}`;
        const dest = `${basePath}${item.suffix}` || basePath;
        const active = item.suffix === "" ? path === basePath : path === dest || path.startsWith(`${dest}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.suffix || "home"}
            href={href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
              active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon />
            <span className="flex-1">{item.label}</span>
            {item.suffix === "/whatsapp" && unread > 0 && (
              <span className="rounded-full bg-ember px-1.5 text-[0.65rem] font-bold">{unread}</span>
            )}
            <span className="sr-only">{dest}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function UnitSelect({ basePath }: { basePath: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const unit = (params.get("unit") as BusinessFilter) || "all";
  return (
    <select
      value={unit}
      onChange={(e) => {
        const next = new URLSearchParams(params.toString());
        if (e.target.value === "all") next.delete("unit");
        else next.set("unit", e.target.value);
        const qs = next.toString();
        router.push(qs ? `${pathname}?${qs}` : pathname || basePath);
      }}
      className="admin-field max-w-[16rem] min-h-10"
      aria-label="Which business to view"
    >
      <option value="all">All Businesses</option>
      <option value="arena">Play4All Arena</option>
      <option value="academy">Citi Smashers Academy</option>
    </select>
  );
}

function SearchBox({ basePath }: { basePath: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState("");
  return (
    <form
      className="relative min-w-0 flex-1"
      onSubmit={(e) => {
        e.preventDefault();
        if (!q.trim()) return;
        const unit = params.get("unit");
        const extra = unit ? `&unit=${unit}` : "";
        router.push(`${basePath}/leads?q=${encodeURIComponent(q.trim())}${extra}`);
      }}
    >
      <IconSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400" />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search enquiries…" className="admin-field min-h-10 pl-10" />
    </form>
  );
}

function LogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="rounded-lg p-2 text-[var(--admin-muted)] hover:bg-zinc-100"
      aria-label="Log out"
      onClick={async () => {
        const supabase = createBrowserSupabase();
        await supabase?.auth.signOut();
        router.push("/admin/login");
        router.refresh();
      }}
    >
      <IconLogout />
    </button>
  );
}
