import { lazy, Suspense, useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { useAppStore } from './app/store';
import { applyDocumentTheme } from './app/theme';
import { Shell } from './app/Shell';
import { NavigationProgress } from './app/NavigationProgress';
import { translate } from './content/translations';
import { CurriculumPage } from './features/learn/CurriculumPage';
import { DrawerLoadingFallback, RouteLoadingScreen } from './ui/LoadingIndicator';

const LessonPage = lazy(() =>
  import('./features/learn/LessonPage').then((m) => ({ default: m.LessonPage })),
);
const LabsPage = lazy(() => import('./features/labs/LabsPage').then((m) => ({ default: m.LabsPage })));
const ReviewPage = lazy(() => import('./features/review/ReviewPage').then((m) => ({ default: m.ReviewPage })));
const ProjectsPage = lazy(() =>
  import('./features/projects/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
);
const SettingsPage = lazy(() =>
  import('./features/settings/SettingsView').then((m) => ({ default: m.SettingsPage })),
);
const SettingsDrawer = lazy(() =>
  import('./features/settings/SettingsView').then((m) => ({ default: m.SettingsDrawer })),
);
const AboutPage = lazy(() => import('./features/about/AboutPage').then((m) => ({ default: m.AboutPage })));

function RouteFallback() {
  const locale = useAppStore((s) => s.preferences.locale);
  return <RouteLoadingScreen label={translate(locale, 'loadingPage')} hint={translate(locale, 'loadingHint')} />;
}

function AppRoutes() {
  const [menuOpen, setMenuOpen] = useState(false);
  const locale = useAppStore((s) => s.preferences.locale);

  return (
    <NavigationProgress>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Lessons collapse global navigation to maximize interactive viewport */}
          <Route
            path="/lesson/:lessonId"
            element={
              <Suspense fallback={<RouteFallback />}>
                <LessonPage onOpenMenu={() => setMenuOpen(true)} />
              </Suspense>
            }
          />

          <Route element={<Shell onOpenMenu={() => setMenuOpen(true)} />}>
            <Route path="/" element={<CurriculumPage />} />
            <Route path="/learn" element={<CurriculumPage />} />
            <Route path="/labs" element={<LabsPage />} />
            <Route path="/labs/:labId" element={<LabsPage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:projectId" element={<ProjectsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/about" element={<AboutPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>

      {menuOpen && (
        <Suspense
          fallback={
            <DrawerLoadingFallback
              label={translate(locale, 'loading')}
              menuLabel={translate(locale, 'menu')}
              closeLabel={translate(locale, 'close')}
              onClose={() => setMenuOpen(false)}
            />
          }
        >
          <SettingsDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
        </Suspense>
      )}
    </NavigationProgress>
  );
}

export default function App() {
  const hydrate = useAppStore((s) => s.hydrate);
  const theme = useAppStore((s) => s.preferences.theme);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyDocumentTheme('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
