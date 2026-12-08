import { useEffect, useState } from 'react';

const COMPACT_QUERY = '(max-width: 699px)';
const MEDIUM_QUERY = '(min-width: 700px) and (max-width: 1023px)';

const readTier = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return 'wide';
  if (window.matchMedia(COMPACT_QUERY).matches) return 'compact';
  if (window.matchMedia(MEDIUM_QUERY).matches) return 'medium';
  return 'wide';
};

/**
 * Coarse viewport tier ('compact' | 'medium' | 'wide') that only changes when a
 * breakpoint is crossed, so heavy setups (e.g. WebGL scenes) can key off it
 * without rebuilding on every resize.
 */
export function useViewportTier() {
  const [tier, setTier] = useState(readTier);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const queries = [COMPACT_QUERY, MEDIUM_QUERY].map((q) => window.matchMedia(q));
    const handleChange = () => setTier(readTier());

    queries.forEach((mq) => mq.addEventListener('change', handleChange));
    return () => queries.forEach((mq) => mq.removeEventListener('change', handleChange));
  }, []);

  return tier;
}
