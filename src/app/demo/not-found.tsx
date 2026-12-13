export default function DemoNotFound() {
  return (
    <div className="rounded-2xl border border-[var(--admin-line)] bg-white p-8">
      <h1 className="text-xl font-semibold">That sample record is not here</h1>
      <p className="mt-2 text-sm text-[var(--admin-muted)]">The link may be old, or the sample customer does not exist.</p>
      <a href="/demo/customers" className="mt-5 inline-flex rounded-full bg-ember px-5 py-2 text-sm font-semibold text-ink">
        View sample customers
      </a>
    </div>
  );
}
