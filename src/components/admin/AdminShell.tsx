"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/client";
import type { BusinessFilter } from "@/lib/crm/constants";
import { ToastProvider } from "./Toast";
import {
  IconAcademy,
  IconBell,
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

const NAV = [
  { href: "/admin", label: "Overview", icon: IconGrid },
  { href: "/admin/leads", label: "Leads", icon: IconLeads },
  { href: "/admin/customers", label: "Customers", icon: IconUsers },
  { href: "/admin/bookings", label: "Court enquiries", icon: IconCourt },
  { href: "/admin/memberships", label: "Memberships", icon: IconCard },
  { href: "/admin/academy", label: "Academy", icon: IconAcademy },
  { href: "/admin/follow-ups", label: "Follow-ups", icon: IconBell },
  { href: "/admin/whatsapp", label: "WhatsApp", icon: IconChat },
  { href: "/admin/settings", label: "Settings", icon: IconGear },
];

export function AdminShell({
  email,
  unread,
  children,
}: {
  email: string;
  unread: number;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <ToastProvider>
      <div className="admin-app flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-[var(--admin-navy)] text-white lg:flex">
          <Brand />
          <Nav path={path} unread={unread} />
        </aside>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button className="absolute inset-0 bg-black/50" aria-label="Close menu" onClick={() => setOpen(false)} />
            <aside className="relative flex h-full w-72 flex-col bg-[var(--admin-navy)] text-white">
              <div className="flex items-center justify-between px-4">
                <Brand />
                <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-white/10">
                  <IconClose />
                </button>
              </div>
              <Nav path={path} unread={unread} onNavigate={() => setOpen(false)} />
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[var(--admin-line)] bg-white/90 px-4 py-3 backdrop-blur-md">
            <button type="button" className="rounded-lg p-2 hover:bg-zinc-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <IconMenu />
            </button>
            <UnitSelect />
            <SearchBox />
            <Link href="/admin/follow-ups" className="relative rounded-lg p-2 text-[var(--admin-muted)] hover:bg-zinc-100" aria-label="Follow-ups">
              <IconBell />
              {unread > 0 && (
                <span className="absolute top-1 right-1 grid size-4 place-items-center rounded-full bg-ember text-[0.6rem] font-bold text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Link>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="max-w-[12rem] truncate text-sm text-[var(--admin-muted)]">{email}</span>
              <LogoutButton />
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}

function Brand() {
  return (
    <div className="px-5 py-6">
      <p className="text-[0.65rem] font-semibold tracking-[0.22em] text-white/45 uppercase">Owner CRM</p>
      <p className="mt-1 text-lg font-semibold">Play4All</p>
    </div>
  );
}

function Nav({ path, unread, onNavigate }: { path: string; unread: number; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3 pb-6">
      {NAV.map((item) => {
        const active = item.href === "/admin" ? path === "/admin" : path.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
              active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon />
            <span className="flex-1">{item.label}</span>
            {item.href === "/admin/whatsapp" && unread > 0 && (
              <span className="rounded-full bg-ember px-1.5 text-[0.65rem] font-bold">{unread}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function UnitSelect() {
  const router = useRouter();
  const params = useSearchParams();
  const unit = (params.get("unit") as BusinessFilter) || "all";
  return (
    <select
      value={unit}
      onChange={(e) => {
        const next = new URLSearchParams(params.toString());
        if (e.target.value === "all") next.delete("unit");
        else next.set("unit", e.target.value);
        router.push(`?${next.toString()}`);
      }}
      className="admin-field max-w-[14rem] min-h-10"
      aria-label="Business unit"
    >
      <option value="all">Both businesses</option>
      <option value="arena">Play4All Arena</option>
      <option value="academy">Citi Smashers Academy</option>
    </select>
  );
}

function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      className="relative min-w-0 flex-1"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/admin/leads?q=${encodeURIComponent(q.trim())}`);
      }}
    >
      <IconSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-400" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search leads…"
        className="admin-field min-h-10 pl-10"
      />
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
