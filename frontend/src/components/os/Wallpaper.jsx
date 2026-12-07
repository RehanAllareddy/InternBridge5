import React, { memo } from 'react';

/*
 * "Meridian": InternBridge's desktop wallpaper. A calm abstract of layered,
 * softly lit waves in the brand's navy → blue → indigo range, in the spirit
 * of modern macOS/Windows system wallpapers. A faint suspension-cable arc
 * runs through the light, a quiet nod to the bridge in the logo.
 * Pure SVG: crisp at any resolution and a few KB.
 */

const W = 1920;
const H = 1080;

function Wallpaper({ className = '' }) {
  return (
    <div aria-hidden="true" className={`fixed inset-0 -z-10 overflow-hidden bg-[#0a1430] ${className}`}>
      <svg className="h-full w-full" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="wp-base" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#081230" />
            <stop offset="0.45" stopColor="#0e2463" />
            <stop offset="1" stopColor="#13163f" />
          </linearGradient>
          <radialGradient id="wp-light" cx="0.62" cy="0.38" r="0.6">
            <stop offset="0" stopColor="#5b8def" stopOpacity="0.55" />
            <stop offset="0.45" stopColor="#2f5fd6" stopOpacity="0.22" />
            <stop offset="1" stopColor="#2f5fd6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="wp-wave1" x1="0" y1="0" x2="1" y2="0.3">
            <stop offset="0" stopColor="#1d4ed8" stopOpacity="0.0" />
            <stop offset="0.35" stopColor="#2563eb" stopOpacity="0.85" />
            <stop offset="0.75" stopColor="#4f46e5" stopOpacity="0.8" />
            <stop offset="1" stopColor="#312e81" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="wp-wave2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3b82f6" stopOpacity="0.75" />
            <stop offset="0.6" stopColor="#1e40af" stopOpacity="0.85" />
            <stop offset="1" stopColor="#1e1b4b" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="wp-wave3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0f1f55" stopOpacity="0.92" />
            <stop offset="1" stopColor="#070d24" />
          </linearGradient>
          <linearGradient id="wp-edge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#bfdbfe" stopOpacity="0" />
            <stop offset="0.45" stopColor="#dbeafe" stopOpacity="0.7" />
            <stop offset="1" stopColor="#c7d2fe" stopOpacity="0" />
          </linearGradient>
          <filter id="wp-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="28" /></filter>
          <filter id="wp-blur" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="2.5" /></filter>
          <filter id="wp-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" />
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.035 0" />
          </filter>
        </defs>

        <rect width={W} height={H} fill="url(#wp-base)" />
        <rect width={W} height={H} fill="url(#wp-light)" />

        {/* Soft back glow behind the waves */}
        <ellipse cx="1180" cy="560" rx="620" ry="220" fill="#3b6fe6" opacity="0.35" filter="url(#wp-soft)" />

        {/* Faint cable arc */}
        <path d="M-40 520 C 420 300, 760 300, 980 470 S 1560 620, 1980 360" fill="none" stroke="#a5b4fc" strokeOpacity="0.18" strokeWidth="1.5" />

        {/* Layered waves */}
        <path d="M0 640 C 380 520, 720 520, 1040 610 S 1620 700, 1920 560 V 1080 H 0 Z" fill="url(#wp-wave1)" filter="url(#wp-blur)" />
        <path d="M0 640 C 380 520, 720 520, 1040 610 S 1620 700, 1920 560" fill="none" stroke="url(#wp-edge)" strokeWidth="1.6" />
        <path d="M0 760 C 420 660, 820 700, 1180 760 S 1700 800, 1920 700 V 1080 H 0 Z" fill="url(#wp-wave2)" filter="url(#wp-blur)" />
        <path d="M0 760 C 420 660, 820 700, 1180 760 S 1700 800, 1920 700" fill="none" stroke="url(#wp-edge)" strokeWidth="1.2" opacity="0.7" />
        <path d="M0 880 C 460 810, 900 850, 1320 880 S 1780 900, 1920 850 V 1080 H 0 Z" fill="url(#wp-wave3)" />

        <rect width={W} height={H} filter="url(#wp-grain)" />
      </svg>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(2,6,23,0.4)_100%)]" />
    </div>
  );
}

export default memo(Wallpaper);
