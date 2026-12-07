import React, { useState } from 'react';

/** Organization logo from the opportunity's official domain, falling back to a monogram. */
export default function OrgLogo({ opportunity, size = 40, className = '' }) {
  const [failed, setFailed] = useState(false);
  const letters = opportunity.title.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const style = { width: size, height: size, borderRadius: Math.round(size * 0.28) };

  if (!opportunity.logo || failed) {
    return (
      <span style={style} className={`inline-flex flex-shrink-0 items-center justify-center bg-gradient-to-br from-slate-700 to-slate-900 font-mono text-[11px] font-semibold text-white ${className}`}>
        {letters}
      </span>
    );
  }
  return (
    <span style={style} className={`inline-flex flex-shrink-0 items-center justify-center overflow-hidden border border-slate-200/80 bg-white ${className}`}>
      <img
        src={opportunity.logo}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={{ width: size * 0.6, height: size * 0.6 }}
        className="object-contain"
      />
    </span>
  );
}
