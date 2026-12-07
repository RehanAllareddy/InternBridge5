import { useEffect, useState } from 'react';

/** Current time, re-rendering on the minute boundary. */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let interval;
    const timeout = setTimeout(() => {
      setNow(new Date());
      interval = setInterval(() => setNow(new Date()), 60_000);
    }, (60 - new Date().getSeconds()) * 1000);
    return () => { clearTimeout(timeout); clearInterval(interval); };
  }, []);
  return now;
}

export const formatTime = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
export const formatDate = (d, opts = { weekday: 'short', month: 'short', day: 'numeric' }) => d.toLocaleDateString([], opts);
