const WINDOW_MS = 24 * 60 * 60 * 1000;

export function withinCustomerServiceWindow(lastInboundAt: string | null | undefined) {
  if (!lastInboundAt) return false;
  const t = new Date(lastInboundAt).getTime();
  if (Number.isNaN(t)) return false;
  return Date.now() - t < WINDOW_MS;
}
