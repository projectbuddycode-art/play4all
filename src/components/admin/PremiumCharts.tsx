import { SOURCE_PLAIN } from "@/lib/crm/copy";

function ChartCard({ title, hint, children, empty }: { title: string; hint: string; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="rounded-2xl border border-[var(--admin-line)] bg-white p-5 shadow-[0_10px_40px_-24px_rgb(16_24_39/0.35)]">
      <h2 className="text-base font-semibold text-[var(--admin-ink)]">{title}</h2>
      <p className="mt-1 text-sm text-[var(--admin-muted)]">{hint}</p>
      <div className="mt-4">{empty ? <p className="py-8 text-center text-sm text-[var(--admin-muted)]">Nothing to show yet.</p> : children}</div>
    </div>
  );
}

export function LineAreaChart({
  title,
  hint,
  points,
  valueKey = "count",
}: {
  title: string;
  hint: string;
  points: { day: string; count?: number; amount?: number }[];
  valueKey?: "count" | "amount";
}) {
  const values = points.map((p) => Number(p[valueKey] ?? 0));
  const empty = !points.length || values.every((v) => v === 0);
  const w = 640;
  const h = 180;
  const max = Math.max(1, ...values);
  const coords = points.map((p, i) => {
    const x = (i / Math.max(1, points.length - 1)) * (w - 24) + 12;
    const y = h - 28 - (Number(p[valueKey] ?? 0) / max) * (h - 48);
    return [x, y] as const;
  });
  const line = coords.map(([x, y]) => `${x},${y}`).join(" ");
  const area = `12,${h - 28} ${line} ${w - 12},${h - 28}`;
  return (
    <ChartCard title={title} hint={hint} empty={empty}>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-44 w-full">
        <defs>
          <linearGradient id="emberFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF6B24" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FF6B24" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <polygon points={area} fill="url(#emberFill)" />
        <polyline fill="none" stroke="#FF6B24" strokeWidth="3" strokeLinejoin="round" points={line} />
        {coords.map(([x, y], i) => (
          <circle key={points[i].day} cx={x} cy={y} r="3.2" fill="#101827" />
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-[0.65rem] text-[var(--admin-muted)]">
        <span>{points[0]?.day?.slice(5)}</span>
        <span>{points[points.length - 1]?.day?.slice(5)}</span>
      </div>
    </ChartCard>
  );
}

export function DonutChart({
  title,
  hint,
  data,
  labelKey,
}: {
  title: string;
  hint: string;
  data: Record<string, string | number>[];
  labelKey: string;
}) {
  const total = data.reduce((s, d) => s + Number(d.count ?? 0), 0);
  const colors = ["#FF6B24", "#101827", "#5B6576", "#C4CAD4", "#FFB48A", "#182235"];
  let acc = 0;
  const slices = data.map((d, i) => {
    const value = Number(d.count ?? 0);
    const start = acc / Math.max(total, 1);
    acc += value;
    const end = acc / Math.max(total, 1);
    return { label: String(d[labelKey]).replaceAll("_", " "), value, start, end, color: colors[i % colors.length] };
  });
  const arc = (s: number, e: number) => {
    const a = (v: number) => {
      const rad = 2 * Math.PI * v - Math.PI / 2;
      return [80 + 52 * Math.cos(rad), 80 + 52 * Math.sin(rad)];
    };
    const [x1, y1] = a(s);
    const [x2, y2] = a(Math.max(s + 0.0001, e));
    const large = e - s > 0.5 ? 1 : 0;
    return `M ${x1} ${y1} A 52 52 0 ${large} 1 ${x2} ${y2}`;
  };
  return (
    <ChartCard title={title} hint={hint} empty={total === 0}>
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <svg viewBox="0 0 160 160" className="h-40 w-40 shrink-0">
          <circle cx="80" cy="80" r="52" fill="none" stroke="#EEF1F6" strokeWidth="18" />
          {slices.filter((s) => s.value > 0).map((s) => (
            <path key={s.label} d={arc(s.start, s.end)} fill="none" stroke={s.color} strokeWidth="18" />
          ))}
          <text x="80" y="84" textAnchor="middle" className="fill-[var(--admin-ink)]" fontSize="18" fontWeight="700">
            {total}
          </text>
        </svg>
        <ul className="w-full space-y-2 text-sm">
          {slices.map((s) => (
            <li key={s.label} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 capitalize">
                <span className="size-2.5 rounded-full" style={{ background: s.color }} />
                {SOURCE_PLAIN[s.label] ?? s.label}
              </span>
              <span className="font-medium">{s.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}

export function HBarChart({
  title,
  hint,
  data,
  labelKey,
}: {
  title: string;
  hint: string;
  data: Record<string, string | number>[];
  labelKey: string;
}) {
  const max = Math.max(1, ...data.map((d) => Number(d.count ?? 0)));
  return (
    <ChartCard title={title} hint={hint} empty={!data.length || data.every((d) => !d.count)}>
      <div className="space-y-3">
        {data.map((row) => {
          const value = Number(row.count ?? 0);
          const label = String(row[labelKey]).replaceAll("-", " ").replaceAll("_", " ");
          return (
            <div key={label}>
              <div className="mb-1 flex justify-between text-xs text-[var(--admin-muted)]">
                <span className="capitalize">{SOURCE_PLAIN[label] ?? label}</span>
                <span>{value}</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-zinc-100">
                <div className="h-full rounded-full bg-ember transition-[width] duration-500" style={{ width: `${(value / max) * 100}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </ChartCard>
  );
}

export function FunnelChart({ title, hint, data }: { title: string; hint: string; data: { status: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const colors = ["#FF6B24", "#FF8A50", "#101827", "#2F9E6A", "#8B93A1"];
  return (
    <ChartCard title={title} hint={hint} empty={data.every((d) => d.count === 0)}>
      <div className="space-y-2">
        {data.map((step, i) => (
          <div key={step.status} className="flex items-center gap-3">
            <div
              className="flex h-10 items-center justify-center rounded-xl text-sm font-semibold text-white"
              style={{ width: `${40 + (step.count / max) * 60}%`, background: colors[i % colors.length] }}
            >
              {step.count}
            </div>
            <span className="text-sm text-[var(--admin-muted)]">{step.status}</span>
          </div>
        ))}
      </div>
    </ChartCard>
  );
}
