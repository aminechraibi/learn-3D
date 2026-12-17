import 'fake-indexeddb/auto';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, configure, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { db, defaultPreferences } from '../storage/database';
import { useAppStore } from '../app/store';
import { getBootLocale } from '../app/theme';
import { signalNavigationStart } from '../app/NavigationProgress';
import { DrawerLoadingFallback, LabLoadingStage } from '../ui/LoadingIndicator';

beforeAll(() => {
  configure({ asyncUtilTimeout: 5000 });
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
  Element.prototype.scrollIntoView = vi.fn();
});

beforeEach(async () => {
  cleanup();
  localStorage.clear();
  window.location.hash = '';
  document.documentElement.lang = 'fr';
  document.documentElement.dir = 'ltr';
  await db.delete();
  await db.open();
  useAppStore.setState({
    hydrated: false,
    preferences: { ...defaultPreferences(), theme: 'light' },
    progressByLesson: {},
    reviewQueue: [],
    recentAttempts: [],
    projectSnapshots: {},
    notesByLesson: {},
  });
});

describe('Learn 3D UI integration (jsdom)', () => {
  it('stays on Home in French by default, persists explicit language switch, and runs 01a flow in French', async () => {
    // Stale non-explicit cached 'en' should still default to French
    localStorage.setItem('learn3d:locale', 'en');

    const user = userEvent.setup();
    render(<App />);

    await screen.findByRole('heading', { name: /Apprendre la 3D pas à pas/i });
    expect(screen.getByText(/01a · Déplacer un point/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: /Commencer la leçon 01a/i })).toBeTruthy();

    // Switch header language to English and verify persistence across remount
    const quickLang = screen.getByLabelText(/Changer de langue/i);
    await user.selectOptions(quickLang, 'en');
    await screen.findByRole('heading', { name: /Learn 3D step by step/i });

    cleanup();
    useAppStore.setState({
      hydrated: false,
      preferences: { ...defaultPreferences(), theme: 'light', locale: getBootLocale() },
    });
    render(<App />);
    await screen.findByRole('heading', { name: /Learn 3D step by step/i });

    // Switch back to French and open 01a from Home
    await user.selectOptions(screen.getByLabelText(/Switch language/i), 'fr');
    await screen.findByRole('heading', { name: /Apprendre la 3D pas à pas/i });
    await user.click(screen.getByRole('link', { name: /Commencer la leçon 01a/i }));

    await screen.findByRole('heading', { name: /01a · Déplacer un point/i });
    expect(screen.getByText(/Devine d’abord/i)).toBeTruthy();

    // Switch to Practice tab in French
    await user.click(screen.getByRole('tab', { name: /Exercices/i }));
    const input = await screen.findByRole('textbox', { name: /Ta réponse/i });

    // Wrong sign (-5) triggers French misconception feedback + sr-only announcement
    await user.clear(input);
    await user.type(input, '-5');
    await user.click(screen.getByRole('button', { name: /^Vérifier$/i }));
    await screen.findByText(/^Vérifie le signe$/i);
    expect(screen.getByRole('status').textContent).toContain('Vérifie le signe');

    // Switching language via drawer keeps the learner on the Practice tab
    await user.click(screen.getByRole('button', { name: /^Menu$/i }));
    const drawerLang = await screen.findByLabelText(/^Langue$/i);
    await user.selectOptions(drawerLang, 'en');
    expect(screen.getByRole('tab', { name: /^Practice$/i }).getAttribute('aria-selected')).toBe('true');
    await user.selectOptions(screen.getByLabelText(/^Language$/i), 'fr');
    await user.click(screen.getAllByRole('button', { name: /^Fermer$/i })[0]);

    // Accept decimal comma '5,0' as 5
    await user.clear(input);
    await user.type(input, '5,0');
    await user.click(screen.getByRole('button', { name: /^Vérifier$/i }));
    await screen.findByText(/^Bravo !$/i);

    await waitFor(() => {
      expect(screen.getByText(/1\/3/)).toBeTruthy();
    });

    // Verify persistence in Dexie across a fresh remount
    cleanup();
    useAppStore.setState({ hydrated: false, progressByLesson: {} });
    window.location.hash = '#/lesson/01a';
    render(<App />);
    await screen.findByText(/1\/3/);
  });

  it('toggles Arabic RTL direction in Settings and renders planned roadmap lessons in French', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/settings';
    render(<App />);

    const langSelect = await screen.findByLabelText(/^Langue$/i);
    await user.selectOptions(langSelect, 'ar');
    await waitFor(() => {
      expect(document.documentElement.dir).toBe('rtl');
      expect(document.documentElement.lang).toBe('ar');
    });

    // Switch back to French
    await user.selectOptions(langSelect, 'fr');
    await waitFor(() => {
      expect(document.documentElement.dir).toBe('ltr');
      expect(document.documentElement.lang).toBe('fr');
    });

    cleanup();
    window.location.hash = '#/lesson/09a';
    render(<App />);
    await screen.findByText(/Coins et triangles reliés/i);
    expect(screen.getByText(/n’est pas encore prête/i)).toBeTruthy();
  });

  it('opens About & Support from the footer and drawer, switches language, and shows Ko-fi fallback on image error', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByRole('heading', { name: /Apprendre la 3D pas à pas/i });
    await user.click(screen.getByRole('link', { name: /^À propos$/i }));

    await screen.findByRole('heading', { name: /À propos de Learn 3D/i });
    expect(screen.getByText(/24 leçons prêtes sur 48/i)).toBeTruthy();
    expect(screen.getByText(/Tu as trouvé ça utile/i)).toBeTruthy();

    const kofiImg = screen.getByRole('img', { name: /Buy Me a Coffee at ko-fi\.com/i });
    expect(kofiImg.getAttribute('src')).toBe('https://storage.ko-fi.com/cdn/kofi6.png?v=6');

    const kofiLink = kofiImg.closest('a');
    expect(kofiLink).toBeTruthy();
    expect(kofiLink?.getAttribute('href')).toBe('https://ko-fi.com/P5P21ZQGK2');
    expect(kofiLink?.getAttribute('target')).toBe('_blank');
    expect(kofiLink?.getAttribute('rel')).toContain('noopener');
    expect(kofiLink?.getAttribute('rel')).toContain('noreferrer');

    // Switch to English and confirm exact user-supplied support text
    await user.selectOptions(screen.getByLabelText(/Changer de langue/i), 'en');
    await screen.findByRole('heading', { name: /About Learn 3D/i });
    expect(screen.getByText(/Found this useful\? A coffee goes a long way/i)).toBeTruthy();

    // Simulate offline / blocked Ko-fi image -> accessible fallback button label renders
    fireEvent.error(kofiImg);
    expect(screen.getByRole('link', { name: /Buy Me a Coffee on Ko-fi/i })).toBeTruthy();

    // Drawer also exposes the About & Support destination
    await user.click(screen.getByRole('button', { name: /^Menu$/i }));
    const drawerAbout = await screen.findByRole('link', { name: /About & Support/i });
    expect(drawerAbout.getAttribute('href')).toBe('#/about');
  });

  it('displays loading feedback on slow navigation and exposes accessible loading fallbacks', async () => {
    render(<App />);
    await screen.findByRole('heading', { name: /Apprendre la 3D pas à pas/i });

    // Idle state keeps no stray loading status region mounted
    expect(screen.queryByRole('status')).toBeNull();

    // Signaling navigation start activates the loading toast after the brief debounce
    act(() => {
      signalNavigationStart('/labs');
    });
    const toast = await screen.findByRole('status');
    expect(toast.textContent).toContain('Chargement de la page');

    cleanup();
    const onClose = vi.fn();
    render(
      <>
        <LabLoadingStage label="Chargement de la scène…" hint="La scène interactive arrive." />
        <DrawerLoadingFallback label="Chargement…" menuLabel="Menu" closeLabel="Fermer" onClose={onClose} />
      </>,
    );
    expect(screen.getByText('Chargement de la scène…')).toBeTruthy();
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: 'Fermer' })[1]);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
