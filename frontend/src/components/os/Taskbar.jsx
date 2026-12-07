import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Compass, Sparkles, Bookmark, UserRound } from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { useDesktop } from '../../context/DesktopContext';
import { SYSTEM_APPS, TASKBAR_PINS } from '../../lib/apps';
import { CATEGORY_BY_SLUG } from '../../lib/categories';
import AppIcon, { CategoryIcon } from './AppIcon';
import { BridgeMark } from './Brand';
import { useNow, formatTime, formatDate } from './Clock';

function isActive(app, location) {
  const [path, query] = app.to.split('?');
  const onPath = location.pathname === path || (path === '/discover' && location.pathname.startsWith('/discover'));
  if (!onPath) return false;
  const want = new URLSearchParams(query || '').get('type');
  const have = new URLSearchParams(location.search).get('type');
  return (want || null) === (have || null);
}

/** Icon-only taskbar button with a glass highlight when its app is open. */
function TaskIcon({ label, to, onClick, active, running, children }) {
  const cls = `group relative flex h-[44px] w-[52px] items-center justify-center rounded-md border transition-colors ${
    active
      ? 'border-white/25 bg-gradient-to-b from-white/25 to-white/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]'
      : running
        ? 'border-white/10 bg-white/[0.07] hover:border-white/20 hover:bg-white/15'
        : 'border-transparent hover:border-white/15 hover:bg-white/10'
  }`;
  const inner = (
    <>
      <span className="transition-transform duration-150 group-active:scale-95">{children}</span>
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900/95 px-2 py-1 text-[11.5px] font-medium text-white opacity-0 shadow-lg ring-1 ring-white/10 transition-opacity delay-200 group-hover:opacity-100 group-focus-visible:opacity-100">
        {label}
      </span>
    </>
  );
  return to
    ? <Link to={to} className={cls} aria-label={label} aria-current={active ? 'page' : undefined}>{inner}</Link>
    : <button type="button" onClick={onClick} className={cls} aria-label={label} aria-pressed={active}>{inner}</button>;
}

/** Full-width glass taskbar (md and up): start, pinned apps, open windows, clock. */
export function Taskbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { startOpen, openStart, closeStart } = useSystem();
  const { windows, topId, activate, focus } = useDesktop();
  const onDesktop = location.pathname === '/';
  const now = useNow();
  const pageCategory = location.pathname.match(/^\/discover\/([^/]+)/)?.[1];
  const pageCat = pageCategory ? CATEGORY_BY_SLUG[pageCategory] : null;

  return (
    <nav
      aria-label="Taskbar"
      className="fixed inset-x-0 bottom-0 z-40 hidden h-[var(--taskbar-h)] items-center gap-1 border-t border-white/10 bg-[#0a1430]/70 px-2 text-white shadow-[0_-8px_30px_rgba(2,6,23,0.35)] backdrop-blur-2xl backdrop-saturate-150 md:flex"
    >
      <button
        type="button"
        onClick={() => (startOpen ? closeStart() : openStart())}
        aria-expanded={startOpen}
        aria-label="Start menu and search"
        className="group mr-1 flex h-[40px] w-[40px] items-center justify-center rounded-full transition-transform active:scale-95"
        style={{
          background: startOpen
            ? 'radial-gradient(circle at 50% 30%, #4a505a, #24282e 75%)'
            : 'radial-gradient(circle at 50% 30%, #5a616c, #3a3f47 55%, #24282e 100%)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3), 0 0 0 1px rgba(0,0,0,0.4), 0 0 14px rgba(125,211,252,0.3)',
        }}
      >
        <BridgeMark className="h-auto w-[24px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)] transition-transform group-hover:scale-105" />
      </button>

      <TaskIcon label="Desktop" to="/" active={onDesktop}>
        <AppIcon Icon={Home} from="#3b82f6" to="#1e40af" shape="orb" size={30} />
      </TaskIcon>
      {TASKBAR_PINS.map((id) => {
        const app = SYSTEM_APPS[id];
        return (
          <TaskIcon key={id} label={app.name} to={app.to} active={isActive(app, location)}>
            <AppIcon Icon={app.Icon} from={app.from} to={app.to2} shape={app.shape} size={30} />
          </TaskIcon>
        );
      })}

      {(windows.length > 0 || pageCat) && <span className="mx-1 h-7 w-px bg-white/15" aria-hidden="true" />}
      {pageCat && !windows.some((w) => w.id === pageCategory) && (
        <TaskIcon label={pageCat.full} active running onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <CategoryIcon category={pageCat} size={30} />
        </TaskIcon>
      )}
      {windows.map((w) => {
        const c = CATEGORY_BY_SLUG[w.id];
        return (
          <TaskIcon
            key={w.id}
            label={`${c.full}${w.minimized ? ' (minimized)' : ''}`}
            running
            active={onDesktop ? w.id === topId : pageCategory === w.id}
            onClick={() => { if (onDesktop) activate(w.id); else { focus(w.id); navigate('/'); } }}
          >
            <CategoryIcon category={c} size={30} />
          </TaskIcon>
        );
      })}

      <div className="ml-auto flex h-full items-center">
        <div className="px-3 text-right leading-tight" title={formatDate(now, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}>
          <div className="text-[12px] font-medium tabular-nums">{formatTime(now)}</div>
          <div className="text-[11px] tabular-nums text-white/70">{now.toLocaleDateString()}</div>
        </div>
        <Link to="/" aria-label="Show desktop" title="Show desktop" className="h-full w-2 border-l border-white/20 hover:bg-white/15" />
      </div>
    </nav>
  );
}

const TABS = [
  { label: 'Home', to: '/', Icon: Home, match: (p) => p === '/' },
  { label: 'Discover', to: '/discover', Icon: Compass, match: (p) => p.startsWith('/discover') || p.startsWith('/opportunity') },
  { label: 'Match', to: '/match', Icon: Sparkles, match: (p) => p === '/match' },
  { label: 'Saved', to: '/saved', Icon: Bookmark, match: (p) => p === '/saved' },
  { label: 'Account', to: '/account', Icon: UserRound, match: (p) => p === '/account' },
];

/** Bottom tab bar for phones and small tablets. */
export function MobileTabBar() {
  const location = useLocation();
  return (
    <nav aria-label="Primary" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0a1430]/80 backdrop-blur-2xl md:hidden">
      <div className="grid grid-cols-5">
        {TABS.map(({ label, to, Icon, match }) => {
          const active = match(location.pathname);
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[10.5px] font-medium touch-manipulation ${active ? 'text-white' : 'text-white/60'}`}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.3 : 1.8} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
