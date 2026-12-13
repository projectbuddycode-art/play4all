import type { Metadata } from "next";
import { Suspense } from "react";
import { CrmProvider } from "@/lib/crm/context";
import { CrmShell } from "@/components/admin/CrmShell";
import { demoConversations } from "@/lib/demo/data";

export const metadata: Metadata = {
  title: "Play4All sample dashboard",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  const unread = demoConversations("all").reduce((s, c) => s + c.unread_count, 0);
  return (
    <CrmProvider mode="demo" basePath="/demo" email="Client preview">
      <Suspense fallback={<div className="admin-app min-h-screen" />}>
        <CrmShell unread={unread}>{children}</CrmShell>
      </Suspense>
    </CrmProvider>
  );
}
