import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

/*
 * Window manager for the desktop's category windows. Each window is a career
 * field app. Windows can be focused (z-order), dragged, minimized to the
 * taskbar, and closed. Open windows persist while you navigate around the
 * site, so returning to the desktop finds them where you left them.
 */
const DesktopContext = createContext(null);

export function DesktopProvider({ children }) {
  const [windows, setWindows] = useState([]);
  const zRef = useRef(10);
  const cascade = useRef(0);

  const focus = useCallback((id) => {
    zRef.current += 1;
    const z = zRef.current;
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)));
  }, []);

  const open = useCallback((id, origin) => {
    zRef.current += 1;
    const z = zRef.current;
    setWindows((ws) => {
      if (ws.some((w) => w.id === id)) return ws.map((w) => (w.id === id ? { ...w, z, minimized: false } : w));
      const step = cascade.current++ % 6;
      return [...ws, { id, z, minimized: false, origin, offset: { x: step * 28, y: step * 24 } }];
    });
  }, []);

  const bumpZ = useCallback(() => { zRef.current += 1; return zRef.current; }, []);
  const close = useCallback((id) => setWindows((ws) => ws.filter((w) => w.id !== id)), []);
  const minimize = useCallback((id) => setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, minimized: true } : w))), []);
  const move = useCallback((id, pos) => setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, pos } : w))), []);

  const topId = useMemo(() => {
    const visible = windows.filter((w) => !w.minimized);
    return visible.length ? visible.reduce((a, b) => (a.z > b.z ? a : b)).id : null;
  }, [windows]);

  /** Taskbar behaviour: minimized → restore; focused → minimize; otherwise focus. */
  const activate = useCallback((id) => {
    const w = windows.find((x) => x.id === id);
    if (!w) return;
    if (w.minimized || w.id !== topId) focus(id); else minimize(id);
  }, [windows, topId, focus, minimize]);

  const value = useMemo(() => ({ windows, topId, open, close, minimize, focus, move, activate, bumpZ }), [windows, topId, open, close, minimize, focus, move, activate, bumpZ]);
  return <DesktopContext.Provider value={value}>{children}</DesktopContext.Provider>;
}

export const useDesktop = () => useContext(DesktopContext);
