import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, ArrowUpRight, CornerDownLeft, LogIn, X, Power, UserRound } from 'lucide-react';
import { useSystem, usePrefersReducedMotion } from '../../context/SystemContext';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES } from '../../lib/categories';
import { SYSTEM_APPS } from '../../lib/apps';
import { OPPORTUNITIES, COUNTS_BY_CATEGORY, filterOpportunities, monthsUntil, deadlineLabel, TYPE_BY_ID } from '../../lib/opportunities';
import AppIcon, { CategoryIcon } from './AppIcon';
import OrgLogo from './OrgLogo';
import UserAvatar from './UserAvatar';
import { BrandTile } from './Brand';
import { signOutUser } from '../../firebase';

const PINNED = ['discover', 'research', 'competitions', 'fellowships', 'scholarships', 'match', 'saved', 'account', 'partners', 'about'];

function useResults(q) {
  return useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return null;
    const fields = CATEGORIES.filter((c) => `${c.name} ${c.full} ${c.short}`.toLowerCase().includes(query)).slice(0, 4);
    const pages = Object.values(SYSTEM_APPS).filter((a) => `${a.name} ${a.desc}`.toLowerCase().includes(query)).slice(0, 3);
    const opps = filterOpportunities(OPPORTUNITIES, { q: query }).slice(0, 7);
    return { fields, pages, opps };
  }, [q]);
}

export default function StartMenu() {
  const { startOpen, closeStart, startQuery, setStartQuery } = useSystem();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const reduced = usePrefersReducedMotion();
  const inputRef = useRef(null);
  const [cursor, setCursor] = useState(0);
  const results = useResults(startQuery);

  const flat = useMemo(() => {
    if (!results) return [];
    return [
      ...results.fields.map((c) => ({ key: `f-${c.slug}`, go: `/discover/${c.slug}` })),
      ...results.pages.map((a) => ({ key: `p-${a.id}`, go: a.to })),
      ...results.opps.map((o) => ({ key: `o-${o.slug}`, go: `/opportunity/${o.slug}` })),
      { key: 'all', go: `/discover?q=${encodeURIComponent(startQuery.trim())}` },
    ];
  }, [results, startQuery]);

  useEffect(() => { setCursor(0); }, [startQuery]);
  useEffect(() => { if (startOpen) setTimeout(() => inputRef.current?.focus(), 30); }, [startOpen]);
  useEffect(() => { closeStart(); }, [location.pathname, location.search, closeStart]);

  const upcoming = useMemo(() => OPPORTUNITIES
    .filter((o) => o.deadlineMonth != null && o.linkKind !== 'broken')
    .sort((a, b) => monthsUntil(a) - monthsUntil(b) || (b.featured - a.featured))
    .slice(0, 4), []);

  const go = (to) => { closeStart(); navigate(to); };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { closeStart(); return; }
    if (!flat.length) { if (e.key === 'Enter' && startQuery.trim()) go(`/discover?q=${encodeURIComponent(startQuery.trim())}`); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, flat.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
    if (e.key === 'Enter') { e.preventDefault(); go(flat[cursor].go); }
  };

  const rowCls = (key) => `flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${flat[cursor]?.key === key ? 'bg-blue-600/10 ring-1 ring-blue-600/20' : 'hover:bg-slate-900/[0.04]'}`;

  return (
    <AnimatePresence>
      {startOpen && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-[60] bg-slate-950/30 backdrop-blur-[2px]"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.18 }}
            onClick={closeStart}
          />
          <motion.div
            key="panel"
            className="pointer-events-none fixed inset-x-2 bottom-[4.25rem] top-[calc(var(--topbar-h)+0.5rem)] z-[61] flex justify-center md:inset-x-auto md:left-0 md:top-auto md:bottom-[var(--taskbar-h)] md:justify-start"
            initial={reduced ? false : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Start and search"
            className="window pointer-events-auto flex h-full w-full flex-col overflow-hidden md:h-[min(600px,calc(100vh-6rem))] md:w-[560px] md:rounded-b-none md:rounded-tl-xl md:rounded-tr-xl"
            onKeyDown={onKeyDown}
          >
            <div
              className="flex items-center gap-3 px-4 py-3 text-white"
              style={{ background: 'linear-gradient(120deg, #0b1f4d 0%, #1e3a8a 60%, #1d4ed8 100%)' }}
            >
              {user ? <UserAvatar user={user} size={40} className="ring-2 ring-white/70" /> : <BrandTile size={40} />}
              <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-bold" >{user ? (user.displayName || user.email) : 'InternBridge'}</div>
                <div className="truncate text-[11.5px] text-white/80">{user ? user.email : 'Real opportunities for students'}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 border-b border-slate-900/[0.06] p-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  ref={inputRef}
                  value={startQuery}
                  onChange={(e) => setStartQuery(e.target.value)}
                  placeholder="Search opportunities, organizations, fields…"
                  className="field h-11 pl-9 text-[14px]"
                  aria-label="Search"
                />
              </div>
              <button type="button" onClick={closeStart} className="btn btn-ghost h-11 w-11 px-0" aria-label="Close search"><X className="h-4 w-4" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {!results ? (
                <>
                  <div className="eyebrow mb-2 px-1">Pinned</div>
                  <div className="grid grid-cols-4 gap-1 sm:grid-cols-5">
                    {PINNED.map((id) => {
                      const a = SYSTEM_APPS[id];
                      return (
                        <button key={id} type="button" onClick={() => go(a.to)} className="group flex flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 hover:bg-slate-900/[0.04]">
                          <AppIcon Icon={a.Icon} from={a.from} to={a.to2} size={40} className="transition-transform group-hover:scale-105" />
                          <span className="text-[11.5px] font-medium text-slate-700">{a.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="eyebrow mb-2 mt-4 px-1">Career fields</div>
                  <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                    {CATEGORIES.map((c) => (
                      <button key={c.slug} type="button" onClick={() => go(`/discover/${c.slug}`)} className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-left hover:bg-slate-900/[0.04]">
                        <CategoryIcon category={c} size={28} />
                        <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-slate-700">{c.name}</span>
                        <span className="font-mono text-[10.5px] text-slate-400">{COUNTS_BY_CATEGORY[c.slug]}</span>
                      </button>
                    ))}
                  </div>

                  <div className="eyebrow mb-2 mt-4 px-1">Coming up · usual deadlines</div>
                  <div className="space-y-0.5">
                    {upcoming.map((o) => (
                      <button key={o.slug} type="button" onClick={() => go(`/opportunity/${o.slug}`)} className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-slate-900/[0.04]">
                        <OrgLogo opportunity={o} size={28} />
                        <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-slate-800">{o.title}</span>
                        <span className="chip bg-blue-50 text-blue-800">Due {deadlineLabel(o)}</span>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  {results.fields.length > 0 && (
                    <section>
                      <div className="eyebrow mb-1 px-1">Fields</div>
                      {results.fields.map((c) => (
                        <button key={c.slug} type="button" onClick={() => go(`/discover/${c.slug}`)} className={rowCls(`f-${c.slug}`)}>
                          <CategoryIcon category={c} size={30} />
                          <span className="flex-1 text-[13px] font-medium text-slate-800">{c.full}</span>
                          <span className="font-mono text-[11px] text-slate-400">{COUNTS_BY_CATEGORY[c.slug]} listings</span>
                        </button>
                      ))}
                    </section>
                  )}
                  {results.pages.length > 0 && (
                    <section>
                      <div className="eyebrow mb-1 px-1">Apps</div>
                      {results.pages.map((a) => (
                        <button key={a.id} type="button" onClick={() => go(a.to)} className={rowCls(`p-${a.id}`)}>
                          <AppIcon Icon={a.Icon} from={a.from} to={a.to2} size={30} />
                          <span className="flex-1 text-[13px] font-medium text-slate-800">{a.name}</span>
                          <span className="text-[12px] text-slate-400">{a.desc}</span>
                        </button>
                      ))}
                    </section>
                  )}
                  <section>
                    <div className="eyebrow mb-1 px-1">Opportunities</div>
                    {results.opps.length === 0 && <p className="px-2 py-3 text-[13px] text-slate-500">No opportunities match “{startQuery}”.</p>}
                    {results.opps.map((o) => (
                      <button key={o.slug} type="button" onClick={() => go(`/opportunity/${o.slug}`)} className={rowCls(`o-${o.slug}`)}>
                        <OrgLogo opportunity={o} size={30} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium text-slate-800">{o.title}</span>
                          <span className="block truncate text-[11.5px] text-slate-500">{TYPE_BY_ID[o.type].label} · {o.location} · {deadlineLabel(o)}</span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-slate-300" />
                      </button>
                    ))}
                    <button type="button" onClick={() => go(`/discover?q=${encodeURIComponent(startQuery.trim())}`)} className={rowCls('all')}>
                      <span className="flex h-[30px] w-[30px] items-center justify-center rounded-lg bg-slate-900/[0.05]"><Search className="h-4 w-4 text-slate-500" /></span>
                      <span className="flex-1 text-[13px] font-medium text-blue-700">See all results for “{startQuery.trim()}” in Discover</span>
                      <CornerDownLeft className="h-3.5 w-3.5 text-slate-400" />
                    </button>
                  </section>
                </div>
              )}
            </div>

            <div
              className="flex items-center justify-end gap-2 px-3 py-2"
              style={{ background: '#0f1d45' }}
            >
              <span className="mr-auto hidden font-mono text-[10.5px] text-white/70 sm:block">↑↓ navigate · ↵ open · esc close</span>
              {user ? (
                <>
                  <button type="button" onClick={() => go('/account')} className="flex items-center gap-1.5 rounded px-2 py-1 text-[12.5px] text-white hover:bg-white/15"><UserRound className="h-4 w-4" /> Account</button>
                  <button type="button" onClick={async () => { closeStart(); await signOutUser(); navigate('/'); }} className="flex items-center gap-1.5 rounded px-2 py-1 text-[12.5px] text-white hover:bg-white/15">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-white/15"><Power className="h-3 w-3" /></span> Log Off
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => go('/login')} className="flex items-center gap-1.5 rounded px-2 py-1 text-[12.5px] text-white hover:bg-white/15">
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-white/15"><LogIn className="h-3 w-3" /></span> Sign in to apply &amp; save
                </button>
              )}
            </div>
          </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
