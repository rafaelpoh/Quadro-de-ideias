import { useState, useEffect, useCallback } from 'react';
import { z } from 'zod';
import { safeGetStorage, safeSetStorage } from '../utils/storage';
import type { ThemeMode } from '../types';

const THEME_STORAGE_KEY = 'quadro_theme_mode';
const ThemeSchema = z.enum(['light', 'dark']);

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    // Verifica preferência do sistema caso não haja storage prévio
    const prefersDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialFallback: ThemeMode = prefersDark ? 'dark' : 'light';
    return safeGetStorage<ThemeMode>(THEME_STORAGE_KEY, ThemeSchema, initialFallback);
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    safeSetStorage(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  return {
    theme,
    toggleTheme,
    isDark: theme === 'dark',
  };
}
