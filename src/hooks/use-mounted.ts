import { useEffect, useState } from 'react';

/**
 * Returns false during SSR and the first client render, then true. Use it to
 * render auth/theme-dependent UI only after hydration so server and client
 * trees always match.
 */
export const useMounted = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted;
};
