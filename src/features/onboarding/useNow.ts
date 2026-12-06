import { useEffect, useState } from 'react';

/** Current time, updated every `intervalMs`. Drives countdowns like "Resend code in 0:42". */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}
