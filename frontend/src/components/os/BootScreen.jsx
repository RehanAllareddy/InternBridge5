import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../../context/SystemContext';

const EASE = [0.22, 1, 0.36, 1];
const LINE = '#7dd3fc';

/** The mark: a light-blue diagonal segment drawn out from its midpoint, both ways. */
function DrawnMark({ reduced }) {
  const draw = (delay, duration) => (reduced
    ? {}
    : { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { pathLength: { delay, duration, ease: EASE }, opacity: { delay, duration: 0.01 } } });
  const pop = (delay) => (reduced
    ? {}
    : { initial: { scale: 0, opacity: 0 }, animate: { scale: 1, opacity: 1 }, transition: { delay, duration: 0.45, ease: EASE } });
  // Endpoints (14,50) and (86,14); midpoint (50,32).
  return (
    <svg viewBox="0 0 100 64" className="h-auto w-[170px] sm:w-[200px]" fill="none" aria-hidden="true">
      <g stroke={LINE} strokeWidth="2.4" strokeLinecap="round">
        <motion.path d="M50 32 L14 50" {...draw(0.2, 0.8)} />
        <motion.path d="M50 32 L86 14" {...draw(0.2, 0.8)} />
      </g>
      <motion.rect x="10.5" y="46.5" width="7" height="7" rx="1" fill={LINE} style={{ transformOrigin: '14px 50px' }} {...pop(0.95)} />
      <motion.rect x="82.5" y="10.5" width="7" height="7" rx="1" fill={LINE} style={{ transformOrigin: '86px 14px' }} {...pop(0.95)} />
      <motion.circle cx="50" cy="32" r="4.2" fill="#3a3f47" stroke={LINE} strokeWidth="2" style={{ transformOrigin: '50px 32px' }} {...pop(0.05)} />
    </svg>
  );
}

/**
 * First-load boot screen: the InternBridge mark, the motto and a spinner.
 * Shown once per browser session; any click or key skips it.
 */
export default function BootScreen({ onDone, holding = false }) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (holding) return undefined;
    const t = setTimeout(onDone, reduced ? 700 : 2900);
    const skip = (e) => { if (e.type === 'pointerdown' || e.key) onDone(); };
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    return () => { clearTimeout(t); window.removeEventListener('keydown', skip); window.removeEventListener('pointerdown', skip); };
  }, [onDone, reduced, holding]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-[#3a3f47] text-white"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: reduced ? 0.15 : 0.55, ease: 'easeInOut' } }}
      role="status"
      aria-label="InternBridge is starting"
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:40px_40px]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,transparent,rgba(30,33,38,0.7))]" aria-hidden="true" />

      <div className="relative flex flex-col items-center">
        <DrawnMark reduced={reduced} />
        <motion.div
          initial={reduced ? false : { opacity: 0, letterSpacing: '0.6em' }}
          animate={{ opacity: 1, letterSpacing: '0.32em' }}
          transition={{ delay: 1.05, duration: 0.9, ease: EASE }}
          className="mt-6 pl-[0.32em] text-[15px] font-semibold uppercase sm:text-[17px]"
        >
          Intern<span className="text-sky-400">Bridge</span>
        </motion.div>
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.6, ease: EASE }}
          className="mt-3 text-[14px] font-light tracking-[0.04em] text-slate-200/80 sm:text-[15px]"
        >
          Bridge the gap.
        </motion.p>
      </div>

      <motion.div
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.7, duration: 0.4 }}
        className="boot-spinner absolute bottom-[18vh]"
        aria-hidden="true"
      >
        {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ animationDelay: `${i * 0.14}s` }} />)}
      </motion.div>

      <div className="absolute bottom-6 font-mono text-[10.5px] uppercase tracking-[0.25em] text-white/40">Click or press any key to skip</div>
    </motion.div>
  );
}
