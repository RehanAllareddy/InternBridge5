import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import WindowControls from './WindowControls';
import { LIVE_STATS } from '../../lib/opportunities';
import { LINK_AUDIT_DATE } from '../../data/linkAudit';

const MAX_KEY = 'ib.windowMaximized';

/**
 * The application window every inner page lives in. Close returns to the
 * desktop; maximize widens the window edge-to-edge (remembered for the session).
 */
export default function PageWindow({ title, icon, children, back, toolbar, bodyClassName = '' }) {
  const navigate = useNavigate();
  const [maximized, setMaximized] = useState(() => {
    try { return sessionStorage.getItem(MAX_KEY) === '1'; } catch { return false; }
  });
  useEffect(() => {
    try { sessionStorage.setItem(MAX_KEY, maximized ? '1' : '0'); } catch { /* ignore */ }
  }, [maximized]);

  useEffect(() => {
    const prev = document.title;
    document.title = title ? `${title} · InternBridge` : 'InternBridge';
    return () => { document.title = prev; };
  }, [title]);

  return (
    <div className={`mx-auto px-2 pb-24 pt-[calc(var(--topbar-h)+0.75rem)] sm:px-4 md:pb-16 md:pt-[calc(var(--topbar-h)+1.25rem)] ${maximized ? 'max-w-none' : 'max-w-[1240px]'} transition-[max-width] duration-300`}>
      <div className="window overflow-clip">
        <div className="window-titlebar sticky top-[var(--topbar-h)] z-20 backdrop-blur-xl">
          <div className="hidden sm:block">
            <WindowControls
              onClose={() => navigate('/')}
              onMinimize={() => navigate('/')}
              onMaximize={() => setMaximized((m) => !m)}
              maximized={maximized}
            />
          </div>
          {back ? (
            <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(back))} className="btn btn-ghost btn-sm h-7 w-7 px-0 sm:ml-1" aria-label="Go back">
              <ArrowLeft className="h-4 w-4" />
            </button>
          ) : null}
          <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
            {icon}
            <div className="window-title">{title}</div>
          </div>
          {toolbar}
          <div className="hidden w-[52px] sm:block" aria-hidden="true" />
        </div>
        <div className={bodyClassName}>{children}</div>
        <StatusBar />
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <footer className="flex flex-col gap-2 border-t border-slate-900/[0.06] bg-slate-50/70 px-4 py-3 text-[11.5px] text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-medium text-slate-600">© {new Date().getFullYear()} InternBridge</span>
        <Link to="/discover" className="hover:text-slate-900">Discover</Link>
        <Link to="/partners" className="hover:text-slate-900">Partners</Link>
        <Link to="/about" className="hover:text-slate-900">About</Link>
        <a href="https://form.typeform.com/to/qzET9mgP" target="_blank" rel="noopener noreferrer" className="hover:text-slate-900">Partner with us ↗</a>
      </div>
      <div className="font-mono text-[10.5px]">
        {LIVE_STATS.opportunities} opportunities · links checked {new Date(`${LINK_AUDIT_DATE}T12:00:00`).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
      </div>
    </footer>
  );
}
