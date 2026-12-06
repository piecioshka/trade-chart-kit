import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

/** The same key the boot script in `index.html` reads before the first paint. */
export const THEME_KEY = 'trade-chart-kit:theme';

const isTheme = (value: unknown): value is Theme =>
  value === 'light' || value === 'dark';

/** The theme the boot script put on `<html>`, or the system one. */
function currentTheme(): Theme {
  const applied = document.documentElement.dataset.theme;
  if (isTheme(applied)) return applied;
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

/** The page theme: kept on `<html data-theme>` and in localStorage. */
export function usePageTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(currentTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const toggle = useCallback(() => {
    setTheme((previous) => {
      const next = previous === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Storage can be off (private mode); the theme still switches.
      }
      return next;
    });
  }, []);
  return [theme, toggle];
}
