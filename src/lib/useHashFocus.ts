import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Scrolls to and briefly highlights the element named by the URL hash (e.g. /papers#pa1). */
export function useHashFocus(deps: unknown[] = []) {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const t = setTimeout(() => {
      const el = document.getElementById(id); if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash, ...deps]);
}
