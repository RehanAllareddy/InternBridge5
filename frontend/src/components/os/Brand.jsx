import React from 'react';

export const LOGO_BLUE = '#7dd3fc';
export const LOGO_GREY = '#3a3f47';

/**
 * The InternBridge mark: a diagonal segment with square endpoints and an open
 * midpoint, the same shape the boot screen draws. Light blue by default.
 */
export function BridgeMark({ className = 'h-5 w-auto', color = LOGO_BLUE }) {
  return (
    <svg viewBox="0 0 100 60" className={className} fill="none" aria-hidden="true">
      <g stroke={color} strokeWidth="5" strokeLinecap="round">
        <path d="M12 48 L43.7 33" />
        <path d="M56.3 27 L88 12" />
        <circle cx="50" cy="30" r="7" strokeWidth="4.5" />
      </g>
      <rect x="6" y="42" width="12" height="12" rx="2" fill={color} />
      <rect x="82" y="6" width="12" height="12" rx="2" fill={color} />
    </svg>
  );
}

export function Wordmark({ dark = false, className = '' }) {
  return (
    <span className={`font-semibold uppercase tracking-[0.18em] text-[12px] leading-none ${className}`}>
      <span className={dark ? 'text-white' : 'text-[#0b2a55]'}>Intern</span>
      <span className={dark ? 'text-sky-400' : 'text-blue-600'}>Bridge</span>
    </span>
  );
}

/** App-icon version of the mark (light blue on grey), used for the Start button and the Home app. */
export function BrandTile({ size = 32, className = '' }) {
  return (
    <span
      className={`inline-flex items-center justify-center ${className}`}
      style={{
        width: size, height: size, borderRadius: Math.round(size * 0.27),
        background: 'linear-gradient(145deg, #4a505a, #2e3239)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 4px 12px -4px rgba(0,0,0,0.55)',
      }}
    >
      <BridgeMark className="w-[72%] h-auto" />
    </span>
  );
}
