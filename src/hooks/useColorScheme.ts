import { useCallback, useEffect, useState } from 'react';

export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

function getStoredTheme(): ResolvedTheme {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function syncMetaElement(theme: ResolvedTheme) {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = theme;
  }
}

export function useColorScheme() {
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(getStoredTheme);

  useEffect(() => {
    syncMetaElement(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        const next: ResolvedTheme = e.newValue === 'light' ? 'light' : 'dark';
        setResolvedTheme(next);
        syncMetaElement(next);
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setResolvedTheme((prev) => {
      const next: ResolvedTheme = prev === 'dark' ? 'light' : 'dark';
      syncMetaElement(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage failures in restricted browsing modes
      }
      return next;
    });
  }, []);

  return { resolvedTheme, toggleTheme };
}
