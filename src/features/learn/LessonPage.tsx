import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  FolderKanban,
  Loader2,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Sigma,
  SlidersHorizontal,
  Undo2,
} from 'lucide-react';
import type { Params } from '../../domain/types';
import { getLessonById } from '../../content/registry';
import { findLocalizedRoadmapLesson, localizeLab, localizeLesson, localizeRoadmap } from '../../content/localize';
import { getProjectForChapter } from '../../content/projects';
import { translate } from '../../content/translations';
import { getMergedLabDefaults, LAB_DEFINITIONS, LabRenderer } from '../../labs/registry';
import { useAppStore } from '../../app/store';
import { signalNavigationStart } from '../../app/NavigationProgress';
import { prefersReducedMotion } from '../../app/theme';
import { NumericStepper } from '../../ui/NumericStepper';
import { FormulaSteps } from '../../ui/FormulaSteps';
import { CodeView } from '../../ui/CodeView';
import { PredictCard } from '../../ui/PredictCard';
import { MatrixDisplay } from '../../ui/MatrixDisplay';
import { useKeyboardOpen } from '../../ui/useKeyboardOpen';
import { PracticePanel, type PracticePanelHandle } from './PracticePanel';
import { ErrorBoundary } from '../../app/ErrorBoundary';
import { degToRad, mat2FromBasis, mat4Identity, mat4LookAt, mat4Orthographic, mat4Perspective, mat4ToRows } from '../../domain/math';

type InspectorTab = 'explore' | 'math' | 'practice' | 'code';
type StageSize = 'compact' | 'default' | 'expanded';

export function LessonPage({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { lessonId = '01a' } = useParams();
  const navigate = useNavigate();

  const {
    hydrated,
    preferences,
    progressByLesson,
    notesByLesson,
    setLastLessonId,
    markPredictionDone,
    saveLessonParams,
    recordAttempt,
    saveNote,
    saveProjectSnapshot,
    projectSnapshots,
    updatePreferences,
  } = useAppStore();

  const locale = preferences.locale;
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);
  const reduced = prefersReducedMotion(preferences.reducedMotion);
  const keyboardOpen = useKeyboardOpen();

  const rawLesson = getLessonById(lessonId);
  const lesson = useMemo(() => (rawLesson ? localizeLesson(rawLesson, locale) : null), [rawLesson, locale]);
  const roadmapInfo = findLocalizedRoadmapLesson(lessonId, locale);
  const roadmap = useMemo(() => localizeRoadmap(locale), [locale]);

  const [tab, setTab] = useState<InspectorTab>('explore');
  const [stageSize, setStageSize] = useState<StageSize>('default');
  const [fullscreen, setFullscreen] = useState(false);
  const [railOpen, setRailOpen] = useState(true);
  const [splitPct, setSplitPct] = useState(52); // tablet resizable split
  const [isTabletSplit, setIsTabletSplit] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(min-width: 768px) and (max-width: 1023px) and (min-height: 500px)').matches
      : false,
  );
  const [highlightKey, setHighlightKey] = useState<string | null>(null);
  const [activeExIdx, setActiveExIdx] = useState(0);
  const [practiceState, setPracticeState] = useState({ lastCorrect: false, canAdvance: false });
  const [projectSavedNotice, setProjectSavedNotice] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const practiceRef = useRef<PracticePanelHandle | null>(null);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const progress = rawLesson ? progressByLesson[rawLesson.id] : undefined;

  // Authoritative scene parameters + undo stack (frame state lives outside React)
  const initialParams = useMemo<Params>(() => {
    if (!rawLesson) return {};
    return getMergedLabDefaults(rawLesson.labId, {
      ...rawLesson.defaults,
      ...(progress?.lastParams ?? {}),
    });
    // Only recompute on lesson change (not every progress save or locale switch)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawLesson?.id]);

  const [params, setParams] = useState<Params>(initialParams);
  const [undoStack, setUndoStack] = useState<Params[]>([]);
  const paramsRef = useRef<Params>(params);
  paramsRef.current = params;

  const dragStartRef = useRef<Params | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 768px) and (max-width: 1023px) and (min-height: 500px)');
    const update = () => setIsTabletSplit(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Reset state when switching lessons (not when switching language)
  useEffect(() => {
    if (!rawLesson) return;
    const saved = useAppStore.getState().progressByLesson[rawLesson.id]?.lastParams;
    const merged = getMergedLabDefaults(rawLesson.labId, { ...rawLesson.defaults, ...(saved ?? {}) });
    setParams(merged);
    setUndoStack([]);
    dragStartRef.current = null;
    setHighlightKey(null);
    setTab('explore');
    setActiveExIdx(0);
    setFullscreen(false);
    setProjectSavedNotice(false);
    setPracticeState({ lastCorrect: false, canAdvance: false });
    void setLastLessonId(rawLesson.id);
  }, [rawLesson, setLastLessonId]);

  // Apply saved lastParams if page reloaded directly onto /lesson/:id before Dexie finished hydrating
  const hydratedLessonRef = useRef<string | null>(null);
  useEffect(() => {
    if (!rawLesson || !hydrated || hydratedLessonRef.current === rawLesson.id) return;
    hydratedLessonRef.current = rawLesson.id;
    const saved = useAppStore.getState().progressByLesson[rawLesson.id]?.lastParams;
    if (saved && dragStartRef.current === null && undoStack.length === 0) {
      const merged = getMergedLabDefaults(rawLesson.labId, { ...rawLesson.defaults, ...saved });
      paramsRef.current = merged;
      setParams(merged);
    }
  }, [rawLesson, hydrated, undoStack.length]);
  useEffect(() => {
    if (!rawLesson) return;
    const onHide = () => {
      void saveLessonParams(rawLesson, paramsRef.current);
    };
    window.addEventListener('pagehide', onHide);
    return () => window.removeEventListener('pagehide', onHide);
  }, [rawLesson, saveLessonParams]);

  const handleParamsChange = useCallback(
    (patch: Params, commit = false) => {
      if (!rawLesson) return;
      const prev = paramsRef.current;
      const next = { ...prev, ...patch };
      const changed = Object.keys(patch).some((k) => prev[k] !== next[k]);

      if (!commit) {
        if (changed && dragStartRef.current === null) {
          dragStartRef.current = prev;
        }
        if (changed) {
          paramsRef.current = next;
          setParams(next);
        }
        return;
      }

      const baseline = dragStartRef.current ?? prev;
      dragStartRef.current = null;
      const anyDiffFromBaseline = Object.keys(next).some((k) => baseline[k] !== next[k]);
      if (anyDiffFromBaseline) {
        setUndoStack((stack) => [...stack.slice(-24), baseline]);
        paramsRef.current = next;
        setParams(next);
        void saveLessonParams(rawLesson, next);
      }
    },
    [rawLesson, saveLessonParams],
  );

  const handleReset = useCallback(() => {
    if (!rawLesson) return;
    const base = getMergedLabDefaults(rawLesson.labId, rawLesson.defaults);
    setUndoStack((s) => [...s.slice(-24), paramsRef.current]);
    setParams(base);
    void saveLessonParams(rawLesson, base);
  }, [rawLesson, saveLessonParams]);

  const handleUndo = useCallback(() => {
    if (!rawLesson) return;
    setUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const previous = stack[stack.length - 1];
      setParams(previous);
      void saveLessonParams(rawLesson, previous);
      return stack.slice(0, -1);
    });
  }, [rawLesson, saveLessonParams]);

  const handlePracticeState = useCallback((st: { lastCorrect: boolean; canAdvance: boolean }) => {
    setPracticeState(st);
  }, []);

  // Optional live matrix for chapters 06 and 08 (declared before early return to keep hook order stable)
  const matrixInfo = useMemo(() => {
    if (!rawLesson) return null;
    if (rawLesson.chapterId === 6) {
      const m = mat2FromBasis(
        [Number(params.ix ?? 1), Number(params.iy ?? 0)],
        [Number(params.jx ?? 0), Number(params.jy ?? 1)],
      );
      return {
        title: translate(locale, 'matrixTitle2d'),
        rows: [
          [m[0], m[1]],
          [m[2], m[3]],
        ],
        rowLabels: [translate(locale, 'matrixRowX'), translate(locale, 'matrixRowY')],
        colLabels: ['î', 'ĵ'],
        showColMajor: true,
      };
    }
    if (rawLesson.chapterId === 8) {
      const isPersp = String(params.projection ?? 'perspective') !== 'ortho';
      const pRes = isPersp
        ? mat4Perspective(degToRad(Number(params.fov ?? 90)), 1, Number(params.near ?? 0.1), Number(params.far ?? 100))
        : mat4Orthographic(-3, 3, -3, 3, Number(params.near ?? 0.1), Number(params.far ?? 100));
      const vRes = mat4LookAt(
        [Number(params.camX ?? 0), 0, Number(params.camZ ?? 0)],
        [Number(params.camX ?? 0), 0, Number(params.camZ ?? 0) - 1],
        [0, 1, 0],
      );
      const mat = rawLesson.id === '08a' ? (vRes.ok ? vRes.value : mat4Identity()) : (pRes.ok ? pRes.value : mat4Identity());
      return {
        title: rawLesson.id === '08a' ? translate(locale, 'matrixTitleView') : translate(locale, 'matrixTitleProj'),
        rows: mat4ToRows(mat),
        rowLabels: ['x', 'y', 'z', 'w'],
        colLabels: ['c0', 'c1', 'c2', 'c3'],
        showColMajor: true,
      };
    }
    return null;
  }, [rawLesson, params, locale]);

  // Planned (not yet playable) roadmap lesson view
  if (!lesson || !rawLesson) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        <div className="space-y-2">
          <p className="text-sm text-[var(--l3d-ink-muted)] m-0">
            {roadmapInfo
              ? `${t('chapterWord')} ${roadmapInfo.chapter.code} · ${roadmapInfo.lesson.id} · ${t('statusPlanned')}`
              : t('statusPlanned')}
          </p>
          <h1 className="text-2xl font-bold text-[var(--l3d-ink)] m-0">
            {roadmapInfo ? roadmapInfo.lesson.title : t('plannedLessonTitle')}
          </h1>
          <p className="text-base text-[var(--l3d-ink-secondary)] m-0">{t('plannedLessonBody')}</p>
        </div>

        {roadmapInfo && (
          <div className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 space-y-2 text-sm">
            <div>
              <strong className="text-[var(--l3d-ink)]">{t('plannedLabLabel')}</strong>{' '}
              <span className="text-[var(--l3d-ink-secondary)]">{roadmapInfo.chapter.labTitle}</span>
            </div>
            <div>
              <strong className="text-[var(--l3d-ink)]">{t('chapterProjectLabel')}</strong>{' '}
              <span className="text-[var(--l3d-ink-secondary)]">{roadmapInfo.chapter.projectCriterion}</span>
            </div>
            <div className="text-[var(--l3d-ink-muted)]">
              {t('targetMilestoneLabel')} {roadmapInfo.chapter.milestone}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Link
            to="/"
            className="min-h-[48px] px-4 rounded-lg bg-[var(--l3d-primary)] text-[var(--l3d-primary-ink)] font-semibold text-sm inline-flex items-center gap-2 no-underline"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t('backToCurriculum')}</span>
          </Link>
          <Link
            to="/lesson/01a"
            className="min-h-[48px] px-4 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-[var(--l3d-ink)] font-semibold text-sm inline-flex items-center no-underline"
          >
            {t('openLesson01a')}
          </Link>
        </div>
      </div>
    );
  }

  const labDef = LAB_DEFINITIONS[lesson.labId];
  const localizedLab = localizeLab(labDef, params, locale, lesson.id);
  const controls = localizedLab.controls;
  const formulas = localizedLab.formulas;
  const code = localizedLab.code;
  const snippets = localizedLab.snippets;
  const sceneSummary = localizedLab.summary;
  const chapterProject = getProjectForChapter(lesson.chapterId);

  const completedCount = progress?.completedExerciseIds.length ?? 0;
  const totalExercises = lesson.exercises.length;
  const pct = totalExercises > 0 ? Math.round((completedCount / totalExercises) * 100) : 0;

  const statusText = progress?.mastered
    ? t('statusMastered')
    : progress?.practiced
      ? t('statusPracticed')
      : completedCount > 0 || progress?.predictionDone
        ? t('statusInProgress')
        : t('statusNotStarted');

  const stageHeightClass = keyboardOpen
    ? 'l3d-stage-portrait-keyboard'
    : stageSize === 'compact'
      ? 'l3d-stage-portrait-compact'
      : stageSize === 'expanded'
        ? 'l3d-stage-portrait-expanded'
        : labDef.usesWebGL
          ? 'l3d-stage-portrait-default-3d'
          : 'l3d-stage-portrait-default';

  const cycleStageSize = () => {
    setStageSize((s) => (s === 'default' ? 'compact' : s === 'compact' ? 'expanded' : 'default'));
  };

  const handleCarryToProject = async () => {
    if (!chapterProject || savingProject) return;
    setSavingProject(true);
    try {
      const existing = projectSnapshots[chapterProject.id];
      const nextParams: Params = {
        ...chapterProject.defaults,
        ...(existing?.params ?? {}),
      };
      if (chapterProject.id === 'project-01') {
        if (params.x !== undefined) nextParams.m1x = params.x;
        if (params.y !== undefined) nextParams.m1y = params.y;
        if (params.z !== undefined) nextParams.m1z = params.z;
      } else {
        Object.assign(nextParams, params);
      }
      const checks = chapterProject.evaluate(nextParams);
      const selfChecks = existing?.selfChecks ?? {};
      const completed =
        checks.every((c) => c.passed) && chapterProject.selfReviewPrompts.every((p) => selfChecks[p.id]);
      await saveProjectSnapshot({
        projectId: chapterProject.id,
        chapterId: chapterProject.chapterId,
        params: nextParams,
        selfChecks,
        completed,
      });
      setProjectSavedNotice(true);
      window.setTimeout(() => setProjectSavedNotice(false), 2600);
    } finally {
      setSavingProject(false);
    }
  };

  const handleFooterPrimary = () => {
    if (tab === 'explore') {
      setTab('math');
      return;
    }
    if (tab === 'math') {
      setTab('practice');
      return;
    }
    if (tab === 'practice') {
      if (practiceState.canAdvance) {
        if (activeExIdx < lesson.exercises.length - 1) {
          setActiveExIdx((i) => i + 1);
          return;
        }
        if (lesson.nextLessonId) {
          const next = `/lesson/${lesson.nextLessonId}`;
          signalNavigationStart(next);
          navigate(next);
          return;
        }
      }
      practiceRef.current?.submit();
      return;
    }
    // Code tab
    if (lesson.nextLessonId) {
      const next = `/lesson/${lesson.nextLessonId}`;
      signalNavigationStart(next);
      navigate(next);
    } else {
      signalNavigationStart('/');
      navigate('/');
    }
  };

  const footerPrimaryLabel =
    tab === 'explore'
      ? `${t('next')}: ${t('tabMath')}`
      : tab === 'math'
        ? `${t('next')}: ${t('tabPractice')}`
        : tab === 'practice'
          ? practiceState.canAdvance
            ? activeExIdx < lesson.exercises.length - 1
              ? t('next')
              : t('nextLesson')
            : t('check')
          : t('nextLesson');

  // Tablet drag divider
  const startSplitDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const container = splitContainerRef.current;
    if (!container) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;
      const isRtl = document.documentElement.dir === 'rtl';
      const rel = isRtl ? (rect.right - ev.clientX) / rect.width : (ev.clientX - rect.left) / rect.width;
      setSplitPct(Math.round(Math.min(68, Math.max(36, rel * 100))));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  return (
    <div className="l3d-lesson-shell flex flex-col min-h-dvh-safe md:h-dvh-safe md:overflow-hidden bg-[var(--l3d-bg)] text-[var(--l3d-ink)]">
      <a href="#main-content" className="skip-link">
        {t('skipToContent')}
      </a>
      {/* Compact lesson header (global navigation collapsed during lessons) */}
      <header className="min-h-[52px] shrink-0 border-b border-[var(--l3d-border)] bg-[var(--l3d-surface)] px-2 sm:px-3 pt-safe flex items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-1 min-w-0">
          <Link
            to="/"
            aria-label={t('backToCurriculum')}
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] shrink-0"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setRailOpen((o) => !o)}
            aria-label={railOpen ? t('hideRail') : t('showRail')}
            className="hidden lg:flex min-w-[48px] min-h-[48px] items-center justify-center rounded-lg text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] shrink-0"
          >
            {railOpen ? <PanelLeftClose className="w-5 h-5" aria-hidden="true" /> : <PanelLeftOpen className="w-5 h-5" aria-hidden="true" />}
          </button>

          <div className="min-w-0 px-1">
            <h1 className="text-sm sm:text-base font-bold text-[var(--l3d-ink)] m-0 truncate leading-tight">
              {lesson.id} · {lesson.title}
            </h1>
            <div className="flex items-center gap-2 text-[11px] text-[var(--l3d-ink-muted)] leading-tight tabular">
              <span className="truncate">
                {completedCount}/{totalExercises} · {statusText}
              </span>
            </div>
          </div>
        </div>

        {/* Thin inline progress meter + menu button */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="hidden sm:block w-24 h-2 rounded-full bg-[var(--l3d-surface-subtle)] overflow-hidden"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Lesson progress ${pct}%`}
          >
            <div
              className="h-full bg-[var(--l3d-primary)] transition-[width] duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t('menu')}
            className="min-h-[48px] min-w-[48px] px-2.5 rounded-lg text-sm font-semibold text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] whitespace-nowrap shrink-0"
          >
            {t('menu')}
          </button>
        </div>
      </header>

      {/* Main workspace: Desktop 3-column, Tablet split, Mobile portrait stacked / short landscape side-by-side */}
      <div className="l3d-lesson-workspace flex-1 min-h-0 flex md:overflow-hidden">
        {/* Desktop collapsible curriculum rail */}
        {railOpen && (
          <aside
            aria-label={t('curriculum')}
            className="hidden lg:flex lg:flex-col w-64 shrink-0 border-e border-[var(--l3d-border)] bg-[var(--l3d-surface)] overflow-y-auto p-3 space-y-4"
          >
            <div className="flex items-center justify-between">
              <Link to="/" className="text-sm font-bold text-[var(--l3d-ink)] no-underline hover:underline">
                {t('curriculum')}
              </Link>
              <Link to="/labs" className="text-xs font-medium text-[var(--l3d-primary-text)] no-underline hover:underline">
                {t('navLabs')}
              </Link>
            </div>
            <nav className="space-y-3" aria-label="Chapters">
              {roadmap.map((ch) => (
                <div key={ch.id} className="space-y-1">
                  <div className="text-xs font-semibold text-[var(--l3d-ink-muted)] px-2">
                    {ch.code}. {ch.title}
                  </div>
                  <ul className="list-none p-0 m-0 space-y-0.5">
                    {ch.lessons.map((rl) => {
                      const active = rl.id === lesson.id;
                      const lp = progressByLesson[rl.id];
                      const planned = rl.status === 'planned';
                      return (
                        <li key={rl.id}>
                          <Link
                            to={`/lesson/${rl.id}`}
                            aria-current={active ? 'page' : undefined}
                            className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm no-underline transition-colors ${
                              active
                                ? 'bg-[var(--l3d-primary-soft)] text-[var(--l3d-ink)] font-semibold'
                                : planned
                                  ? 'text-[var(--l3d-ink-muted)] hover:bg-[var(--l3d-bg)]'
                                  : 'text-[var(--l3d-ink-secondary)] hover:bg-[var(--l3d-bg)]'
                            }`}
                          >
                            <span className="truncate">
                              {rl.id} {rl.title}
                            </span>
                            {lp?.mastered ? (
                              <CheckCircle2 className="w-4 h-4 text-[var(--l3d-primary-text)] shrink-0" aria-label={t('statusMastered')} />
                            ) : lp?.practiced ? (
                              <CheckCircle2 className="w-4 h-4 text-[var(--l3d-success)] shrink-0" aria-label={t('statusPracticed')} />
                            ) : planned ? (
                              <span className="text-[11px] shrink-0">—</span>
                            ) : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>
        )}

        {/* Scene + Inspector split container */}
        <main
          id="main-content"
          ref={splitContainerRef}
          className="l3d-lesson-layout flex-1 min-w-0 min-h-0 flex flex-col md:flex-row md:overflow-hidden"
        >
          {/* Interactive Scene Stage */}
          <section
            aria-label={localizedLab.title}
            style={!fullscreen && isTabletSplit ? { width: `${splitPct}%`, flex: '0 0 auto' } : undefined}
            className={`l3d-lesson-stage-wrap ${stageHeightClass} md:h-full md:max-h-none md:min-h-0 md:flex-1 flex flex-col border-b md:border-b-0 md:border-e border-[var(--l3d-border)] bg-[var(--l3d-surface-stage)] shrink-0 ${
              fullscreen ? 'fixed inset-0 z-50 h-dvh-safe! max-h-none! w-screen! border-0!' : ''
            }`}
          >
            {/* Stage utility bar */}
            <div className="flex items-center justify-between gap-1 px-1.5 py-0.5 border-b border-[var(--l3d-border)] bg-[var(--l3d-surface)] shrink-0">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label={t('reset')}
                  className="min-h-[48px] min-w-[48px] px-2 sm:px-2.5 rounded-md text-xs font-semibold text-[var(--l3d-ink-secondary)] hover:bg-[var(--l3d-bg)] inline-flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{t('reset')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={undoStack.length === 0}
                  aria-label={t('undo')}
                  className="min-h-[48px] min-w-[48px] px-2.5 rounded-md text-xs font-semibold text-[var(--l3d-ink-secondary)] hover:bg-[var(--l3d-bg)] disabled:opacity-40 inline-flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <Undo2 className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">{t('undo')}</span>
                </button>
              </div>

              <div className="flex items-center gap-0.5">
                {!fullscreen && (
                  <button
                    type="button"
                    onClick={cycleStageSize}
                    className="md:hidden min-h-[48px] min-w-[48px] px-2.5 rounded-md text-xs font-semibold text-[var(--l3d-ink-secondary)] hover:bg-[var(--l3d-bg)] inline-flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    {stageSize === 'expanded' ? (
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {stageSize === 'compact'
                        ? t('sceneCompact')
                        : stageSize === 'expanded'
                          ? t('sceneExpanded')
                          : t('sceneDefault')}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setFullscreen((f) => !f)}
                  aria-label={fullscreen ? t('exitFullscreen') : t('fullscreen')}
                  className="min-h-[48px] min-w-[48px] px-2.5 rounded-md text-xs font-semibold text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] inline-flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  {fullscreen ? (
                    <>
                      <Minimize2 className="w-4 h-4" aria-hidden="true" />
                      <span>{t('exitFullscreen')}</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-4 h-4" aria-hidden="true" />
                      <span className="hidden sm:inline">{t('fullscreen')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Active interactive lab */}
            <div className="flex-1 min-h-0 relative">
              <ErrorBoundary fallbackTitle={t('scenePaused')}>
                <LabRenderer
                  labId={lesson.labId}
                  params={params}
                  onChange={handleParamsChange}
                  highlightKey={highlightKey}
                  locale={locale}
                  renderMode={preferences.renderMode}
                  reducedMotion={reduced}
                  lessonId={lesson.id}
                  onToggleRenderMode={() =>
                    void updatePreferences({
                      renderMode: preferences.renderMode === 'wireframe' ? 'auto' : 'wireframe',
                    })
                  }
                />
              </ErrorBoundary>
            </div>

            {/* Accessible textual scene summary toggle (never announces per frame) */}
            <div className="border-t border-[var(--l3d-border)] bg-[var(--l3d-surface)] px-3 py-1 shrink-0">
              <button
                type="button"
                aria-expanded={summaryOpen}
                onClick={() => setSummaryOpen((o) => !o)}
                className="text-xs font-medium text-[var(--l3d-ink-muted)] hover:text-[var(--l3d-ink)] py-1 flex items-center gap-1"
              >
                <span>{t('sceneSummary')}</span>
                {summaryOpen ? <ChevronUp className="w-3 h-3" aria-hidden="true" /> : <ChevronDown className="w-3 h-3" aria-hidden="true" />}
              </button>
              {summaryOpen && (
                <p className="text-xs text-[var(--l3d-ink-secondary)] m-0 pb-1.5 max-h-24 overflow-y-auto">{sceneSummary}</p>
              )}
            </div>
          </section>

          {/* Resizable split divider on tablet (600-1023px) */}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize scene and lesson panel"
            aria-valuemin={36}
            aria-valuemax={68}
            aria-valuenow={splitPct}
            tabIndex={0}
            onPointerDown={startSplitDrag}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') setSplitPct((p) => Math.max(36, p - 4));
              if (e.key === 'ArrowRight') setSplitPct((p) => Math.min(68, p + 4));
            }}
            className="hidden md:flex lg:hidden w-2 cursor-col-resize bg-[var(--l3d-surface-subtle)] hover:bg-[var(--l3d-primary-soft)] items-center justify-center shrink-0"
          >
            <span className="w-0.5 h-10 bg-[var(--l3d-border-strong)] rounded-full" />
          </div>

          {/* Right / Bottom Scrollable Inspector Panel */}
          <div className="l3d-lesson-inspector flex-1 min-w-0 min-h-0 flex flex-col md:h-full md:overflow-hidden lg:w-[440px] xl:w-[480px] lg:flex-none bg-[var(--l3d-bg)]">
            {/* 4 Lesson tabs: Explore, Math, Practice, Code (48px tall) */}
            <div
              role="tablist"
              aria-label="Lesson sections"
              className="grid grid-cols-4 border-b border-[var(--l3d-border)] bg-[var(--l3d-surface)] shrink-0"
            >
              {(
                [
                  { id: 'explore', label: t('tabExplore'), icon: SlidersHorizontal },
                  { id: 'math', label: t('tabMath'), icon: Sigma },
                  { id: 'practice', label: t('tabPractice'), icon: Compass },
                  { id: 'code', label: t('tabCode'), icon: Code2 },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(id)}
                    className={`min-h-[48px] px-1 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
                      active
                        ? 'border-[var(--l3d-primary)] text-[var(--l3d-primary-text)] bg-[var(--l3d-primary-soft)]/50'
                        : 'border-transparent text-[var(--l3d-ink-secondary)] hover:bg-[var(--l3d-bg)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Scrollable tab body */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain px-4 py-3.5 sm:py-4 space-y-4 sm:space-y-5">
              {locale === 'ar' && (
                <p className="text-xs text-[var(--l3d-ink-muted)] m-0 border-b border-[var(--l3d-border)] pb-2">
                  {t('lessonContentLocaleNote')}
                </p>
              )}

              {/* Stage 1: Predict before touching controls */}
              {tab === 'explore' && (
                <PredictCard
                  key={rawLesson.id}
                  prediction={lesson.prediction}
                  done={Boolean(progress?.predictionDone)}
                  onComplete={() => void markPredictionDone(rawLesson)}
                  locale={locale}
                />
              )}

              {/* Stage 2: Explore */}
              {tab === 'explore' && (
                <>
                  <div className="space-y-1">
                    <h2 className="text-sm font-semibold text-[var(--l3d-ink-muted)] m-0">
                      {t('exploreGoal')}
                    </h2>
                    <p className="text-base text-[var(--l3d-ink)] m-0 leading-relaxed">{lesson.objective}</p>
                  </div>

                  {/* Interactive scene controls */}
                  <div className="space-y-4">
                    {controls.map((ctrl) => {
                      if (ctrl.kind === 'number') {
                        return (
                          <NumericStepper
                            key={ctrl.key}
                            label={ctrl.label}
                            value={Number(params[ctrl.key] ?? 0)}
                            min={ctrl.min}
                            max={ctrl.max}
                            step={ctrl.step}
                            unit={ctrl.unit}
                            axis={ctrl.axis}
                            description={ctrl.description}
                            locale={locale}
                            onChange={(n) => handleParamsChange({ [ctrl.key]: n }, false)}
                            onCommit={(n) => handleParamsChange({ [ctrl.key]: n }, true)}
                          />
                        );
                      }
                      if (ctrl.kind === 'toggle') {
                        const checked = params[ctrl.key] === true;
                        return (
                          <label
                            key={ctrl.key}
                            className="flex items-center justify-between gap-3 min-h-[48px] px-3.5 py-2 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] cursor-pointer"
                          >
                            <span className="text-sm font-semibold text-[var(--l3d-ink)]">{ctrl.label}</span>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => handleParamsChange({ [ctrl.key]: e.target.checked }, true)}
                              className="w-5 h-5 accent-[var(--l3d-primary)]"
                            />
                          </label>
                        );
                      }
                      return (
                        <div key={ctrl.key} className="space-y-1">
                          <label
                            htmlFor={`ctrl-${ctrl.key}`}
                            className="block text-sm font-semibold text-[var(--l3d-ink)]"
                          >
                            {ctrl.label}
                          </label>
                          <select
                            id={`ctrl-${ctrl.key}`}
                            value={String(params[ctrl.key] ?? ctrl.options?.[0]?.value ?? '')}
                            onChange={(e) => handleParamsChange({ [ctrl.key]: e.target.value }, true)}
                            className="w-full min-h-[48px] px-3 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm text-[var(--l3d-ink)]"
                          >
                            {ctrl.options?.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>

                  {/* Example presets */}
                  {lesson.presets.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-[var(--l3d-border)]">
                      <h3 className="text-sm font-semibold text-[var(--l3d-ink)] m-0">{t('presets')}</h3>
                      <div className="flex flex-wrap gap-2">
                        {lesson.presets.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleParamsChange(preset.params, true)}
                            className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm font-medium text-[var(--l3d-ink)] hover:border-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-soft)] whitespace-nowrap transition-colors"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Stage 3: Explain (Math) */}
              {tab === 'math' && (
                <>
                  {lesson.notation.length > 0 && (
                    <section className="space-y-2">
                      <h2 className="text-sm font-semibold text-[var(--l3d-ink)] m-0">{t('notation')}</h2>
                      <dl className="m-0 divide-y divide-[var(--l3d-border)] rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)]">
                        {lesson.notation.map((item, i) => (
                          <div key={i} className="flex items-baseline gap-3 px-3.5 py-2.5 text-sm">
                            <dt className="font-mono font-bold text-[var(--l3d-primary-text)] shrink-0 ltr-math" dir="ltr">
                              {item.symbol}
                            </dt>
                            <dd className="m-0 text-[var(--l3d-ink-secondary)]">
                              {item.meaning}
                              {item.unit && (
                                <span className="text-[var(--l3d-ink-muted)]"> ({item.unit})</span>
                              )}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  )}

                  <section className="space-y-2">
                    <h2 className="text-sm font-semibold text-[var(--l3d-ink)] m-0">{t('plainExplanation')}</h2>
                    {lesson.explanation.map((para, i) => (
                      <p key={i} className="text-base text-[var(--l3d-ink-secondary)] m-0 leading-relaxed">
                        {para}
                      </p>
                    ))}
                  </section>

                  <section className="space-y-2">
                    <h2 className="text-sm font-semibold text-[var(--l3d-ink)] m-0">{t('liveCalculation')}</h2>
                    <FormulaSteps
                      steps={formulas}
                      activeHighlight={highlightKey}
                      onHighlightChange={setHighlightKey}
                      locale={locale}
                    />
                  </section>

                  {matrixInfo && (
                    <MatrixDisplay
                      title={matrixInfo.title}
                      rows={matrixInfo.rows}
                      rowLabels={matrixInfo.rowLabels}
                      colLabels={matrixInfo.colLabels}
                      showColumnMajorNote={matrixInfo.showColMajor}
                      locale={locale}
                    />
                  )}

                  {lesson.deeperNote && (
                    <details className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-3.5">
                      <summary className="cursor-pointer text-sm font-semibold text-[var(--l3d-ink)]">
                        {t('deeperNote')}
                      </summary>
                      <p className="text-sm text-[var(--l3d-ink-secondary)] m-0 mt-2 leading-relaxed">
                        {lesson.deeperNote}
                      </p>
                    </details>
                  )}
                </>
              )}

              {/* Stage 4: Practice */}
              {tab === 'practice' && (
                <>
                  <PracticePanel
                    ref={practiceRef}
                    lesson={lesson}
                    progress={progress}
                    activeIndex={activeExIdx}
                    onSelectIndex={setActiveExIdx}
                    sceneParams={params}
                    onLoadScene={(setup) => handleParamsChange(setup, true)}
                    onStateChange={handlePracticeState}
                    locale={locale}
                    onAttemptRecorded={(args) => {
                      if (args.highlightKey) setHighlightKey(args.highlightKey);
                      void recordAttempt({
                        lesson: rawLesson,
                        exercise: rawLesson.exercises.find((e) => e.id === args.exercise.id) ?? args.exercise,
                        variantId: args.variantId,
                        seed: args.seed,
                        answer: args.answer,
                        correct: args.correct,
                        hintsUsed: args.hintsUsed,
                        misconceptionId: args.misconceptionId,
                      });
                    }}
                  />

                  {/* Stage 5 & 6: Build & Review summary when all 3 tasks done or at bottom */}
                  <section className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[var(--l3d-ink)]">
                      <FolderKanban className="w-4 h-4 text-[var(--l3d-primary-text)]" aria-hidden="true" />
                      <span>{t('buildHeading')}</span>
                    </div>
                    <p className="text-sm text-[var(--l3d-ink-secondary)] m-0">{lesson.projectStep}</p>
                    {chapterProject && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          disabled={savingProject}
                          aria-busy={savingProject || undefined}
                          onClick={() => void handleCarryToProject()}
                          className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm font-semibold text-[var(--l3d-ink)] hover:border-[var(--l3d-primary)] inline-flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {savingProject && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
                          <span>{savingProject ? t('saving') : t('saveToProject')}</span>
                        </button>
                        <Link
                          to={`/projects/${chapterProject.id}`}
                          className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm font-semibold text-[var(--l3d-primary-text)] inline-flex items-center no-underline hover:bg-[var(--l3d-primary-soft)]"
                        >
                          {t('openProject')}
                        </Link>
                      </div>
                    )}
                    {projectSavedNotice && (
                      <p className="text-xs font-semibold text-[var(--l3d-success)] m-0">{t('savedToProject')}</p>
                    )}
                  </section>

                  {progress?.practiced && (
                    <section className="rounded-xl border border-[var(--l3d-success-border)] bg-[var(--l3d-success-soft)] p-4 space-y-2 text-sm">
                      <div className="font-semibold text-[var(--l3d-success)]">
                        {progress.mastered ? t('lessonMasteredTitle') : t('lessonPracticedTitle')}
                      </div>
                      <p className="m-0 text-[var(--l3d-ink-secondary)]">
                        {progress.mastered ? t('lessonMasteredBody') : t('lessonPracticedBody')}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Link to="/review" className="text-sm font-semibold text-[var(--l3d-primary-text)] underline">
                          {t('openReviewQueue')}
                        </Link>
                      </div>
                    </section>
                  )}

                  {/* Personal lesson note */}
                  <div className="space-y-1.5">
                    <label htmlFor="lesson-note" className="block text-sm font-semibold text-[var(--l3d-ink)]">
                      {t('notesLabel')}
                    </label>
                    <textarea
                      id="lesson-note"
                      rows={2}
                      placeholder={t('notesPlaceholder')}
                      value={notesByLesson[lesson.id]?.text ?? ''}
                      onChange={(e) => void saveNote(lesson.id, e.target.value)}
                      className="w-full rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] px-3 py-2 text-sm text-[var(--l3d-ink)]"
                    />
                  </div>
                </>
              )}

              {/* Stage 5: Code */}
              {tab === 'code' && (
                <CodeView
                  code={code}
                  title={`${lesson.id} · ${t('codeLessonSuffix')}`}
                  controls={controls}
                  params={params}
                  onChangeParams={handleParamsChange}
                  snippets={snippets}
                  fontSize={preferences.codeFontSize}
                  wrap={preferences.codeWrap}
                  onFontSizeChange={(s) => void updatePreferences({ codeFontSize: s })}
                  onWrapChange={(w) => void updatePreferences({ codeWrap: w })}
                  locale={locale}
                />
              )}
            </div>

            {/* Safe-area-aware action footer (Check / Next) */}
            <footer className="shrink-0 border-t border-[var(--l3d-border)] bg-[var(--l3d-surface)] px-3 py-2 pb-safe flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={!lesson.prevLessonId}
                onClick={() => {
                  if (!lesson.prevLessonId) return;
                  const prev = `/lesson/${lesson.prevLessonId}`;
                  signalNavigationStart(prev);
                  navigate(prev);
                }}
                className="min-h-[48px] px-3 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm font-semibold text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                {t('previous')}
              </button>

              <button
                type="button"
                onClick={handleFooterPrimary}
                className="min-h-[48px] flex-1 max-w-xs px-4 rounded-lg bg-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-hover)] text-[var(--l3d-primary-ink)] text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <span>{footerPrimaryLabel}</span>
                {!(tab === 'practice' && !practiceState.canAdvance) && (
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
              </button>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
