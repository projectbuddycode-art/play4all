import { parseUnit } from "@/lib/crm/filter";
import { demoActivities, demoFollowUps, demoMetrics } from "@/lib/demo/data";
import { DEMO_CUSTOMERS } from "@/lib/demo/fixtures";
import { DashboardView } from "@/components/admin/DashboardView";

export default async function DemoDashboard({ searchParams }: { searchParams: Promise<{ unit?: string; range?: string }> }) {
  const sp = await searchParams;
  const unit = parseUnit(sp.unit);
  const range = sp.range === "7" || sp.range === "30" ? sp.range : "14";
  const metrics = demoMetrics(unit, Number(range));
  const activities = demoActivities(unit).map((a) => ({
    id: a.id,
    description: a.description,
    created_at: a.created_at,
    name: a.leads.customers.full_name,
  }));
  const followUps = demoFollowUps(unit).map((f) => ({
    id: f.id,
    title: f.title,
    due_at: f.due_at,
    name: DEMO_CUSTOMERS.find((c) => c.id === f.customer_id)?.full_name,
  }));
  return <DashboardView basePath="/demo" range={range} unit={unit} metrics={metrics} activities={activities} followUps={followUps} />;
}
