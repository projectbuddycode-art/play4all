"use client";

export default function DemoError({ reset }: { reset: () => void }) {
  return (
    <div className="rounded-2xl border border-[var(--admin-line)] bg-white p-8">
      <h1 className="text-xl font-semibold">This page could not be opened</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--admin-muted)]">
        The sample dashboard hit a problem. You can try again, or go back to the main sample view.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="rounded-full bg-ember px-5 py-2 text-sm font-semibold text-ink">
          Try again
        </button>
        <a href="/demo" className="rounded-full border border-[var(--admin-line)] px-5 py-2 text-sm font-medium">
          Back to sample dashboard
        </a>
      </div>
    </div>
  );
}
