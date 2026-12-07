import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SignInScreen from '../components/os/SignInScreen';

/** /login: the same sign-in screen as the desktop's first run. Firebase Google auth is unchanged. */
export default function Login() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromLoc = location.state?.from;
  const from = fromLoc && fromLoc.pathname !== '/login' ? `${fromLoc.pathname}${fromLoc.search || ''}` : '/discover';

  useEffect(() => { document.title = 'Sign in · InternBridge'; }, []);
  useEffect(() => {
    if (user) navigate(from, { replace: true });
  }, [user, navigate, from]);

  return <SignInScreen variant="page" onGuest={() => navigate('/')} guestLabel="Back to desktop" />;
}
