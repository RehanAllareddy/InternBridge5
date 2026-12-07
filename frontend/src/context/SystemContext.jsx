import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/* OS-level UI state shared by the shell: the Start/search panel and display preferences. */
const SystemContext = createContext(null);
const MOTION_KEY = 'ib.reduceMotion';

export function SystemProvider({ children }) {
  const [startOpen, setStartOpen] = useState(false);
  const [startQuery, setStartQuery] = useState('');
  const [reduceMotion, setReduceMotionState] = useState(() => {
    try { return localStorage.getItem(MOTION_KEY) === '1'; } catch { return false; }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduceMotion);
  }, [reduceMotion]);

  const setReduceMotion = useCallback((v) => {
    setReduceMotionState(v);
    try { localStorage.setItem(MOTION_KEY, v ? '1' : '0'); } catch { /* storage unavailable */ }
  }, []);

  const openStart = useCallback((q = '') => { setStartQuery(q); setStartOpen(true); }, []);
  const closeStart = useCallback(() => setStartOpen(false), []);

  // ⌘K / Ctrl+K opens search from anywhere.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setStartOpen((o) => !o);
        setStartQuery('');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const value = useMemo(() => ({
    startOpen, startQuery, openStart, closeStart, setStartQuery, reduceMotion, setReduceMotion,
  }), [startOpen, startQuery, openStart, closeStart, reduceMotion, setReduceMotion]);

  return <SystemContext.Provider value={value}>{children}</SystemContext.Provider>;
}

export const useSystem = () => useContext(SystemContext);

/** True if the OS or the in-app setting asks for reduced motion. */
export function usePrefersReducedMotion() {
  const sys = useContext(SystemContext);
  const [os, setOs] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const fn = () => setOs(mq.matches);
    mq.addEventListener?.('change', fn);
    return () => mq.removeEventListener?.('change', fn);
  }, []);
  return os || !!sys?.reduceMotion;
}
