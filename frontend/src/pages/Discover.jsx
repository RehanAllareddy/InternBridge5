import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams, useSearchParams, Navigate } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Lightbulb, Compass, Star, Clock3, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import PageWindow from '../components/os/PageWindow';
import AppIcon, { CategoryIcon } from '../components/os/AppIcon';
import OpportunityCard from '../components/opportunity/OpportunityCard';
import { CATEGORIES, CATEGORY_BY_SLUG } from '../lib/categories';
import { SYSTEM_APPS } from '../lib/apps';
import {
  OPPORTUNITIES, COUNTS_BY_CATEGORY, TYPES, TYPE_BY_ID, MODES, LEVELS, DEADLINE_OPTIONS, SORTS,
  LOCATION_OPTIONS, HAS_PAY_DATA, filterOpportunities, recommend,
} from '../lib/opportunities';
import { useSaved } from '../context/SavedContext';
import { usePrefersReducedMotion } from '../context/SystemContext';

const PAGE = 24;
const FILTER_KEYS = ['q', 'type', 'mode', 'level', 'deadline', 'loc', 'paid'];
const PARTNER_FORM = 'https://form.typeform.com/to/qzET9mgP';
const RELATED = { cybersecurity: ['computer-science', 'math-data'], psychology: ['research', 'medicine'] };

function Segmented({ label, value, options, onChange }) {
  return (
    <div role="group" aria-label={label} className="segmented">
      <button type="button" aria-pressed={!value} onClick={() => onChange('')}>Any</button>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(value === o.id ? '' : o.id)}>{o.label}</button>
      ))}
    </div>
  );
}

function FilterControls({ f, set, stacked = false }) {
  const row = stacked ? 'flex flex-col gap-4' : 'flex flex-wrap items-center gap-2';
  const lbl = (t) => (stacked ? <div className="eyebrow mb-1.5">{t}</div> : null);
  return (
    <div className={row}>
      <div>{lbl('Format')}<Segmented label="Format" value={f.mode} options={MODES} onChange={(v) => set({ mode: v })} /></div>
      <div>{lbl('Eligibility')}<Segmented label="Eligibility" value={f.level} options={LEVELS} onChange={(v) => set({ level: v })} /></div>
      <div className={stacked ? '' : 'w-[200px]'}>
        {lbl('Deadline')}
        <select aria-label="Deadline" className="field" value={f.deadline} onChange={(e) => set({ deadline: e.target.value })}>
          {DEADLINE_OPTIONS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
        </select>
      </div>
      <div className={stacked ? '' : 'w-[170px]'}>
        {lbl('Location')}
        <select aria-label="Location" className="field" value={f.loc} onChange={(e) => set({ loc: e.target.value })}>
          <option value="">Any location</option>
          {LOCATION_OPTIONS.map((l) => <option key={l.value} value={l.value}>{l.value} ({l.count})</option>)}
        </select>
      </div>
      {HAS_PAY_DATA && (
        <div className={stacked ? '' : 'w-[140px]'}>
          {lbl('Pay')}
          <select aria-label="Pay" className="field" value={f.paid} onChange={(e) => set({ paid: e.target.value })}>
            <option value="">Paid or unpaid</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>
      )}
    </div>
  );
}

function Shelf({ icon: Icon, title, items, tone }) {
  if (!items.length) return null;
  return (
    <section className="mb-8" aria-label={title}>
      <div className="mb-3 flex items-center gap-2">
        <span className={`flex h-6 w-6 items-center justify-center rounded-lg ${tone}`}><Icon className="h-3.5 w-3.5" /></span>
        <h2 className="text-[14px] font-semibold tracking-tight text-slate-900">{title}</h2>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((o) => <OpportunityCard key={o.slug} opportunity={o} variant="featured" />)}
      </div>
    </section>
  );
}

export default function Discover() {
  const { category: catSlug } = useParams();
  const [params, setParams] = useSearchParams();
  const { saved } = useSaved();
  const reduced = usePrefersReducedMotion();
  const category = catSlug ? CATEGORY_BY_SLUG[catSlug] : null;

  const f = {
    q: params.get('q') || '',
    type: TYPE_BY_ID[params.get('type')] ? params.get('type') : '',
    mode: params.get('mode') || '',
    level: params.get('level') || '',
    deadline: params.get('deadline') || '',
    loc: params.get('loc') || '',
    paid: params.get('paid') || '',
    sort: params.get('sort') || 'relevance',
  };

  const [query, setQuery] = useState(f.q);
  const [limit, setLimit] = useState(PAGE);
  const [sheet, setSheet] = useState(false);

  // Sync the search box when the URL changes from outside (e.g. Start search),
  // but not when the change is our own debounced write (that would eat keystrokes).
  const pushedQ = useRef(f.q);
  const urlQ = params.get('q') || '';
  useEffect(() => {
    if (urlQ !== pushedQ.current) { pushedQ.current = urlQ; setQuery(urlQ); }
  }, [urlQ]);

  const set = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => { if (v) next.set(k, v); else next.delete(k); });
    if (next.get('sort') === 'relevance') next.delete('sort');
    setParams(next, { replace: true });
    setLimit(PAGE);
  };

  // Debounce typing into the URL.
  useEffect(() => {
    if (query === f.q) return undefined;
    const t = setTimeout(() => {
      const v = query.trim() ? query : '';
      pushedQ.current = v;
      set({ q: v });
    }, 220);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  useEffect(() => { setLimit(PAGE); }, [catSlug]);

  const inScope = useMemo(() => (category ? OPPORTUNITIES.filter((o) => o.category === category.slug) : OPPORTUNITIES), [category]);
  const results = useMemo(() => filterOpportunities(inScope, { ...f, location: f.loc }), [inScope, f.q, f.type, f.mode, f.level, f.deadline, f.loc, f.paid, f.sort]); // eslint-disable-line react-hooks/exhaustive-deps
  const typeCounts = useMemo(() => Object.fromEntries(TYPES.map((t) => [t.id, inScope.filter((o) => o.type === t.id).length])), [inScope]);

  const activeFilters = FILTER_KEYS.filter((k) => f[k]);
  const browsing = activeFilters.length === 0;

  const featured = useMemo(() => {
    const pool = inScope.filter((o) => o.linkKind !== 'broken');
    const feat = pool.filter((o) => o.featured);
    const fill = pool.filter((o) => !o.featured && o.linkKind === 'program');
    return [...feat, ...fill].slice(0, 3);
  }, [inScope]);
  const recent = useMemo(() => [...inScope].filter((o) => o.linkKind !== 'broken').sort((a, b) => b.addedRank - a.addedRank).slice(0, 3), [inScope]);
  const recommended = useMemo(() => recommend(saved, 6).filter((o) => !category || o.category === category.slug).slice(0, 3), [saved, category]);

  if (catSlug && !category) return <Navigate to="/discover" replace />;

  const typeApp = f.type && { research: SYSTEM_APPS.research, competition: SYSTEM_APPS.competitions, fellowship: SYSTEM_APPS.fellowships, scholarship: SYSTEM_APPS.scholarships }[f.type];
  const windowTitle = category ? `Discover — ${category.name}` : typeApp ? typeApp.name : 'Discover';
  const titleIcon = category
    ? <CategoryIcon category={category} size={20} />
    : typeApp ? <AppIcon Icon={typeApp.Icon} from={typeApp.from} to={typeApp.to2} size={20} /> : <AppIcon Icon={Compass} from="#3b82f6" to="#4f46e5" size={20} />;

  const chipLabel = (k) => {
    const v = f[k];
    if (k === 'q') return `“${v}”`;
    if (k === 'type') return TYPE_BY_ID[v].plural;
    if (k === 'mode') return MODES.find((m) => m.id === v)?.label;
    if (k === 'level') return LEVELS.find((m) => m.id === v)?.label;
    if (k === 'deadline') return DEADLINE_OPTIONS.find((d) => d.value === v)?.label;
    if (k === 'paid') return v === 'paid' ? 'Paid' : 'Unpaid';
    return v;
  };
  const clearAll = () => { setQuery(''); pushedQ.current = ''; set(Object.fromEntries(FILTER_KEYS.map((k) => [k, '']))); };
  const catLink = (slug) => {
    const keep = new URLSearchParams(params);
    const qs = keep.toString();
    return `/discover${slug ? `/${slug}` : ''}${qs ? `?${qs}` : ''}`;
  };

  return (
    <PageWindow title={windowTitle} icon={titleIcon}>
      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden w-[232px] flex-shrink-0 border-r border-slate-900/[0.06] bg-slate-50/60 md:block" aria-label="Browse by field and type">
          <div className="sticky top-[calc(var(--topbar-h)+2.75rem)] max-h-[calc(100vh-var(--topbar-h)-2.75rem)] overflow-y-auto p-3">
            <div className="eyebrow mb-1.5 px-2">Fields</div>
            <nav className="space-y-px">
              <Link to={catLink('')} className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] ${!category ? 'bg-white font-semibold text-slate-900 shadow-sm ring-1 ring-slate-900/5' : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'}`}>
                <AppIcon Icon={Compass} from="#3b82f6" to="#4f46e5" size={22} />
                <span className="flex-1">All fields</span>
                <span className="font-mono text-[10.5px] text-slate-400">{OPPORTUNITIES.length}</span>
              </Link>
              {CATEGORIES.map((c) => (
                <Link key={c.slug} to={catLink(c.slug)} aria-current={category?.slug === c.slug ? 'page' : undefined}
                  className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] ${category?.slug === c.slug ? 'bg-white font-semibold text-slate-900 shadow-sm ring-1 ring-slate-900/5' : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'}`}>
                  <CategoryIcon category={c} size={22} />
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                  <span className="font-mono text-[10.5px] text-slate-400">{COUNTS_BY_CATEGORY[c.slug]}</span>
                </Link>
              ))}
            </nav>
            <div className="eyebrow mb-1.5 mt-5 px-2">Type</div>
            <div className="space-y-px">
              <button type="button" onClick={() => set({ type: '' })} className={`flex w-full items-center rounded-lg px-2 py-1.5 text-left text-[13px] ${!f.type ? 'bg-white font-semibold text-slate-900 shadow-sm ring-1 ring-slate-900/5' : 'text-slate-600 hover:bg-white/70'}`}>
                <span className="flex-1">All types</span><span className="font-mono text-[10.5px] text-slate-400">{inScope.length}</span>
              </button>
              {TYPES.filter((t) => typeCounts[t.id]).map((t) => (
                <button key={t.id} type="button" onClick={() => set({ type: f.type === t.id ? '' : t.id })} aria-pressed={f.type === t.id}
                  className={`flex w-full items-center rounded-lg px-2 py-1.5 text-left text-[13px] ${f.type === t.id ? 'bg-white font-semibold text-slate-900 shadow-sm ring-1 ring-slate-900/5' : 'text-slate-600 hover:bg-white/70'}`}>
                  <span className="flex-1">{t.plural}</span><span className="font-mono text-[10.5px] text-slate-400">{typeCounts[t.id]}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="min-w-0 flex-1">
          {/* Header */}
          <div className="relative overflow-hidden border-b border-slate-900/[0.06] px-4 pb-5 pt-5 sm:px-6" style={category ? { background: `linear-gradient(120deg, ${category.from}22, ${category.to}0d 60%, transparent)` } : { background: 'linear-gradient(120deg, #3b82f61a, #6366f10d 60%, transparent)' }}>
            {category && <category.Icon className="absolute -right-8 -top-10 h-48 w-48 opacity-[0.06]" style={{ color: category.to }} aria-hidden="true" />}
            <div className="flex items-center gap-4">
              {category ? <CategoryIcon category={category} size={56} /> : typeApp ? <AppIcon Icon={typeApp.Icon} from={typeApp.from} to={typeApp.to2} size={56} /> : <AppIcon Icon={Compass} from="#3b82f6" to="#4f46e5" size={56} />}
              <div className="min-w-0">
                <h1 className="text-[22px] font-semibold tracking-tight text-slate-900 sm:text-[26px]">{category ? category.full : typeApp ? `${typeApp.name}` : 'Discover opportunities'}</h1>
                <p className="mt-0.5 text-[13.5px] text-slate-600">{category ? category.blurb : typeApp ? typeApp.desc : 'Every internship, research program, competition and fellowship we track, linked to its official page.'}</p>
              </div>
            </div>

            {/* Mobile field strip */}
            <div className="scrollbar-none -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 md:hidden">
              <Link to={catLink('')} className={`chip h-8 flex-shrink-0 px-3 ${!category ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'}`}>All</Link>
              {CATEGORIES.map((c) => (
                <Link key={c.slug} to={catLink(c.slug)} className={`chip h-8 flex-shrink-0 pl-1 pr-3 ${category?.slug === c.slug ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'}`}>
                  <CategoryIcon category={c} size={22} /> {c.name}
                </Link>
              ))}
            </div>

            {/* Search + sort */}
            <div className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={category ? `Search ${category.name.toLowerCase()} by title or organization…` : 'Search by title, organization or website…'}
                  className="field h-11 pl-9 text-[14px]"
                  aria-label="Search opportunities"
                />
              </div>
              <select aria-label="Sort" className="field hidden h-11 w-[190px] sm:block" value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
                {SORTS.map((s) => <option key={s.value} value={s.value}>Sort: {s.label}</option>)}
              </select>
              <button type="button" onClick={() => setSheet(true)} className="btn btn-outline h-11 md:hidden" aria-label="Open filters">
                <SlidersHorizontal className="h-4 w-4" />
                {activeFilters.filter((k) => k !== 'q').length > 0 && <span className="rounded-full bg-blue-600 px-1.5 text-[10px] text-white">{activeFilters.filter((k) => k !== 'q').length}</span>}
              </button>
            </div>

            <div className="mt-3 hidden md:block"><FilterControls f={f} set={set} /></div>
          </div>

          {/* Active filters */}
          <div className="flex flex-wrap items-center gap-2 px-4 pt-4 sm:px-6" aria-live="polite">
            <span className="text-[13px] text-slate-600"><span className="font-semibold text-slate-900">{results.length}</span> {results.length === 1 ? 'opportunity' : 'opportunities'}</span>
            {activeFilters.map((k) => (
              <button key={k} type="button" onClick={() => { if (k === 'q') { setQuery(''); pushedQ.current = ''; } set({ [k]: '' }); }} className="chip h-7 bg-blue-50 text-blue-800 ring-1 ring-inset ring-blue-600/15 hover:bg-blue-100" aria-label={`Remove filter ${chipLabel(k)}`}>
                {chipLabel(k)} <X className="h-3 w-3" />
              </button>
            ))}
            {activeFilters.length > 1 && <button type="button" onClick={clearAll} className="text-[12px] font-medium text-slate-500 underline-offset-2 hover:text-slate-900 hover:underline">Clear all</button>}
            <select aria-label="Sort" className="field ml-auto h-8 w-auto text-[12px] sm:hidden" value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          <div className="px-4 py-5 sm:px-6">
            {inScope.length === 0 ? (
              <div className="mx-auto max-w-md py-14 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100"><Lightbulb className="h-5 w-5 text-slate-500" /></span>
                <h2 className="mt-3 text-[16px] font-semibold text-slate-900">No verified {category.name.toLowerCase()} listings yet</h2>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">We only list programs we can link to on an official site, so this field is still empty. Try a related field, or tell us about a program.</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {(RELATED[category.slug] || []).map((s) => (
                    <Link key={s} to={`/discover/${s}`} className="btn btn-sm btn-outline"><CategoryIcon category={CATEGORY_BY_SLUG[s]} size={18} /> {CATEGORY_BY_SLUG[s].name}</Link>
                  ))}
                  <a href={PARTNER_FORM} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-ghost">Suggest a program ↗</a>
                </div>
              </div>
            ) : (
              <>
                {browsing && f.sort === 'relevance' && (
                  <>
                    <Shelf icon={Sparkles} title="Recommended for you" items={recommended} tone="bg-indigo-50 text-indigo-700" />
                    <Shelf icon={Star} title="Featured" items={featured} tone="bg-blue-50 text-blue-700" />
                    <Shelf icon={Clock3} title="Recently added" items={recent} tone="bg-slate-100 text-slate-700" />
                    <h2 className="mb-3 text-[14px] font-semibold tracking-tight text-slate-900">All {category ? category.name : 'opportunities'}</h2>
                  </>
                )}
                {results.length === 0 ? (
                  <div className="mx-auto max-w-md py-14 text-center">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100"><Search className="h-5 w-5 text-slate-500" /></span>
                    <h2 className="mt-3 text-[16px] font-semibold text-slate-900">Nothing matches these filters</h2>
                    <p className="mt-1.5 text-[13.5px] text-slate-600">Try removing a filter or searching a broader term.</p>
                    <button type="button" onClick={clearAll} className="btn btn-dark btn-sm mt-4">Clear filters</button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {results.slice(0, limit).map((o, i) => (
                        <motion.div
                          key={o.slug}
                          initial={reduced ? false : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: reduced ? 0 : Math.min(i % PAGE, 12) * 0.025, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <OpportunityCard opportunity={o} />
                        </motion.div>
                      ))}
                    </div>
                    {results.length > limit && (
                      <div className="mt-6 flex justify-center">
                        <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="btn btn-outline">
                          Show more <span className="font-mono text-[11px] text-slate-400">{Math.min(PAGE, results.length - limit)} of {results.length - limit}</span>
                        </button>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter sheet: portaled, because the window's backdrop-filter would otherwise anchor position:fixed to it */}
      {createPortal(<AnimatePresence>
        {sheet && (
          <>
            <motion.div key="s-scrim" className="fixed inset-0 z-[70] bg-slate-950/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)} />
            <motion.div
              key="s-panel"
              role="dialog" aria-modal="true" aria-label="Filters"
              className="pb-safe fixed inset-x-0 bottom-0 z-[71] max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl"
              initial={reduced ? false : { y: '100%' }} animate={{ y: 0 }} exit={reduced ? { opacity: 0 } : { y: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-200" />
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[17px] font-semibold text-slate-900">Filters</h2>
                <button type="button" onClick={clearAll} className="text-[13px] font-medium text-blue-700">Reset</button>
              </div>
              <div className="eyebrow mb-1.5">Type</div>
              <div className="mb-4 flex flex-wrap gap-1.5">
                {TYPES.filter((t) => typeCounts[t.id]).map((t) => (
                  <button key={t.id} type="button" aria-pressed={f.type === t.id} onClick={() => set({ type: f.type === t.id ? '' : t.id })}
                    className={`chip h-8 px-3 ${f.type === t.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`}>{t.plural} · {typeCounts[t.id]}</button>
                ))}
              </div>
              <FilterControls f={f} set={set} stacked />
              <button type="button" onClick={() => setSheet(false)} className="btn btn-primary btn-lg mt-6 w-full">Show {results.length} results</button>
            </motion.div>
          </>
        )}
      </AnimatePresence>, document.body)}
    </PageWindow>
  );
}
