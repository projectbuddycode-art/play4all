export function BarChart({ data, labelKey, valueKey }: { data: Record<string, string | number>[]; labelKey: string; valueKey: string }) {
  const max = Math.max(1, ...data.map((d) => Number(d[valueKey]) || 0));
  if (!data.length) return <p className="text-sm text-[var(--admin-muted)]">No data yet.</p>;
  return (
    <div className="space-y-3">
      {data.map((row) => {
        const value = Number(row[valueKey]) || 0;
        return (
          <div key={String(row[labelKey])}>
            <div className="mb-1 flex justify-between text-xs text-[var(--admin-muted)]">
              <span className="capitalize">{String(row[labelKey]).replaceAll("_", " ")}</span>
              <span>{value}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
              <div className="h-full rounded-full bg-ember" style={{ width: `${(value / max) * 100}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Sparkline({ points }: { points: { day: string; count: number }[] }) {
  if (!points.length) return <p className="text-sm text-[var(--admin-muted)]">No enquiries in this period.</p>;
  const w = 560;
  const h = 140;
  const max = Math.max(1, ...points.map((p) => p.count));
  const coords = points.map((p, i) => {
    const x = (i / Math.max(1, points.length - 1)) * (w - 16) + 8;
    const y = h - 16 - (p.count / max) * (h - 32);
    return `${x},${y}`;
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-36 w-full">
      <polyline fill="none" stroke="#FF6B24" strokeWidth="3" points={coords.join(" ")} />
      {points.map((p, i) => {
        const x = (i / Math.max(1, points.length - 1)) * (w - 16) + 8;
        const y = h - 16 - (p.count / max) * (h - 32);
        return <circle key={p.day} cx={x} cy={y} r="3.5" fill="#101827" />;
      })}
    </svg>
  );
}
