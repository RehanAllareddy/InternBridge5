import React from 'react';

/*
 * Mac-style "traffic light" window controls: close (red), minimize (yellow),
 * maximize (green), on the left of the title bar. Glyphs appear on hover.
 * A control the window doesn't support renders as a muted dot.
 */
const DOTS = [
  { key: 'close', color: '#ff5f57', ring: '#e0443e', label: 'Close window', glyph: <path d="M3.5 3.5 L8.5 8.5 M8.5 3.5 L3.5 8.5" /> },
  { key: 'minimize', color: '#febc2e', ring: '#dea123', label: 'Minimize window', glyph: <path d="M3 6 H9" /> },
  { key: 'maximize', color: '#28c840', ring: '#1aab29', label: 'Maximize window', glyph: <path d="M4 8 L4 4 L8 4 Z M8 4 L8 8 L4 8 Z" fill="currentColor" stroke="none" /> },
];

export default function WindowControls({ onClose, onMinimize, onMaximize, maximized = false }) {
  const handlers = { close: onClose, minimize: onMinimize, maximize: onMaximize };
  return (
    <div className="group/tl flex items-center gap-2" onPointerDown={(e) => e.stopPropagation()}>
      {DOTS.map(({ key, color, ring, label, glyph }) => {
        const fn = handlers[key];
        const text = key === 'maximize' && maximized ? 'Restore window' : label;
        return (
          <button
            key={key}
            type="button"
            onClick={fn}
            disabled={!fn}
            aria-label={text}
            title={fn ? text.replace(' window', '') : undefined}
            className="flex h-3 w-3 items-center justify-center rounded-full text-black/60 disabled:cursor-default"
            style={{ background: fn ? color : '#cbd5e1', boxShadow: `inset 0 0 0 0.5px ${fn ? ring : '#94a3b8'}` }}
          >
            {fn && (
              <svg viewBox="0 0 12 12" className="h-2 w-2 opacity-0 transition-opacity group-hover/tl:opacity-100" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                {glyph}
              </svg>
            )}
          </button>
        );
      })}
    </div>
  );
}
