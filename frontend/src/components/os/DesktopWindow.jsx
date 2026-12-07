import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import WindowControls from './WindowControls';
import { usePrefersReducedMotion } from '../../context/SystemContext';

const TOPBAR = 40;
const TASKBAR = 56;

function fitY(pos, size) {
  return { x: pos.x, y: Math.max(TOPBAR + 4, Math.min(pos.y, window.innerHeight - TASKBAR - size.h - 4)) };
}

function clamp(pos, size) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  return {
    x: Math.min(Math.max(pos.x, 8 - size.w + 140), vw - 140),
    y: Math.min(Math.max(pos.y, TOPBAR + 4), vh - TASKBAR - 48),
  };
}

/**
 * A draggable floating window on the desktop. Opens with a zoom from the
 * icon that launched it (`origin`, a DOMRect) and leaves toward the taskbar.
 */
export default function DesktopWindow({
  title, icon, pos, onMove, z, focused, onFocus, onClose, onMinimize, onMaximize,
  width = 600, height = 540, origin, children, labelledBy,
}) {
  const reduced = usePrefersReducedMotion();
  const [dragPos, setDragPos] = useState(null);
  const dragRef = useRef(null);
  const live = dragPos || pos;
  const size = useMemo(
    () => ({ w: Math.min(width, window.innerWidth - 24), h: Math.min(height, window.innerHeight - TOPBAR - TASKBAR - 24) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [width, height, pos],
  );
  const ref = useRef(null);
  const dragging = !!dragPos;
  // On short laptop screens, lift a window that would otherwise run under the taskbar.
  const shown = dragging ? live : fitY(live, size);

  const onPointerDown = useCallback((e) => {
    if (e.button !== 0) return;
    onFocus?.();
    e.currentTarget.setPointerCapture(e.pointerId);
    const start = fitY(pos, size);
    dragRef.current = { startX: e.clientX, startY: e.clientY, origin: start, last: start };
    setDragPos(start);
  }, [onFocus, pos, size]);

  const onPointerMove = useCallback((e) => {
    const d = dragRef.current;
    if (!d) return;
    d.last = clamp({ x: d.origin.x + e.clientX - d.startX, y: d.origin.y + e.clientY - d.startY }, size);
    setDragPos(d.last);
  }, [size]);

  const onPointerUp = useCallback(() => {
    const d = dragRef.current;
    dragRef.current = null;
    setDragPos(null);
    if (d && (d.last.x !== d.origin.x || d.last.y !== d.origin.y)) onMove?.(d.last);
  }, [onMove]);

  // Keep windows reachable after the browser is resized.
  useEffect(() => {
    const fix = () => { const c = clamp(pos, size); if (c.x !== pos.x || c.y !== pos.y) onMove?.(c); };
    window.addEventListener('resize', fix);
    return () => window.removeEventListener('resize', fix);
  });

  const from = (() => {
    if (!origin || reduced) return { opacity: 0, scale: reduced ? 1 : 0.96 };
    const ox = origin.left + origin.width / 2 - (pos.x + size.w / 2);
    const oy = origin.top + origin.height / 2 - (shown.y + size.h / 2);
    return { opacity: 0, scale: 0.25, x: ox, y: oy };
  })();

  return (
    <motion.section
      ref={ref}
      role="dialog"
      aria-labelledby={labelledBy}
      onPointerDownCapture={onFocus}
      initial={from}
      animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: 260, transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } }}
      transition={{ type: 'spring', stiffness: 380, damping: 32, mass: 0.8 }}
      style={{ left: shown.x, top: shown.y, width: size.w, height: size.h, zIndex: z, transformOrigin: 'center' }}
      className={`window absolute flex flex-col overflow-hidden ${focused ? '' : 'saturate-[0.92]'} ${dragging ? 'cursor-grabbing select-none' : ''}`}
    >
      <div
        className={`window-titlebar cursor-grab touch-none ${focused ? '' : 'opacity-80'}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={onMaximize}
      >
        <WindowControls onMinimize={onMinimize} onMaximize={onMaximize} onClose={onClose} />
        <div className="flex min-w-0 flex-1 items-center justify-center gap-2 pr-[52px]">
          {icon}
          <div className="window-title">{title}</div>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </motion.section>
  );
}
