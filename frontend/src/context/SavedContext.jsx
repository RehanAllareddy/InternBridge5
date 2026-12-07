import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { OPPORTUNITY_BY_SLUG } from '../lib/opportunities';

/*
 * Saved opportunities, kept per signed-in user in this browser's localStorage
 * (keyed by Firebase uid). There is no user database yet, so saves do not
 * sync across devices; the Account page says so.
 */
const SavedContext = createContext(null);
const keyFor = (uid) => `ib.saved.v1:${uid}`;

function read(uid) {
  try {
    const raw = JSON.parse(localStorage.getItem(keyFor(uid)) || '[]');
    // Drop anything that no longer exists in the catalog.
    return Array.isArray(raw) ? raw.filter((s) => OPPORTUNITY_BY_SLUG[s]) : [];
  } catch {
    return [];
  }
}

export function SavedProvider({ children }) {
  const { user } = useAuth();
  const uid = user ? user.uid : null;
  const [saved, setSaved] = useState([]);

  useEffect(() => { setSaved(uid ? read(uid) : []); }, [uid]);

  // Keep tabs in sync.
  useEffect(() => {
    if (!uid) return undefined;
    const onStorage = (e) => { if (e.key === keyFor(uid)) setSaved(read(uid)); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [uid]);

  const persist = useCallback((next) => {
    setSaved(next);
    if (uid) localStorage.setItem(keyFor(uid), JSON.stringify(next));
  }, [uid]);

  const toggle = useCallback((slug) => {
    persist(saved.includes(slug) ? saved.filter((s) => s !== slug) : [slug, ...saved]);
  }, [saved, persist]);

  const clear = useCallback(() => persist([]), [persist]);

  const value = useMemo(() => ({
    saved,
    isSaved: (slug) => saved.includes(slug),
    toggle,
    clear,
    enabled: !!uid,
  }), [saved, toggle, clear, uid]);

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export const useSaved = () => useContext(SavedContext);
