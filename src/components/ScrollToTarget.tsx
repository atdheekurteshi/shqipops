import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// A new page starts at the top, and links such as /#pricing go to their section, also from other pages.
export function ScrollToTarget() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}
