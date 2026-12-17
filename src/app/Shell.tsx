import { Suspense } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { AlertTriangle, BookOpen, Coffee, FlaskConical, FolderKanban, Menu, RotateCcw, X } from 'lucide-react';
import type { Locale } from '../domain/types';
import { LOCALE_META, translate } from '../content/translations';
import { RouteLoadingScreen } from '../ui/LoadingIndicator';
import { useAppStore } from './store';

export function Shell({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { preferences, storageWarning, clearStorageWarning, updatePreferences } = useAppStore();
  const location = useLocation();
  const locale = preferences.locale;
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);
  const routeSection = location.pathname.split('/')[1] || 'home';

  const navItems = [
    { to: '/', label: t('navHome'), icon: BookOpen, end: true },
    { to: '/labs', label: t('navLabs'), icon: FlaskConical, end: false },
    { to: '/review', label: t('navReview'), icon: RotateCcw, end: false },
    { to: '/projects', label: t('navProjects'), icon: FolderKanban, end: false },
  ];

  return (
    <div className="min-h-dvh-safe flex flex-col bg-[var(--l3d-bg)] text-[var(--l3d-ink)]">
      <a href="#main-content" className="skip-link">
        {t('skipToContent')}
      </a>

      {/* Clean 3-zone top bar */}
      <header className="sticky top-0 z-20 h-[56px] border-b border-[var(--l3d-border)] bg-[var(--l3d-surface)] px-3 sm:px-6 pt-safe flex items-center justify-between gap-2 sm:gap-4 shrink-0">
        <Link
          to="/"
          className="text-base sm:text-lg font-bold text-[var(--l3d-ink)] no-underline whitespace-nowrap shrink-0 flex items-center gap-2 min-h-[48px]"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
            <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="none" stroke="var(--l3d-primary)" strokeWidth="2" />
            <line x1="12" y1="12" x2="21" y2="7" stroke="var(--l3d-axis-x)" strokeWidth="1.75" />
            <line x1="12" y1="12" x2="12" y2="2" stroke="var(--l3d-axis-y)" strokeWidth="1.75" />
            <line x1="12" y1="12" x2="3" y2="7" stroke="var(--l3d-axis-z)" strokeWidth="1.75" />
            <circle cx="12" cy="12" r="2.8" fill="var(--l3d-accent)" />
          </svg>
          <span>{t('brand')}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => {
                const active = isActive || (to === '/' && location.pathname === '/learn');
                return `min-h-[48px] px-3.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2 no-underline whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[var(--l3d-primary-soft)] text-[var(--l3d-ink)]'
                    : 'text-[var(--l3d-ink-secondary)] hover:bg-[var(--l3d-bg)]'
                }`;
              }}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <select
            aria-label={t('quickLanguageLabel')}
            value={locale}
            onChange={(e) => void updatePreferences({ locale: e.target.value as Locale })}
            className="min-h-[48px] px-2 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-xs font-bold text-[var(--l3d-ink)] shrink-0"
          >
            {(Object.keys(LOCALE_META) as Locale[]).map((code) => (
              <option key={code} value={code}>
                {LOCALE_META[code].short}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t('menu')}
            className="min-h-[48px] min-w-[48px] px-2.5 sm:px-3 rounded-lg text-sm font-semibold text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Menu className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t('menu')}</span>
          </button>
        </div>
      </header>

      {storageWarning && (
        <div
          role="alert"
          className="border-b border-[var(--l3d-warning-border)] bg-[var(--l3d-warning-soft)] px-4 py-2.5 text-sm text-[var(--l3d-ink)] flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 text-[var(--l3d-warning)] shrink-0" aria-hidden="true" />
            <span className="truncate">
              {t('storageQuotaError')}{' '}
              <Link to="/settings" className="font-semibold text-[var(--l3d-primary-text)] underline">
                {t('backup')}
              </Link>
            </span>
          </div>
          <button
            type="button"
            onClick={clearStorageWarning}
            aria-label={t('close')}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md text-[var(--l3d-ink)] shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <main id="main-content" className="flex-1 min-w-0 flex flex-col pb-[64px] md:pb-0">
        <div className="flex-1 min-w-0 w-full">
          <Suspense
            key={routeSection}
            fallback={<RouteLoadingScreen label={t('loadingPage')} hint={t('loadingHint')} />}
          >
            <Outlet />
          </Suspense>
        </div>

        <footer className="border-t border-[var(--l3d-border)] bg-[var(--l3d-surface)] mt-8 px-4 sm:px-6 py-2.5 shrink-0">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--l3d-ink-muted)]">
            <span>
              <strong className="font-semibold text-[var(--l3d-ink-secondary)]">{t('brand')}</strong> · {t('footerNote')}
            </span>
            <div className="flex items-center gap-1">
              <Link
                to="/about"
                className="min-h-[48px] px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--l3d-ink-secondary)] hover:bg-[var(--l3d-bg)] hover:text-[var(--l3d-ink)] no-underline whitespace-nowrap shrink-0"
              >
                <span>{t('aboutShort')}</span>
              </Link>
              <Link
                to="/about"
                state={{ focusSupport: true }}
                className="min-h-[48px] px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--l3d-primary-text)] hover:bg-[var(--l3d-primary-soft)] no-underline whitespace-nowrap shrink-0"
              >
                <Coffee className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t('supportShort')}</span>
              </Link>
            </div>
          </div>
        </footer>
      </main>

      {/* Compact mobile bottom navigation (outside lessons only) */}
      <nav
        aria-label="Primary navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-20 border-t border-[var(--l3d-border)] bg-[var(--l3d-surface)] pb-safe grid grid-cols-4"
      >
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => {
              const active = isActive || (to === '/' && location.pathname === '/learn');
              return `min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold no-underline whitespace-nowrap ${
                active ? 'text-[var(--l3d-primary-text)] bg-[var(--l3d-primary-soft)]/40' : 'text-[var(--l3d-ink-secondary)]'
              }`;
            }}
          >
            <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-full px-1">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
