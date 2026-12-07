import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { signInWithGoogle } from '../../firebase';

/**
 * Countdown pill shown at the top of the screen during a guest preview.
 * Turns red and pulses for the last 10 seconds.
 */
export default function GuestTimer({ remaining, total }) {
  const [busy, setBusy] = useState(false);
  const secs = Math.max(0, Math.ceil(remaining / 1000));
  const urgent = secs <= 10;
  const frac = Math.max(0, Math.min(1, remaining / total));
  const R = 15;
  const C = 2 * Math.PI * R;
  const accent = urgent ? '#ef4444' : '#2563eb';

  const signIn = async () => {
    setBusy(true);
    try { await signInWithGoogle(); } catch { /* the sign-in screen shows errors; here we just reset */ }
    setBusy(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed inset-x-0 top-[calc(var(--topbar-h)+10px)] z-[58] flex justify-center px-3"
    >
      <div
        role="timer"
        aria-live="off"
        aria-label={`Guest preview: ${secs} seconds left`}
        className={`pointer-events-auto flex items-center gap-3 rounded-full bg-white/95 py-1.5 pl-1.5 pr-1.5 text-slate-900 shadow-[0_14px_40px_-10px_rgba(2,6,23,0.55)] ring-2 backdrop-blur-xl transition-colors ${urgent ? 'ring-red-500/80 animate-[ib-guest-pulse_1s_ease-in-out_infinite]' : 'ring-blue-600/60'}`}
      >
        <span className="relative flex h-10 w-10 items-center justify-center">
          <svg viewBox="0 0 36 36" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="18" cy="18" r={R} fill="none" stroke="#e2e8f0" strokeWidth="3.5" />
            <circle cx="18" cy="18" r={R} fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - frac)} style={{ transition: 'stroke-dashoffset 0.25s linear, stroke 0.3s' }} />
          </svg>
          <Clock className="h-4 w-4" style={{ color: accent }} aria-hidden="true" />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">Guest preview</span>
          <span className="text-[15px] font-semibold">
            <span className={`font-mono text-[20px] tabular-nums ${urgent ? 'text-red-600' : 'text-blue-700'}`}>0:{String(secs).padStart(2, '0')}</span>
            <span className="ml-1.5 text-slate-600">left</span>
          </span>
        </span>
        <button
          type="button"
          onClick={signIn}
          disabled={busy}
          className={`ml-1 h-10 rounded-full px-4 text-[14px] font-semibold text-white transition disabled:opacity-70 ${urgent ? 'bg-red-600 hover:bg-red-500' : 'bg-blue-600 hover:bg-blue-500'}`}
        >
          {busy ? 'Signing in…' : <><span className="sm:hidden">Sign in</span><span className="hidden sm:inline">Sign in to keep exploring</span></>}
        </button>
      </div>
    </motion.div>
  );
}
