import React, { useId } from 'react';

/*
 * Classic desktop program icons. Each app has its own glossy object shape
 * (orb, document, folder, monitor, shield, book, or beveled box) instead of
 * uniform phone-style tiles, so the desktop reads like a real Windows PC.
 * Small sizes fall back to a simpler orb/box so glyphs stay legible.
 */

const lighten = (hex, amt = 0.35) => {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `#${c.map((v) => Math.round(v + (255 - v) * amt).toString(16).padStart(2, '0')).join('')}`;
};

// Glyph placement per shape: [centerX%, centerY%, size as fraction of icon]
const GLYPH = {
  box: [50, 50, 0.5], orb: [50, 50, 0.5], doc: [52, 60, 0.42], folder: [50, 66, 0.26],
  shield: [50, 48, 0.42], monitor: [50, 41, 0.34], book: [53, 48, 0.4],
};

function Shape({ shape, id, from, to }) {
  const g = `${id}-g`;
  const gl = `${id}-gl`;
  const grad = (
    <defs>
      <linearGradient id={g} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor={lighten(from, 0.25)} />
        <stop offset="0.55" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
      <radialGradient id={`${id}-r`} cx="0.36" cy="0.3" r="0.8">
        <stop offset="0" stopColor={lighten(from, 0.5)} />
        <stop offset="0.45" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </radialGradient>
      <linearGradient id={gl} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-p`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#e2e7ef" />
      </linearGradient>
      <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e3ecfb" />
        <stop offset="1" stopColor="#a9c0e8" />
      </linearGradient>
    </defs>
  );
  switch (shape) {
    case 'orb':
      return (<>{grad}
        <circle cx="24" cy="24" r="20" fill={`url(#${id}-r)`} stroke="rgba(0,0,0,0.35)" strokeWidth="1" />
        <ellipse cx="24" cy="14.5" rx="13" ry="8" fill={`url(#${gl})`} />
      </>);
    case 'doc':
      return (<>{grad}
        <path d="M11 3.5 H30 L38.5 12 V44.5 H11 Z" fill={`url(#${id}-p)`} stroke="#8a95a8" strokeWidth="1" />
        <path d="M30 3.5 V12 H38.5" fill="#cfd7e4" stroke="#8a95a8" strokeWidth="1" />
        <rect x="11.5" y="38" width="26.5" height="6" fill={from} opacity="0.9" />
        {[16, 20].map((y) => <rect key={y} x="15" y={y} width="11" height="1.6" rx="0.8" fill="#b8c2d3" />)}
      </>);
    case 'folder':
      return (<>{grad}
        <path d="M4 12 Q4 9 7 9 H18 L21.5 12.5 H41 Q44 12.5 44 15.5 V38 H4 Z" fill="#8aa6d8" stroke="#5573ad" strokeWidth="1" />
        <rect x="8" y="14.5" width="32" height="16" fill="#fff" stroke="#d6dbe3" strokeWidth="0.8" />
        <path d="M2.5 19 H45.5 L42.6 40.5 Q42.3 43 39.8 43 H8.2 Q5.7 43 5.4 40.5 Z" fill={`url(#${id}-f)`} stroke="#6a87bf" strokeWidth="1" />
        <path d="M3.4 20 H44.6" stroke="#f4f8ff" strokeWidth="1.2" opacity="0.9" />
        <circle cx="24" cy="31.5" r="8" fill={`url(#${id}-r)`} stroke="rgba(0,0,0,0.3)" strokeWidth="0.8" />
      </>);
    case 'shield':
      return (<>{grad}
        <path d="M24 3.5 L41 9.5 V22 C41 33 33.5 40.5 24 44.5 C14.5 40.5 7 33 7 22 V9.5 Z" fill={`url(#${g})`} stroke="rgba(0,0,0,0.4)" strokeWidth="1" />
        <path d="M24 5.5 L39 10.8 V20 C31 18 17 18 9 20 V10.8 Z" fill={`url(#${gl})`} opacity="0.8" />
      </>);
    case 'monitor':
      return (<>{grad}
        <rect x="4.5" y="6" width="39" height="29" rx="3" fill="#2d323b" stroke="#14171c" strokeWidth="1" />
        <rect x="7.5" y="9" width="33" height="22.5" rx="1" fill={`url(#${g})`} />
        <path d="M7.5 9 H40.5 V16 C30 14 18 18 7.5 15 Z" fill="#fff" opacity="0.14" />
        <path d="M19 35 H29 L31 41 H17 Z" fill="#a3abb7" />
        <rect x="12.5" y="40.5" width="23" height="3.5" rx="1.75" fill="#6b7380" />
      </>);
    case 'book':
      return (<>{grad}
        <rect x="33" y="6" width="6.5" height="37" rx="1" fill="#f4f1e8" stroke="#c9c3b2" strokeWidth="0.8" />
        <rect x="9" y="4" width="27" height="40" rx="2" fill={`url(#${g})`} stroke="rgba(0,0,0,0.4)" strokeWidth="1" />
        <rect x="9" y="4" width="5" height="40" rx="1.5" fill="#000" opacity="0.22" />
        <rect x="16" y="8" width="17" height="10" rx="1" fill={`url(#${gl})`} opacity="0.55" />
      </>);
    default: // box
      return (<>{grad}
        <rect x="4" y="4" width="40" height="40" rx="7" fill={`url(#${g})`} stroke="rgba(0,0,0,0.4)" strokeWidth="1" />
        <rect x="5.5" y="5.5" width="37" height="17" rx="6" fill={`url(#${gl})`} opacity="0.7" />
      </>);
  }
}

function ShortcutArrow() {
  return (
    <svg viewBox="0 0 12 12" className="absolute bottom-0 left-0 h-[30%] w-[30%] drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)]" aria-hidden="true">
      <rect x="0.5" y="0.5" width="11" height="11" rx="1" fill="#fff" stroke="#7d8796" />
      <path d="M3 9 C3 5.5 5 4.2 8 4.2" fill="none" stroke="#1d5fd9" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M6.3 2.4 L8.6 4.2 L6.3 6" fill="none" stroke="#1d5fd9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AppIcon({ Icon, from, to, glyph = '#fff', size = 48, shape = 'box', shortcut = false, className = '', label }) {
  const rawId = useId();
  const id = `ai${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  // Detailed shapes need room; below 28px use a crisp orb/box.
  const s = size < 28 ? (shape === 'orb' || shape === 'shield' ? 'orb' : 'box') : shape;
  const [gx, gy, gs] = GLYPH[s];
  const glyphColor = s === 'doc' ? to : glyph;
  const gSize = Math.max(9, Math.round(size * gs));
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`relative inline-block flex-shrink-0 ${className}`}
      style={{ width: size, height: size, filter: size >= 28 ? 'drop-shadow(0 1.5px 2px rgba(0,0,0,0.3))' : undefined }}
    >
      <svg viewBox="0 0 48 48" width={size} height={size} className="absolute inset-0">
        <Shape shape={s} id={id} from={from} to={to} />
      </svg>
      <Icon
        style={{
          position: 'absolute', left: `${gx}%`, top: `${gy}%`, width: gSize, height: gSize,
          transform: 'translate(-50%, -50%)', color: glyphColor,
          filter: s === 'doc' ? undefined : 'drop-shadow(0 1px 1px rgba(0,0,0,0.35))',
        }}
        strokeWidth={size >= 40 ? 2.2 : 2.4}
      />
      {shortcut && size >= 36 && <ShortcutArrow />}
    </span>
  );
}

export function CategoryIcon({ category, size = 48, shortcut = false, className = '', label }) {
  return (
    <AppIcon
      Icon={category.Icon} from={category.from} to={category.to} glyph={category.glyph}
      shape={category.shape} size={size} shortcut={shortcut} className={className} label={label}
    />
  );
}
