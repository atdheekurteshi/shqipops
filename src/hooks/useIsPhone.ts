import { useSyncExternalStore } from 'react';

// Same limit as Tailwind's `sm`.
const query = window.matchMedia('(max-width: 639.98px)');

export function useIsPhone() {
  return useSyncExternalStore(
    notify => {
      query.addEventListener('change', notify);
      return () => query.removeEventListener('change', notify);
    },
    () => query.matches,
  );
}
