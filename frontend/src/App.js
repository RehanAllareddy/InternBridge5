import React, { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SavedProvider } from './context/SavedContext';
import { SystemProvider, usePrefersReducedMotion } from './context/SystemContext';
import { DesktopProvider } from './context/DesktopContext';
import ProtectedRoute from './components/ProtectedRoute';
import Wallpaper from './components/os/Wallpaper';
import TopBar from './components/os/TopBar';
import { Taskbar, MobileTabBar } from './components/os/Taskbar';
import StartMenu from './components/os/StartMenu';
import BootScreen from './components/os/BootScreen';
import SignInScreen from './components/os/SignInScreen';
import GuestTimer from './components/os/GuestTimer';
import Home from './pages/Home';
import Discover from './pages/Discover';
import OpportunityDetail from './pages/OpportunityDetail';
import Saved from './pages/Saved';
import Account from './pages/Account';
import About from './pages/About';
import Partners from './pages/Partners';
import Survey from './pages/Survey';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import { categoryForLegacyField } from './lib/categories';

/** Old /internships?field=X links (footer, bookmarks, shared links) map onto the new Discover app. */
function LegacyInternships() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const slug = categoryForLegacyField(params.get('field'));
  params.delete('field');
  const rest = params.toString();
  return <Navigate to={`/discover${slug ? `/${slug}` : ''}${rest ? `?${rest}` : ''}`} replace />;
}

function LegacyDashboard() {
  return <Navigate to="/account" replace />;
}

function CategoryRedirect() {
  const { slug } = useParams();
  return <Navigate to={`/discover/${slug}`} replace />;
}

const BOOTED_KEY = 'ib.booted';
const SIGNIN_KEY = 'ib.signinSeen';
const GUEST_KEY = 'ib.guestUntil';
const GUEST_MS = 30000;
const EXPIRED_KEY = 'ib.guestExpired';
const readGuest = () => { try { return Number(sessionStorage.getItem(GUEST_KEY)) || null; } catch { return null; } };
const readFlag = (k) => { try { return sessionStorage.getItem(k) === '1'; } catch { return true; } };
const setFlag = (k) => { try { sessionStorage.setItem(k, '1'); } catch { /* ignore */ } };
const clearFlag = (k) => { try { sessionStorage.removeItem(k); } catch { /* ignore */ } };

/**
 * First visit to the desktop in a session: boot screen, then (for signed-out visitors)
 * the sign-in screen. Deep links skip straight to their page.
 */
function useStartup(isHome) {
  const { user } = useAuth();
  const [stage, setStage] = useState(() => {
    if (readFlag(EXPIRED_KEY)) return 'signin';
    if (!isHome) return 'done';
    if (!readFlag(BOOTED_KEY)) return 'boot';
    return readFlag(SIGNIN_KEY) ? 'done' : 'signin';
  });
  const finishBoot = useCallback(() => {
    setFlag(BOOTED_KEY);
    setStage((s) => (s === 'boot' ? (readFlag(SIGNIN_KEY) ? 'done' : 'signin') : s));
  }, []);
  const finishSignin = useCallback(() => { setFlag(SIGNIN_KEY); setStage('done'); }, []);
  useEffect(() => { if (stage === 'signin' && user) finishSignin(); }, [stage, user, finishSignin]);

  // Guest preview: 30 seconds on the desktop, then back to the sign-in screen.
  const [guestUntil, setGuestUntil] = useState(readGuest);
  const [now, setNow] = useState(() => Date.now());
  const startGuest = useCallback(() => {
    const until = Date.now() + GUEST_MS;
    try { sessionStorage.setItem(GUEST_KEY, String(until)); } catch { /* ignore */ }
    clearFlag(EXPIRED_KEY);
    setGuestUntil(until);
    setNow(Date.now());
    finishSignin();
  }, [finishSignin]);
  const endGuest = useCallback(() => {
    try { sessionStorage.removeItem(GUEST_KEY); } catch { /* ignore */ }
    setGuestUntil(null);
  }, []);
  useEffect(() => {
    if (!user) return;
    clearFlag(EXPIRED_KEY);
    if (guestUntil) endGuest();
  }, [user, guestUntil, endGuest]);
  useEffect(() => {
    if (!guestUntil || user !== null || stage !== 'done') return undefined;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t >= guestUntil) {
        endGuest();
        clearFlag(SIGNIN_KEY);
        setFlag(EXPIRED_KEY);
        setStage('signin');
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [guestUntil, user, stage, endGuest]);
  const guestRemaining = guestUntil && user === null && stage === 'done' ? Math.max(0, guestUntil - now) : null;

  // Signing out "restarts" the system: back to the desktop, through the boot
  // screen and then the sign-in screen. Covers every sign-out button (and other tabs).
  const navigate = useNavigate();
  const prevUser = useRef(user);
  useEffect(() => {
    const was = prevUser.current;
    prevUser.current = user;
    if (was && user === null) {
      clearFlag(BOOTED_KEY);
      clearFlag(SIGNIN_KEY);
      setStage('boot');
      navigate('/', { replace: true });
    }
  }, [user, navigate]);
  return { stage, user, finishBoot, finishSignin, startGuest, guestRemaining };
}

function Shell() {
  const location = useLocation();
  const reduced = usePrefersReducedMotion();
  const { stage, user, finishBoot, startGuest, guestRemaining } = useStartup(location.pathname === '/');
  const showBoot = stage === 'boot' || (stage === 'signin' && user === undefined);
  const showSignin = stage === 'signin' && user === null;

  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-12 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-900">
        Skip to content
      </a>
      <Wallpaper />
      <TopBar />
      <main id="main" className="min-h-screen">
        <motion.div
          key={location.pathname}
          // The desktop is position:fixed, so it only fades (a transform would re-anchor it during the animation).
          initial={reduced ? false : location.pathname === '/' ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Taskbar />
      <MobileTabBar />
      <StartMenu />
      <AnimatePresence>
        {showBoot && <BootScreen key="boot" onDone={finishBoot} holding={stage !== 'boot'} />}
        {showSignin && <SignInScreen key="signin" onGuest={startGuest} />}
        {guestRemaining != null && <GuestTimer key="guest" remaining={guestRemaining} total={GUEST_MS} />}
      </AnimatePresence>
    </>
  );
}

const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SavedProvider>
          <SystemProvider>
            <DesktopProvider>
              <Routes>
                {/* Login is a full-screen "lock screen" with no taskbar */}
                <Route path="/login" element={<Login />} />

                <Route element={<Shell />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/partners" element={<Partners />} />
                  <Route path="/discover" element={guard(<Discover />)} />
                  <Route path="/discover/:category" element={guard(<Discover />)} />
                  <Route path="/apps/:slug" element={<CategoryRedirect />} />
                  <Route path="/opportunity/:slug" element={guard(<OpportunityDetail />)} />
                  <Route path="/saved" element={guard(<Saved />)} />
                  <Route path="/account" element={guard(<Account />)} />
                  <Route path="/match" element={guard(<Survey />)} />
                  <Route path="/internships" element={<LegacyInternships />} />
                  <Route path="/dashboard" element={<LegacyDashboard />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </DesktopProvider>
          </SystemProvider>
        </SavedProvider>
      </AuthProvider>
      <Analytics />
    </BrowserRouter>
  );
}

export default App;
