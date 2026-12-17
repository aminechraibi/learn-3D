import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { translate } from '../content/translations';
import { LoadingToast, TopProgressBar } from '../ui/LoadingIndicator';
import { useAppStore } from './store';

const NAV_START_EVENT = 'learn3d:nav-start';
const TOAST_DELAY_MS = 140;
const FAILSAFE_CLEAR_MS = 12000;

function normalizePath(raw: string): string {
  const withoutHash = raw.split('#')[0] ?? '/';
  if (withoutHash === '' || withoutHash === '/') return '/';
  const [pathname, search] = withoutHash.split('?');
  const cleanPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname || '/';
  return search ? `${cleanPath}?${search}` : cleanPath;
}

function getHashPath(): string {
  if (typeof window === 'undefined') return '/';
  const h = window.location.hash;
  if (!h || h === '#') return '/';
  return normalizePath(h.startsWith('#') ? h.slice(1) : h);
}

/** Notify NavigationProgress immediately before a programmatic navigate() call. */
export function signalNavigationStart(targetPath?: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<{ target?: string }>(NAV_START_EVENT, { detail: { target: targetPath } }));
}

export function NavigationProgress({ children }: { children: ReactNode }) {
  const location = useLocation();
  const locale = useAppStore((s) => s.preferences.locale);

  const [barVisible, setBarVisible] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);

  const currentPath = normalizePath(`${location.pathname}${location.search}`);
  const currentPathRef = useRef(currentPath);
  currentPathRef.current = currentPath;

  const toastTimerRef = useRef<number | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const endPending = useCallback(() => {
    clearTimers();
    setBarVisible(false);
    setToastVisible(false);
  }, [clearTimers]);

  const beginPending = useCallback(() => {
    setBarVisible(true);
    if (toastTimerRef.current === null) {
      toastTimerRef.current = window.setTimeout(() => {
        toastTimerRef.current = null;
        setToastVisible(true);
      }, TOAST_DELAY_MS);
    }
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
    }
    failsafeTimerRef.current = window.setTimeout(() => {
      failsafeTimerRef.current = null;
      endPending();
    }, FAILSAFE_CLEAR_MS);
  }, [endPending]);

  useEffect(() => {
    endPending();
  }, [location.key, location.pathname, location.search, endPending]);

  useEffect(() => {
    const onHashOrPop = () => {
      if (getHashPath() !== currentPathRef.current) {
        beginPending();
      }
    };
    const onCustomStart = (ev: Event) => {
      const target = (ev as CustomEvent<{ target?: string }>).detail?.target;
      if (!target || normalizePath(target) !== currentPathRef.current) {
        beginPending();
      }
    };
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    window.addEventListener(NAV_START_EVENT, onCustomStart);
    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
      window.removeEventListener(NAV_START_EVENT, onCustomStart);
      clearTimers();
    };
  }, [beginPending, clearTimers]);

  const handleClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    const target = e.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest('a[href]');
    if (!anchor) return;
    if (anchor.hasAttribute('download')) return;
    const linkTarget = anchor.getAttribute('target');
    if (linkTarget && linkTarget !== '_self') return;

    const rawHref = anchor.getAttribute('href') ?? '';
    if (!rawHref.startsWith('#/')) return;

    const nextPath = normalizePath(rawHref.slice(1));
    if (nextPath !== currentPathRef.current) {
      beginPending();
    }
  };

  return (
    <div
      className="flex-1 flex flex-col min-h-dvh-safe"
      onClickCapture={handleClickCapture}
      aria-busy={barVisible || undefined}
    >
      {barVisible && <TopProgressBar />}
      {children}
      {toastVisible && <LoadingToast label={translate(locale, 'loadingPage')} />}
    </div>
  );
}
