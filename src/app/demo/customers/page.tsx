import Link from "next/link";
import { COPY } from "@/lib/crm/copy";
import { formatIst } from "@/lib/crm/time";
import { demoCustomers } from "@/lib/demo/data";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState } from "@/components/admin/EmptyState";

export default async function DemoCustomers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().toLowerCase();
  const rows = demoCustomers().filter((c) => {
    if (!q) return true;
    return c.full_name.toLowerCase().includes(q) || c.phone.includes(q) || (c.email?.toLowerCase().includes(q) ?? false);
  });
  return (
    <div>
      <PageHeader title={COPY.nav.customers} description={`${COPY.pages.customers} These names are sample only.`} />
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search name or number" className="admin-field max-w-xs min-h-10" />
        <button className="rounded-full border border-[var(--admin-line)] bg-white px-4 text-sm font-medium">Search</button>
      </form>
      {rows.length === 0 ? (
        <EmptyState title="No matching customers" body="Try a different name or number. All names here are sample only." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--admin-line)] bg-white">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="border-b border-[var(--admin-line)] bg-zinc-50 text-[0.7rem] tracking-[0.12em] text-[var(--admin-muted)] uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">How they found you</th>
                <th className="px-4 py-3">Since</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-b border-[var(--admin-line)] last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/demo/customers/${c.id}`} className="font-medium hover:text-ember">
                      {c.full_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{c.phone}</td>
                  <td className="px-4 py-3 capitalize">{c.source.replace("_", " ")}</td>
                  <td className="px-4 py-3 text-[var(--admin-muted)]">{formatIst(c.created_at, false)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
