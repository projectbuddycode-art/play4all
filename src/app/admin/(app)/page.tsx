import { requireOwner } from "@/lib/crm/auth";
import { parseUnit } from "@/lib/crm/filter";
import { getDashboardMetrics, getRecentActivities, getUpcomingFollowUps, unitIdForFilter } from "@/lib/crm/queries";
import { DashboardView } from "@/components/admin/DashboardView";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string; range?: string }>;
}) {
  const { supabase } = await requireOwner();
  const sp = await searchParams;
  const unit = parseUnit(sp.unit);
  const range = sp.range === "7" || sp.range === "30" ? sp.range : "14";
  const unitId = await unitIdForFilter(supabase, unit);
  const [metrics, activities, followUps] = await Promise.all([
    getDashboardMetrics(supabase, unit, Number(range)),
    getRecentActivities(supabase, unitId),
    getUpcomingFollowUps(supabase, unitId),
  ]);

  return (
    <DashboardView
      basePath="/admin"
      range={range}
      unit={unit}
      metrics={metrics}
      activities={activities.map((a) => ({
        id: a.id as string,
        description: a.description as string,
        created_at: a.created_at as string,
        name: extractName(a),
      }))}
      followUps={followUps.map((f) => ({
        id: f.id as string,
        title: f.title as string,
        due_at: f.due_at as string,
        name: extractName(f),
      }))}
    />
  );
}

function extractName(row: unknown) {
  if (!row || typeof row !== "object") return undefined;
  const r = row as Record<string, unknown>;
  const customers = r.customers ?? (r.leads as Record<string, unknown> | undefined)?.customers;
  if (!customers) return undefined;
  const c = Array.isArray(customers) ? customers[0] : customers;
  if (c && typeof c === "object" && "full_name" in c) return String((c as { full_name?: string }).full_name ?? "");
  return undefined;
}
