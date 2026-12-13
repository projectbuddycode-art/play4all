"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { confirmOwnerLogin } from "./actions";

export function LoginForm({ liveReady }: { liveReady: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const supabase = createBrowserSupabase();
    if (!supabase) {
      setError("The live dashboard is not connected yet. Open the sample dashboard instead — no password needed.");
      setBusy(false);
      return;
    }
    const { data, error: signError } = await supabase.auth.signInWithPassword({ email, password });
    if (signError) {
      setError("Could not sign in. Check the owner email and password.");
      setBusy(false);
      return;
    }
    const allowed = await confirmOwnerLogin();
    if (!allowed) {
      await supabase.auth.signOut();
      setError("This account is not authorised for the owner dashboard.");
      setBusy(false);
      return;
    }
    const next = new URLSearchParams(window.location.search).get("next");
    router.replace(next && next.startsWith("/admin") ? next : "/admin");
    router.refresh();
    void data;
  }

  return (
    <div className="admin-app grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-[var(--admin-line)] bg-white p-8 shadow-[0_24px_80px_-32px_rgb(16_24_39/0.45)]">
        <p className="text-[0.7rem] font-semibold tracking-[0.2em] text-ember uppercase">Play4All Arena</p>
        <h1 className="mt-2 text-2xl font-semibold">Owner sign in</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--admin-muted)]">
          Private dashboard for Play4All Arena and Citi Smashers Academy. There is no public registration.
        </p>

        <Link
          href="/demo"
          className="mt-6 flex h-12 w-full items-center justify-center rounded-full bg-ember text-sm font-semibold tracking-wide text-ink uppercase"
        >
          Open sample dashboard
        </Link>
        <p className="mt-2 text-center text-sm text-[var(--admin-muted)]">No password. Uses sample data only.</p>

        {!liveReady && (
          <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            The live owner dashboard is not connected yet. You can still look around using the sample dashboard above.
          </p>
        )}

        <div className="mt-8 border-t border-[var(--admin-line)] pt-6">
          <p className="text-sm font-medium">Already set up?</p>
          <p className="mt-1 text-sm text-[var(--admin-muted)]">Sign in with the owner email to use real business records.</p>
          <form onSubmit={onSubmit} className="mt-4 space-y-4">
            <div>
              <label className="admin-label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                className="admin-field"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="admin-label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                className="admin-field"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy || !liveReady}
              className="flex h-12 w-full items-center justify-center rounded-full border border-[var(--admin-line)] bg-white text-sm font-semibold tracking-wide uppercase disabled:opacity-60"
            >
              {busy ? "Signing in…" : "Sign in to live dashboard"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
