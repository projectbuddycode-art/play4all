"use client";

import { useEffect, useState } from "react";

export function Greeting({ intro }: { intro: string }) {
  const [hello, setHello] = useState("Hello");
  useEffect(() => {
    const h = new Date().getHours();
    setHello(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
  }, []);
  return (
    <div className="mb-6">
      <p className="text-[0.7rem] font-semibold tracking-[0.18em] text-ember uppercase">Play4All</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">{hello}</h1>
      <p className="mt-1 text-[var(--admin-muted)]">{intro}</p>
    </div>
  );
}
