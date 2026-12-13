"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { formatIst, formatIstTime } from "@/lib/crm/time";
import { markConversationReadAction, sendWhatsAppTemplateAction, sendWhatsAppTextAction } from "@/app/admin/actions";
import { COPY } from "@/lib/crm/copy";
import { useCrm } from "@/lib/crm/context";
import { useToast } from "../Toast";
import { StatusBadge } from "../StatusBadge";

type Convo = {
  id: string;
  wa_id: string;
  unread_count: number;
  last_message_at: string | null;
  last_preview?: string | null;
  business_name?: string | null;
  customers: { full_name: string; phone: string; marketing_opt_in: boolean } | null;
};

type Msg = {
  id: string;
  direction: "in" | "out";
  body: string;
  status: string;
  created_at: string;
  template_name: string | null;
};

export function WhatsAppInbox({
  conversations,
  messages,
  selectedId,
  lead,
  templates,
  configured,
}: {
  conversations: Convo[];
  messages: Msg[];
  selectedId: string | null;
  lead: { id: string; status: string; interest: string } | null;
  templates: { template_name: string; language: string; approval_status: string; category: string }[];
  configured: boolean;
}) {
  const { mode, basePath } = useCrm();
  const selected = conversations.find((c) => c.id === selectedId) ?? null;
  const [mobilePane, setMobilePane] = useState<"list" | "thread">(selectedId ? "thread" : "list");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (selectedId && mode === "live") void markConversationReadAction(selectedId);
  }, [selectedId, mode]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => {
      const name = c.customers?.full_name?.toLowerCase() ?? "";
      const phone = (c.customers?.phone ?? c.wa_id).toLowerCase();
      const preview = c.last_preview?.toLowerCase() ?? "";
      return name.includes(q) || phone.includes(q) || preview.includes(q);
    });
  }, [conversations, query]);

  return (
    <div className="grid min-h-0 flex-1 overflow-hidden rounded-2xl border border-[var(--admin-line)] bg-white lg:grid-cols-[18rem_1fr_16rem]">
      <section className={`min-h-0 overflow-y-auto border-r border-[var(--admin-line)] ${mobilePane === "thread" ? "hidden lg:block" : "block"}`}>
        <div className="border-b border-[var(--admin-line)] p-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="admin-field min-h-10"
            placeholder="Search name or number…"
            aria-label="Search conversations"
          />
        </div>
        {filtered.length === 0 ? (
          <p className="p-6 text-sm text-[var(--admin-muted)]">No conversations match this search.</p>
        ) : (
          filtered.map((c) => (
            <Link
              key={c.id}
              href={`${basePath}/whatsapp?c=${c.id}`}
              onClick={() => setMobilePane("thread")}
              className={`block border-b border-[var(--admin-line)] px-4 py-3 ${c.id === selectedId ? "bg-zinc-50" : ""}`}
            >
              <div className="flex justify-between gap-2">
                <p className="font-medium">{c.customers?.full_name || c.wa_id}</p>
                {c.unread_count > 0 && (
                  <span className="grid min-w-5 place-items-center rounded-full bg-ember px-1 text-[0.65rem] font-bold text-white">
                    {c.unread_count}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--admin-muted)]">{c.customers?.phone || c.wa_id}</p>
              {c.business_name ? <p className="text-[0.65rem] text-[var(--admin-muted)]">{c.business_name}</p> : null}
              {c.last_preview ? <p className="mt-1 truncate text-xs text-[var(--admin-muted)]">{c.last_preview}</p> : null}
              <p className="text-[0.65rem] text-[var(--admin-muted)]">{formatIst(c.last_message_at)}</p>
            </Link>
          ))
        )}
      </section>

      <section className={`flex min-h-0 flex-col ${mobilePane === "list" ? "hidden lg:flex" : "flex"}`}>
        <div className="flex items-center justify-between border-b border-[var(--admin-line)] px-4 py-3 lg:hidden">
          <button type="button" className="text-sm" onClick={() => setMobilePane("list")}>
            Back
          </button>
          <p className="font-medium">{selected?.customers?.full_name}</p>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <p className="text-sm text-[var(--admin-muted)]">No messages in this conversation yet.</p>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex ${m.direction === "out" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                    m.direction === "out" ? "bg-ember text-ink" : "bg-zinc-100 text-[var(--admin-ink)]"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.body}</p>
                  <p className={`mt-1 text-[0.65rem] ${m.direction === "out" ? "text-ink/70" : "text-[var(--admin-muted)]"}`}>
                    {formatIstTime(m.created_at)} · {m.status.replaceAll("_", " ")}
                    {m.template_name ? ` · ${m.template_name}` : ""}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
        {selected && <Composer conversationId={selected.id} configured={configured} templates={templates} />}
      </section>

      <aside className="hidden overflow-y-auto border-l border-[var(--admin-line)] p-4 lg:block">
        {selected ? (
          <div className="space-y-3 text-sm">
            <p className="font-semibold">{selected.customers?.full_name}</p>
            <p className="text-[var(--admin-muted)]">{selected.customers?.phone || selected.wa_id}</p>
            {selected.business_name ? <p>{selected.business_name}</p> : null}
            <p>Happy to receive updates: {selected.customers?.marketing_opt_in ? "Yes" : "No"}</p>
            {lead ? (
              <div>
                <p className="admin-label">Related enquiry</p>
                <StatusBadge value={lead.status} />
                <p className="mt-1 capitalize">{lead.interest.replace("-", " ")}</p>
              </div>
            ) : (
              <p className="text-[var(--admin-muted)]">No linked enquiry.</p>
            )}
            {mode === "demo" ? <p className="text-xs text-amber-800">Sample conversation. Sending is turned off.</p> : null}
          </div>
        ) : (
          <p className="text-sm text-[var(--admin-muted)]">Select a conversation.</p>
        )}
      </aside>
    </div>
  );
}

function Composer({
  conversationId,
  configured,
  templates,
}: {
  conversationId: string;
  configured: boolean;
  templates: { template_name: string; language: string; approval_status: string }[];
}) {
  const toast = useToast();
  const router = useRouter();
  const { mode } = useCrm();
  const demo = mode === "demo";
  const [body, setBody] = useState("");
  const [template, setTemplate] = useState(templates[0]?.template_name ?? "");
  const [busy, setBusy] = useState(false);
  const approved = templates.filter((t) => t.approval_status === "approved");

  return (
    <div className="border-t border-[var(--admin-line)] p-3">
      {demo && <p className="mb-2 text-xs text-amber-800">{COPY.demo.composer}</p>}
      <form
        className="flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!body.trim()) return;
          if (demo) {
            toast.push(COPY.demo.blocked, "err");
            return;
          }
          setBusy(true);
          const result = await sendWhatsAppTextAction({ conversationId, body });
          setBusy(false);
          if (result.error) toast.push(result.error, "err");
          else {
            setBody("");
            toast.push("Message sent.");
            router.refresh();
          }
        }}
      >
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="admin-field"
          placeholder={demo ? COPY.demo.composer : configured ? "Type a reply…" : "WhatsApp is not connected yet"}
          disabled={demo || !configured || busy}
        />
        <button disabled={demo || !configured || busy} className="rounded-full bg-ember px-4 text-sm font-semibold text-ink disabled:opacity-50">
          Send
        </button>
      </form>
      <form
        className="mt-2 flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!template) return;
          if (demo) {
            toast.push(COPY.demo.blocked, "err");
            return;
          }
          setBusy(true);
          const result = await sendWhatsAppTemplateAction({ conversationId, templateName: template, language: "en", variables: [] });
          setBusy(false);
          if (result.error) toast.push(result.error, "err");
          else {
            toast.push("Template sent.");
            router.refresh();
          }
        }}
      >
        <select value={template} onChange={(e) => setTemplate(e.target.value)} className="admin-field min-h-10" disabled={demo || !configured}>
          <option value="">Approved template</option>
          {approved.map((t) => (
            <option key={`${t.template_name}-${t.language}`} value={t.template_name}>
              {t.template_name}
            </option>
          ))}
        </select>
        <button disabled={demo || !configured || busy || !template} className="rounded-full border px-4 text-sm font-medium disabled:opacity-50">
          Ready-made reply
        </button>
      </form>
    </div>
  );
}
