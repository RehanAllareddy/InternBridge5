import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { signInWithGoogle } from '../../firebase';
import { usePrefersReducedMotion } from '../../context/SystemContext';
import { OPPORTUNITIES, LIVE_STATS } from '../../lib/opportunities';
import { CATEGORIES } from '../../lib/categories';
import Wallpaper from './Wallpaper';
import { BridgeMark, Wordmark } from './Brand';
import { CategoryIcon } from './AppIcon';
import OrgLogo from './OrgLogo';
import { useNow, formatTime, formatDate } from './Clock';

const EASE = [0.22, 1, 0.36, 1];

// Real listings with a working program link, for the "now browsing" ticker.
const TICKER = OPPORTUNITIES.filter((o) => o.linkKind === 'program').sort((a, b) => b.featured - a.featured || a.addedRank - b.addedRank).slice(0, 14);
// Fields that actually have listings, for the orbit around the account tile.
const ORBIT = CATEGORIES.filter((c) => ['computer-science', 'engineering', 'medicine', 'business', 'design', 'science', 'finance', 'research', 'law', 'environment'].includes(c.slug));

function Ticker({ reduced }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % TICKER.length), 2600);
    return () => clearInterval(t);
  }, [reduced]);
  const o = TICKER[i];
  if (!o) return null;
  return (
    <div className="glass-dark flex h-[58px] w-full max-w-[460px] items-center gap-3 overflow-hidden rounded-2xl px-3" aria-live="off">
      <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-sky-400/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" /> Featured
      </span>
      <div className="relative h-full min-w-0 flex-1">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={o.slug}
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -28, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="absolute inset-0 flex items-center gap-2.5"
          >
            <OrgLogo opportunity={o} size={30} />
            <span className="min-w-0">
              <span className="block truncate text-[13.5px] font-medium text-white">{o.title}</span>
              <span className="block truncate font-mono text-[11px] text-white/50">{o.host}</span>
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4" />
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853" />
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z" fill="#EA4335" />
    </svg>
  );
}

/** Account tile with the career-field apps slowly orbiting it. */
function AccountTile({ reduced }) {
  const R = 118;
  const items = useMemo(() => ORBIT.map((c, i) => {
    const a = (i / ORBIT.length) * Math.PI * 2 - Math.PI / 2;
    return { c, x: Math.cos(a) * R, y: Math.sin(a) * R };
  }), []);
  return (
    <div className="relative mx-auto h-[280px] w-[280px]" aria-hidden="true">
      <div className="absolute inset-[22px] rounded-full border border-white/10" />
      <div className="absolute inset-[62px] rounded-full border border-dashed border-white/10" />
      <div className={`absolute inset-0 ${reduced ? '' : 'signin-orbit'}`}>
        {items.map(({ c, x, y }) => (
          <span key={c.slug} className="absolute left-1/2 top-1/2 -ml-[17px] -mt-[17px] block" style={{ transform: `translate(${x}px, ${y}px)` }}>
            <span className={`block ${reduced ? '' : 'signin-orbit-item'}`}><CategoryIcon category={c} size={34} /></span>
          </span>
        ))}
      </div>
      <div className="absolute left-1/2 top-1/2 flex h-[112px] w-[112px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#4a505a] to-[#2e3239] shadow-[0_0_0_6px_rgba(255,255,255,0.08),0_20px_50px_-12px_rgba(0,0,0,0.7)]">
        <BridgeMark className="h-auto w-[70px]" />
      </div>
    </div>
  );
}

/**
 * The sign-in screen. Used as the first screen of a session for signed-out visitors
 * (variant "overlay", with an "Explore as guest" exit) and as the /login page.
 */
export default function SignInScreen({ onGuest, guestLabel = 'Explore as guest', variant = 'overlay' }) {
  const reduced = usePrefersReducedMotion();
  const now = useNow();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogle = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
        setError(err.code === 'auth/popup-blocked'
          ? 'Your browser blocked the sign-in pop-up. Allow pop-ups for this site and try again.'
          : 'Sign-in failed. Please try again.');
      }
      setLoading(false);
    }
  };

  const rise = (delay) => ({
    initial: reduced ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.6, ease: EASE },
  });

  return (
    <motion.div
      className={`${variant === 'overlay' ? 'fixed inset-0 z-[150] overflow-y-auto' : 'relative min-h-screen'} text-white`}
      initial={variant === 'overlay' && !reduced ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.04, filter: 'blur(6px)', transition: { duration: 0.45, ease: EASE } }}
      role={variant === 'overlay' ? 'dialog' : undefined}
      aria-modal={variant === 'overlay' ? 'true' : undefined}
      aria-labelledby="signin-title"
    >
      <Wallpaper />
      <div className="fixed inset-0 -z-[5] bg-[#040a1c]/55 backdrop-blur-[10px]" aria-hidden="true" />

      <div className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-5 py-4 sm:px-8">
          <span className="flex items-center gap-2">
            <BridgeMark className="h-4 w-auto" />
            <Wordmark dark className="text-[11px]" />
          </span>
          <span className="text-right text-[12px] leading-tight text-white/70 tabular-nums" aria-hidden="true">
            <span className="block text-[14px] font-medium text-white">{formatTime(now)}</span>
            {formatDate(now, { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
        </header>

        <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 pb-12 pt-4 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          {/* Pitch */}
          <div className="text-center lg:text-left">
            <motion.div {...rise(0.05)} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-blue-100/80">
              {LIVE_STATS.opportunities} real opportunities · {LIVE_STATS.fields} fields
            </motion.div>
            <motion.h1 {...rise(0.12)} id="signin-title" className="mt-5 text-[clamp(48px,8.5vw,104px)] font-semibold leading-[0.95] tracking-[-0.045em]">
              Bridge<br className="hidden lg:block" /> the <span className={reduced ? 'text-sky-300' : 'text-gradient-sweep'}>gap.</span>
            </motion.h1>
            <motion.p {...rise(0.22)} className="mx-auto mt-5 max-w-[30rem] text-[16px] leading-relaxed text-blue-50/75 lg:mx-0 sm:text-[17px]">
              From where you are to where you’re going. Real internships, research programs and competitions for high school and college students, each linked to its official page.
            </motion.p>
            <motion.div {...rise(0.32)} className="mt-7 flex justify-center lg:justify-start">
              <Ticker reduced={reduced} />
            </motion.div>
          </div>

          {/* Account */}
          <motion.section
            initial={reduced ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.18, duration: 0.7, ease: EASE }}
            className="mx-auto flex w-full max-w-[380px] flex-col items-center text-center"
            aria-label="Sign in"
          >
            <div className="hidden sm:block"><AccountTile reduced={reduced} /></div>
            <h2 className="mt-2 text-[22px] font-semibold tracking-tight">Welcome, future intern</h2>
            <p className="mt-1 text-[13.5px] text-white/60">Sign in to save programs and get matched.</p>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={loading}
              className="group mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-full bg-white text-[14.5px] font-semibold text-slate-900 shadow-[0_12px_32px_-10px_rgba(37,99,235,0.9)] transition hover:-translate-y-px hover:shadow-[0_16px_40px_-10px_rgba(59,130,246,1)] disabled:opacity-70"
            >
              {loading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" /> : <GoogleIcon />}
              {loading ? 'Signing in…' : 'Continue with Google'}
            </button>
            {error && <p role="alert" className="mt-3 text-[13px] text-rose-300">{error}</p>}

            {onGuest && (
              <button type="button" onClick={onGuest} className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.06] text-[14px] font-medium text-white/90 transition hover:bg-white/[0.12]">
                {guestLabel} <ArrowRight className="h-4 w-4" />
              </button>
            )}

            <p className="mt-5 flex items-center justify-center gap-1.5 text-[11.5px] text-white/45">
              <ShieldCheck className="h-3.5 w-3.5" /> Free. We only use your basic Google profile.
            </p>
          </motion.section>
        </main>
      </div>
    </motion.div>
  );
}
