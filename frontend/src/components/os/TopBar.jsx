import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Search, LogOut, UserRound, Bookmark, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { signOutUser } from '../../firebase';
import { TOPBAR_LINKS } from '../../lib/apps';
import { BridgeMark, Wordmark } from './Brand';
import UserAvatar from './UserAvatar';

function isLinkActive(to, location) {
  const [path, query] = to.split('?');
  if (location.pathname !== path && !(path === '/discover' && location.pathname.startsWith('/discover/'))) return false;
  const want = new URLSearchParams(query || '').get('type');
  const have = new URLSearchParams(location.search).get('type');
  return (want || null) === (have || null);
}

export default function TopBar() {
  const { user } = useAuth();
  const { openStart } = useSystem();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDown = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [menuOpen]);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOutUser();
    navigate('/');
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[var(--topbar-h)] border-b border-white/[0.08] bg-[#0b1326]/45 text-white backdrop-blur-xl backdrop-saturate-150">
      <div className="flex h-full items-center gap-2 px-3 sm:px-4">
        <Link to="/" className="flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-white/10" aria-label="InternBridge home">
          <BridgeMark className="h-4 w-auto" />
          <Wordmark dark className="text-[11px]" />
        </Link>

        <nav aria-label="Primary" className="ml-3 hidden items-center gap-0.5 lg:flex">
          {TOPBAR_LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={() => `rounded-md px-2.5 py-1 text-[12.5px] font-medium transition-colors ${isLinkActive(l.to, location) ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => openStart()}
            className="flex h-7 items-center gap-2 rounded-md px-2 text-[12px] text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="Search opportunities"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-white/20 px-1 text-[10px] text-white/60 md:inline">⌘K</kbd>
          </button>


          {user === undefined ? (
            <span className="h-6 w-6 animate-pulse rounded-full bg-white/20" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex h-7 items-center gap-1.5 rounded-md pl-1 pr-1.5 hover:bg-white/10"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Account menu"
              >
                <UserAvatar user={user} size={22} />
                <span className="hidden max-w-[110px] truncate text-[12px] font-medium sm:inline">{user.displayName?.split(' ')[0] || 'Account'}</span>
                <ChevronDown className="h-3 w-3 text-white/60" />
              </button>
              {menuOpen && (
                <div role="menu" className="glass-dark animate-pop absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-xl p-1.5 shadow-2xl">
                  <div className="flex items-center gap-3 px-2.5 py-2.5">
                    <UserAvatar user={user} size={34} />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold">{user.displayName || 'Signed in'}</div>
                      <div className="truncate text-[11px] text-white/55">{user.email}</div>
                    </div>
                  </div>
                  <div className="my-1 h-px bg-white/10" />
                  <Link role="menuitem" to="/account" className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-white/85 hover:bg-white/10 hover:text-white">
                    <UserRound className="h-4 w-4 text-white/50" /> Account & settings
                  </Link>
                  <Link role="menuitem" to="/saved" className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-white/85 hover:bg-white/10 hover:text-white">
                    <Bookmark className="h-4 w-4 text-white/50" /> Saved opportunities
                  </Link>
                  <button role="menuitem" type="button" onClick={handleSignOut} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-white/85 hover:bg-white/10 hover:text-white">
                    <LogOut className="h-4 w-4 text-white/50" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" state={{ from: location }} className="ml-1 flex h-7 items-center rounded-full border border-white/40 px-3 text-[12px] font-medium hover:bg-white hover:text-slate-900">
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
