import { useState, useEffect, useCallback } from 'react';

export type ThemePreference = 'system' | 'light' | 'dark';
export type DensityMode = 'comfortable' | 'compact';

export const THEME_STORAGE_KEY = 'asd_pec_theme_v1';
export const DENSITY_STORAGE_KEY = 'asd_pec_density_v1';

export function getStoredTheme(): ThemePreference {
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    if (val === 'light' || val === 'dark' || val === 'system') return val;
  } catch {
    // Ignore storage errors
  }
  return 'system';
}

export function getStoredDensity(): DensityMode {
  try {
    const val = localStorage.getItem(DENSITY_STORAGE_KEY);
    if (val === 'compact' || val === 'comfortable') return val;
  } catch {
    // Ignore storage errors
  }
  return 'comfortable';
}

export function applyThemePreference(pref: ThemePreference): boolean {
  if (typeof document === 'undefined') return false;
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = pref === 'dark' || (pref === 'system' && prefersDark);

  const root = document.documentElement;
  root.classList.toggle('dark', isDark);
  root.classList.toggle('light', pref === 'light');
  root.dataset.theme = pref;

  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', pref === 'system' ? 'light dark' : pref);
  }

  return isDark;
}

export function applyDensityMode(mode: DensityMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.density = mode;
}

export function useThemeAndDensity() {
  const [theme, setThemeState] = useState<ThemePreference>(() => getStoredTheme());
  const [density, setDensityState] = useState<DensityMode>(() => getStoredDensity());
  const [resolvedDark, setResolvedDark] = useState<boolean>(() => applyThemePreference(getStoredTheme()));

  useEffect(() => {
    setResolvedDark(applyThemePreference(theme));
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore
    }

    if (theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return;
    }

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      setResolvedDark(applyThemePreference('system'));
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [theme]);

  useEffect(() => {
    applyDensityMode(density);
    try {
      localStorage.setItem(DENSITY_STORAGE_KEY, density);
    } catch {
      // Ignore
    }
  }, [density]);

  const setTheme = useCallback((next: ThemePreference) => {
    setThemeState(next);
  }, []);

  const setDensity = useCallback((next: DensityMode) => {
    setDensityState(next);
  }, []);

  return {
    theme,
    setTheme,
    resolvedDark,
    density,
    setDensity,
  };
}
