import type { Locale, ThemePreference } from '../domain/types';
import { LOCALE_META } from '../content/translations';

const BOOT_THEME_KEY = 'learn3d:theme';
const BOOT_LOCALE_KEY = 'learn3d:locale';
const EXPLICIT_LOCALE_KEY = 'learn3d:locale-explicit';

export function hasExplicitLocale(): boolean {
  try {
    return localStorage.getItem(EXPLICIT_LOCALE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markLocaleExplicit(): void {
  try {
    localStorage.setItem(EXPLICIT_LOCALE_KEY, '1');
  } catch {
    // ignore private-mode storage restrictions
  }
}

export function getBootLocale(): Locale {
  try {
    if (!hasExplicitLocale()) return 'fr';
    const saved = localStorage.getItem(BOOT_LOCALE_KEY);
    if (saved === 'en' || saved === 'fr' || saved === 'ar') return saved;
  } catch {
    // ignore
  }
  return 'fr';
}

export function resolveDark(theme: ThemePreference): boolean {
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

export function applyDocumentTheme(theme: ThemePreference): void {
  if (typeof document === 'undefined') return;
  const dark = resolveDark(theme);
  document.documentElement.classList.toggle('dark', dark);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', dark ? '#0A1424' : '#F2F7FF');
  }
  try {
    localStorage.setItem(BOOT_THEME_KEY, theme);
  } catch {
    // ignore private-mode storage restrictions
  }
}

export function applyDocumentLocale(locale: Locale): void {
  if (typeof document === 'undefined') return;
  const meta = LOCALE_META[locale] ?? LOCALE_META.fr;
  document.documentElement.lang = locale;
  document.documentElement.dir = meta.dir;
  try {
    localStorage.setItem(BOOT_LOCALE_KEY, locale);
  } catch {
    // ignore
  }
}

export function applyCachedBootPreferences(): void {
  try {
    const savedTheme = localStorage.getItem(BOOT_THEME_KEY) as ThemePreference | null;
    if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
      applyDocumentTheme(savedTheme);
    } else {
      applyDocumentTheme('light');
    }
    applyDocumentLocale(getBootLocale());
  } catch {
    applyDocumentTheme('light');
    applyDocumentLocale('fr');
  }
}

export function prefersReducedMotion(pref: 'system' | 'reduce'): boolean {
  if (pref === 'reduce') return true;
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}
