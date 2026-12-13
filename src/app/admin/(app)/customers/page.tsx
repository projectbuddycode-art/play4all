import Link from "next/link";
import { requireOwner } from "@/lib/crm/auth";
import { formatIst } from "@/lib/crm/time";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { PAGE_SIZE } from "@/lib/crm/constants";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { supabase } = await requireOwner();
  const sp = await searchParams;
  const page = Number(sp.page || "1") || 1;
  const from = (page - 1) * PAGE_SIZE;
  let query = supabase
    .from("customers")
    .select("id, full_name, phone, email, source, created_at, marketing_opt_in", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  if (sp.q) query = query.or(`full_name.ilike.%${sp.q}%,phone.ilike.%${sp.q}%,email.ilike.%${sp.q}%`);
  const { data, count } = await query;
  const rows = data ?? [];

  return (
    <div>
      <PageHeader title="Customers" description="Everyone who has spoken to Play4All or Citi Smashers — in one place." />
      <form className="mb-4">
        <input name="q" defaultValue={sp.q} placeholder="Search name, phone or email" className="admin-field max-w-sm" />
      </form>
      {rows.length === 0 ? (
        <EmptyState title="No customers" body="People appear here after a website enquiry, WhatsApp message or a lead you create." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--admin-line)] bg-white">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-[var(--admin-line)] bg-zinc-50 text-[0.7rem] tracking-[0.12em] text-[var(--admin-muted)] uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Opt-in</th>
                <th className="px-4 py-3">Since</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-b border-[var(--admin-line)] last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/admin/customers/${c.id}`} className="font-medium hover:text-ember">
                      {c.full_name}
                    </Link>
                    <p className="text-[var(--admin-muted)]">{c.email}</p>
                  </td>
                  <td className="px-4 py-3">{c.phone}</td>
                  <td className="px-4 py-3 capitalize">{c.source.replace("_", " ")}</td>
                  <td className="px-4 py-3">{c.marketing_opt_in ? "Yes" : "No"}</td>
                  <td className="px-4 py-3 text-[var(--admin-muted)]">{formatIst(c.created_at, false)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {count ? <p className="mt-3 text-xs text-[var(--admin-muted)]">{count} customers</p> : null}
    </div>
  );
}
