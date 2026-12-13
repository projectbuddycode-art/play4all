const TONES: Record<string, string> = {
  new: "bg-sky-50 text-sky-800 border-sky-200",
  contacted: "bg-amber-50 text-amber-800 border-amber-200",
  interested: "bg-violet-50 text-violet-800 border-violet-200",
  converted: "bg-emerald-50 text-emerald-800 border-emerald-200",
  lost: "bg-zinc-100 text-zinc-600 border-zinc-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  expired: "bg-zinc-100 text-zinc-600 border-zinc-200",
  expiring_7: "bg-amber-50 text-amber-800 border-amber-200",
  expiring_3: "bg-orange-50 text-orange-800 border-orange-200",
  expires_today: "bg-red-50 text-red-700 border-red-200",
  renewed: "bg-sky-50 text-sky-800 border-sky-200",
  cancelled: "bg-zinc-100 text-zinc-600 border-zinc-200",
  sent: "bg-emerald-50 text-emerald-800 border-emerald-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  copied: "bg-zinc-50 text-zinc-600 border-zinc-200",
  open: "bg-ember/10 text-ember border-ember/30",
  completed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  high: "bg-red-50 text-red-700 border-red-200",
  normal: "bg-zinc-50 text-zinc-600 border-zinc-200",
  low: "bg-white text-zinc-500 border-zinc-200",
  confirmed_by_owner: "bg-emerald-50 text-emerald-800 border-emerald-200",
  awaiting_confirmation: "bg-amber-50 text-amber-800 border-amber-200",
  admitted: "bg-emerald-50 text-emerald-800 border-emerald-200",
  new_enquiry: "bg-sky-50 text-sky-800 border-sky-200",
  not_proceeding: "bg-zinc-100 text-zinc-600 border-zinc-200",
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  unpaid: "bg-amber-50 text-amber-800 border-amber-200",
  connected: "bg-emerald-50 text-emerald-800 border-emerald-200",
  not_configured: "bg-zinc-100 text-zinc-600 border-zinc-200",
  test_mode: "bg-amber-50 text-amber-800 border-amber-200",
  error: "bg-red-50 text-red-700 border-red-200",
};

export function StatusBadge({ value, label }: { value: string; label?: string }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold tracking-wide uppercase ${TONES[value] ?? "bg-zinc-50 text-zinc-600 border-zinc-200"}`}>
      {(label ?? value).replaceAll("_", " ")}
    </span>
  );
}
