"use client";

import { useEffect, useRef } from "react";

// Plays a short chime and flashes the tab title when a new order arrives.
export function NewOrderAlert({ pending }: { pending: number }) {
  const prev = useRef<number | null>(null);

  useEffect(() => {
    const base = "KBU-Canteen · My shop";
    document.title = pending > 0 ? `(${pending}) New order! · KBU-Canteen` : base;
    if (prev.current !== null && pending > prev.current) {
      try {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        [880, 1175].forEach((freq, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.frequency.value = freq;
          o.connect(g);
          g.connect(ctx.destination);
          const t = ctx.currentTime + i * 0.18;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
          o.start(t);
          o.stop(t + 0.32);
        });
      } catch {}
    }
    prev.current = pending;
  }, [pending]);

  return null;
}
