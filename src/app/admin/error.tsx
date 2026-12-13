"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <div className="admin-app grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-md rounded-3xl border border-[var(--admin-line)] bg-white p-8">
        <h1 className="text-xl font-semibold">This page could not be opened</h1>
        <p className="mt-2 text-sm text-[var(--admin-muted)]">
          The business dashboard hit a problem. If this keeps happening after you sign in, the live connection may not be set up yet.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="rounded-full bg-ember px-5 py-2 text-sm font-semibold text-ink">
            Try again
          </button>
          <a href="/admin" className="rounded-full border border-[var(--admin-line)] px-5 py-2 text-sm font-medium">
            Back to dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
