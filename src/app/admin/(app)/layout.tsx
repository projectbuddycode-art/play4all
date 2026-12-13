import { Suspense } from "react";
import { requireOwner } from "@/lib/crm/auth";
import { CrmProvider } from "@/lib/crm/context";
import { CrmShell } from "@/components/admin/CrmShell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, supabase } = await requireOwner();
  const { count } = await supabase
    .from("whatsapp_conversations")
    .select("id", { count: "exact", head: true })
    .gt("unread_count", 0);

  return (
    <CrmProvider mode="live" basePath="/admin" email={user.email ?? "Owner"}>
      <Suspense fallback={<div className="admin-app min-h-screen bg-[var(--admin-bg)]" />}>
        <CrmShell unread={count ?? 0}>{children}</CrmShell>
      </Suspense>
    </CrmProvider>
  );
}
