import { useEffect, useState } from 'react';

/**
 * True once `flag` has stayed true for `delay` ms. Used so quick saves don't
 * flash a spinner (design system: spinners only for waits over 400ms).
 */
export function useDelayedFlag(flag: boolean, delay: number): boolean {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!flag) return;
    const id = setTimeout(() => setShown(true), Math.max(0, delay));
    return () => {
      clearTimeout(id);
      setShown(false);
    };
  }, [flag, delay]);
  return flag && shown;
}
