import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ArrowRight, Search, Sparkles, LogIn, CalendarClock, Handshake, Lightbulb } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDesktop } from '../context/DesktopContext';
import { useSystem } from '../context/SystemContext';
import { CATEGORIES, CATEGORY_BY_SLUG } from '../lib/categories';
import { OPPORTUNITIES, COUNTS_BY_CATEGORY, LIVE_STATS, TYPES, monthsUntil, MONTHS } from '../lib/opportunities';
import { PARTNERS } from '../data/partners';
import { CategoryIcon } from '../components/os/AppIcon';
import { BrandTile } from '../components/os/Brand';
import DesktopWindow from '../components/os/DesktopWindow';
import OrgLogo from '../components/os/OrgLogo';
import OpportunityCard from '../components/opportunity/OpportunityCard';
import { useNow, formatTime, formatDate } from '../components/os/Clock';

const PARTNER_FORM = 'https://form.typeform.com/to/qzET9mgP';

/** Where to point people when a field has no verified listings yet. */
const RELATED = { cybersecurity: ['computer-science', 'math-data'], psychology: ['research', 'medicine'] };

const UPCOMING = OPPORTUNITIES
  .filter((o) => o.deadlineMonth != null && o.linkKind !== 'broken')
  .sort((a, b) => monthsUntil(a) - monthsUntil(b) || b.featured - a.featured || a.addedRank - b.addedRank)
  .slice(0, 5);

function greeting(d) {
  const h = d.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

const ICON_ROW_H = 98;

/* ─── Desktop icon ─────────────────────────────────────────────────────── */
function DesktopIcon({ category, onOpen, selected }) {
  const count = COUNTS_BY_CATEGORY[category.slug];
  return (
    <button
      type="button"
      onClick={(e) => onOpen(category.slug, e.currentTarget.querySelector('[data-icon]').getBoundingClientRect())}
      className={`group flex w-[84px] flex-col items-center gap-1 rounded-[3px] border px-1 pb-1 pt-1.5 text-center outline-none transition-colors duration-100 ${
        selected
          ? 'border-[rgba(170,205,250,0.75)] bg-[rgba(120,165,230,0.35)]'
          : 'border-transparent hover:border-[rgba(170,205,250,0.45)] hover:bg-[rgba(120,165,230,0.18)] focus-visible:border-[rgba(170,205,250,0.75)] focus-visible:bg-[rgba(120,165,230,0.3)]'
      }`}
      aria-label={`Open ${category.full} (${count} opportunities)`}
      title={`${category.full}\n${count} opportunit${count === 1 ? 'y' : 'ies'}`}
    >
      <span data-icon className="block transition-transform duration-100 group-active:scale-95">
        <CategoryIcon category={category} size={48} shortcut />
      </span>
      <span className="line-clamp-2 text-[12px] leading-[1.25] text-white text-shadow-desktop">{category.name}</span>
    </button>
  );
}

/* ─── Category window content ──────────────────────────────────────────── */
function CategoryWindowBody({ category, onOpenFull, onOpenRelated }) {
  const items = useMemo(() => OPPORTUNITIES.filter((o) => o.category === category.slug), [category.slug]);
  const preview = useMemo(() => [...items].sort((a, b) => ((a.linkKind === 'broken') - (b.linkKind === 'broken')) || (b.featured - a.featured) || ((b.linkKind === 'program') - (a.linkKind === 'program')) || a.addedRank - b.addedRank).slice(0, 6), [items]);
  const typeCounts = TYPES.map((t) => ({ ...t, n: items.filter((o) => o.type === t.id).length })).filter((t) => t.n);

  return (
    <div className="flex min-h-full flex-col">
      <div className="relative overflow-hidden px-5 pb-4 pt-5" style={{ background: `linear-gradient(135deg, ${category.from}1f, ${category.to}10)` }}>
        <category.Icon className="absolute -right-6 -top-6 h-36 w-36 opacity-[0.07]" style={{ color: category.to }} />
        <div className="flex items-center gap-4">
          <CategoryIcon category={category} size={60} />
          <div className="min-w-0">
            <h2 id={`win-${category.slug}`} className="text-[19px] font-semibold tracking-tight text-slate-900">{category.full}</h2>
            <p className="mt-0.5 text-[13px] leading-snug text-slate-600">{category.blurb}</p>
          </div>
        </div>
        {typeCounts.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {typeCounts.map((t) => (
              <Link key={t.id} to={`/discover/${category.slug}?type=${t.id}`} className="chip bg-white/80 text-slate-700 ring-1 ring-inset ring-slate-900/10 hover:bg-white">
                {t.plural} <span className="font-mono text-slate-400">{t.n}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100"><Lightbulb className="h-5 w-5 text-slate-500" /></span>
          <h3 className="mt-3 text-[15px] font-semibold text-slate-900">No verified listings here yet</h3>
          <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-slate-600">
            We only list programs we can link to directly, so this field is still empty. Nearby fields have related opportunities.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {(RELATED[category.slug] || []).map((s) => (
              <button key={s} type="button" onClick={(e) => onOpenRelated(s, e.currentTarget.getBoundingClientRect())} className="btn btn-sm btn-outline">
                <CategoryIcon category={CATEGORY_BY_SLUG[s]} size={18} /> {CATEGORY_BY_SLUG[s].name}
              </button>
            ))}
            <a href={PARTNER_FORM} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-ghost">Suggest a program ↗</a>
          </div>
        </div>
      ) : (
        <div className="flex-1 px-3 py-3">
          <div className="eyebrow mb-1 px-2">Highlights</div>
          <div>{preview.map((o) => <OpportunityCard key={o.slug} opportunity={o} variant="row" />)}</div>
        </div>
      )}

      <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-slate-900/[0.06] bg-white/85 px-4 py-3 backdrop-blur">
        <span className="font-mono text-[11px] text-slate-500">{items.length} listing{items.length === 1 ? '' : 's'}</span>
        <button type="button" onClick={onOpenFull} className="btn btn-sm btn-primary">
          Open {category.name} <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ─── Welcome window content ───────────────────────────────────────────── */
function WelcomeBody({ user }) {
  return (
    <div className="flex min-h-full flex-col justify-between p-6 sm:p-8">
      <div>
        <p className="text-[clamp(18px,1.7vw,23px)] font-semibold leading-[1.3] tracking-[-0.02em] text-slate-900">
          Real internships, research programs and competitions for high school &amp; college students, organized into apps. Open a field on the left to start.
        </p>
        <dl className="mt-6 grid grid-cols-3 gap-3">
          {[
            [LIVE_STATS.opportunities, 'opportunities'],
            [LIVE_STATS.fields, 'career fields'],
            [LIVE_STATS.organizations, 'organizations'],
          ].map(([n, l]) => (
            <div key={l} className="rounded-xl border border-slate-200/80 bg-white/70 px-3 py-2.5">
              <dt className="sr-only">{l}</dt>
              <dd className="text-[22px] font-semibold tracking-tight text-slate-900">{n}</dd>
              <div className="font-mono text-[10.5px] uppercase tracking-wider text-slate-500">{l}</div>
            </div>
          ))}
        </dl>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {user ? (
          <>
            <Link to="/discover" className="btn btn-primary">Open Discover <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/match" className="btn btn-outline"><Sparkles className="h-4 w-4 text-blue-600" /> Find my match</Link>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-primary"><LogIn className="h-4 w-4" /> Sign in free with Google</Link>
            <Link to="/about" className="btn btn-ghost">How it works</Link>
          </>
        )}
      </div>
    </div>
  );
}

/* ─── Widgets ──────────────────────────────────────────────────────────── */
function DeadlinesWidget({ dark = false }) {
  return (
    <section className={`${dark ? 'glass-dark' : 'glass-light shadow-lg'} rounded-2xl p-3`} aria-labelledby="w-deadlines">
      <div className="flex items-center gap-2 px-1 pb-2">
        <CalendarClock className={`h-4 w-4 ${dark ? 'text-sky-300' : 'text-blue-600'}`} />
        <h2 id="w-deadlines" className={`text-[12.5px] font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>Usually due soon</h2>
      </div>
      <ul className="space-y-0.5">
        {UPCOMING.map((o) => (
          <li key={o.slug}>
            <Link to={`/opportunity/${o.slug}`} className={`flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 ${dark ? 'hover:bg-white/10' : 'hover:bg-slate-900/[0.04]'}`}>
              <OrgLogo opportunity={o} size={28} />
              <span className={`line-clamp-2 min-w-0 flex-1 text-[12.5px] leading-snug ${dark ? 'text-white/90' : 'text-slate-800'}`}>{o.title}</span>
              <span className="rounded-md bg-blue-600 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">{MONTHS[o.deadlineMonth]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PartnersWidget() {
  return (
    <section className="glass-light rounded-2xl p-3 shadow-lg" aria-labelledby="w-partners">
      <div className="flex items-center justify-between px-1 pb-2">
        <div className="flex items-center gap-2">
          <Handshake className="h-4 w-4 text-blue-600" />
          <h2 id="w-partners" className="text-[12.5px] font-semibold text-slate-900">Partner network</h2>
        </div>
        <Link to="/partners" className="text-[11.5px] text-slate-500 hover:text-slate-900">View all</Link>
      </div>
      <div className="grid grid-cols-6 gap-1.5">
        {PARTNERS.map((p) => (
          <Link key={p.id} to="/partners" title={p.name} className="aspect-square overflow-hidden rounded-lg bg-white ring-1 ring-slate-900/10 transition-transform hover:scale-105">
            <img src={p.logo} alt={p.name} loading="lazy" className="h-full w-full object-cover" />
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ─── Mobile launcher ──────────────────────────────────────────────────── */
function MobileLauncher({ user }) {
  const now = useNow();
  const { openStart } = useSystem();
  return (
    <div className="mx-auto max-w-3xl px-4 pb-28 pt-[calc(var(--topbar-h)+1.5rem)] lg:hidden">
      <div className="text-white">
        <div className="text-[52px] font-semibold leading-none tracking-tight tabular-nums text-shadow-desktop">{formatTime(now)}</div>
        <div className="mt-1 text-[15px] font-medium text-white/85 text-shadow-desktop">{formatDate(now, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
        <p className="mt-4 text-[14px] leading-relaxed text-white/80">
          {greeting(now)}{user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}. {LIVE_STATS.opportunities} real opportunities across {LIVE_STATS.fields} fields.
        </p>
      </div>

      <button type="button" onClick={() => openStart()} className="glass-light mt-5 flex h-12 w-full items-center gap-3 rounded-2xl px-4 text-left text-[14px] text-slate-500 shadow-lg">
        <Search className="h-4 w-4" /> Search programs, organizations…
      </button>

      <h2 className="sr-only">Career fields</h2>
      <div className="mt-6 grid grid-cols-4 gap-x-2 gap-y-5 sm:grid-cols-6">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} to={`/discover/${c.slug}`} className="flex flex-col items-center gap-1.5 text-center active:scale-95 transition-transform">
            <CategoryIcon category={c} size={58} />
            <span className="line-clamp-2 text-[11.5px] font-bold leading-tight text-white text-shadow-desktop">{c.name}</span>
          </Link>
        ))}
      </div>

      {!user && (
        <div className="glass-light mt-7 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <BrandTile size={40} />
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-semibold text-slate-900">Free with Google sign-in</div>
              <div className="text-[12.5px] text-slate-600">Unlock apply links, filters and saved lists.</div>
            </div>
          </div>
          <Link to="/login" className="btn btn-primary mt-3 w-full">Sign in</Link>
        </div>
      )}

      <div className="mt-5"><DeadlinesWidget /></div>
    </div>
  );
}

/* ─── Desktop (md+) ────────────────────────────────────────────────────── */
export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const desk = useDesktop();
  const [welcome, setWelcome] = useState(() => {
    try { return sessionStorage.getItem('ib.welcomeClosed') !== '1'; } catch { return true; }
  });
  const [welcomeZ, setWelcomeZ] = useState(5);
  const [welcomePos, setWelcomePos] = useState(null);
  const [vw, setVw] = useState(() => window.innerWidth);
  const [vh, setVh] = useState(() => window.innerHeight);

  useEffect(() => {
    document.title = 'InternBridge — real internships & programs for students';
    const onResize = () => { setVw(window.innerWidth); setVh(window.innerHeight); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Icons fill columns top-to-bottom; on shorter laptop screens that means more columns,
  // so windows open to the right of however many columns there actually are.
  const iconRows = Math.max(1, Math.floor((vh - 40 - 48 - 16 + 2) / (ICON_ROW_H + 2)));
  const iconCols = Math.ceil(CATEGORIES.length / iconRows);
  const iconAreaW = iconCols * 86 + 16;
  const welcomeDefault = { x: Math.max(iconAreaW + 24, Math.min(vw - 380 - 640, (vw - 640) / 2 + 40)), y: vh < 800 ? 64 : 96 };
  const windowBase = { x: Math.max(iconAreaW + 8, Math.min(vw - 640, iconAreaW + 80)), y: 64 };
  // Widgets only when they fit beside the icons and a window.
  const showWidgets = vw >= iconAreaW + 620 + 340;

  const openCategory = (slug, rect) => desk.open(slug, rect);
  const closeWelcome = () => { setWelcome(false); try { sessionStorage.setItem('ib.welcomeClosed', '1'); } catch { /* ignore */ } };
  const welcomeFocused = desk.topId == null || welcomeZ > Math.max(0, ...desk.windows.filter((w) => !w.minimized).map((w) => w.z));

  return (
    <>
      <MobileLauncher user={user} />

      <div className="fixed inset-0 hidden lg:block" style={{ top: 'var(--topbar-h)' }}>
        {/* Icon grid: fills columns top-to-bottom like a real desktop */}
        <nav
          aria-label="Career field apps"
          className="absolute left-2 top-2 grid grid-flow-col content-start gap-x-0.5 gap-y-0.5"
          style={{ gridTemplateRows: `repeat(auto-fill, ${ICON_ROW_H}px)`, height: 'calc(100vh - var(--topbar-h) - var(--taskbar-h) - 16px)' }}
        >
          {CATEGORIES.map((c) => <DesktopIcon key={c.slug} category={c} onOpen={openCategory} selected={desk.topId === c.slug && !welcomeFocused} />)}
        </nav>

        {showWidgets && (
          <aside aria-label="Widgets" className="absolute right-4 top-4 w-[300px] space-y-3">
            <DeadlinesWidget />
            <PartnersWidget />
          </aside>
        )}

        {/* Windows */}
        <div className="pointer-events-none absolute inset-0 [&>*]:pointer-events-auto" style={{ top: 'calc(-1 * var(--topbar-h))' }}>
          <AnimatePresence>
            {welcome && (
              <DesktopWindow
                key="welcome"
                title="Welcome — InternBridge"
                icon={<BrandTile size={20} />}
                pos={welcomePos || welcomeDefault}
                onMove={setWelcomePos}
                z={welcomeZ}
                focused={welcomeFocused}
                onFocus={() => setWelcomeZ(desk.bumpZ())}
                onClose={closeWelcome}
                onMinimize={closeWelcome}
                onMaximize={() => navigate(user ? '/discover' : '/about')}
                width={620}
                height={370}
              >
                <WelcomeBody user={user} />
              </DesktopWindow>
            )}
            {desk.windows.filter((w) => !w.minimized).map((w) => {
              const c = CATEGORY_BY_SLUG[w.id];
              const pos = w.pos || { x: windowBase.x + w.offset.x, y: windowBase.y + 40 + w.offset.y };
              return (
                <DesktopWindow
                  key={w.id}
                  title={c.full}
                  icon={<CategoryIcon category={c} size={20} />}
                  pos={pos}
                  onMove={(p) => desk.move(w.id, p)}
                  z={w.z}
                  focused={desk.topId === w.id && !welcomeFocused}
                  onFocus={() => { if (desk.topId !== w.id || welcomeFocused) desk.focus(w.id); }}
                  onClose={() => desk.close(w.id)}
                  onMinimize={() => desk.minimize(w.id)}
                  onMaximize={() => navigate(`/discover/${w.id}`)}
                  origin={w.origin}
                  labelledBy={`win-${w.id}`}
                  width={600}
                  height={560}
                >
                  <CategoryWindowBody
                    category={c}
                    onOpenFull={() => navigate(`/discover/${w.id}`)}
                    onOpenRelated={openCategory}
                  />
                </DesktopWindow>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
