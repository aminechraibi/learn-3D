import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, CheckCircle2, Circle, Loader2, Lock, RotateCcw, Save } from 'lucide-react';
import type { Params, ProjectDefinition } from '../../domain/types';
import { getProjectById, PLAYABLE_PROJECTS } from '../../content/projects';
import { localizeLab, localizeProject, localizeRoadmap } from '../../content/localize';
import { translate } from '../../content/translations';
import { getMergedLabDefaults, LAB_DEFINITIONS, LabRenderer } from '../../labs/registry';
import { useAppStore } from '../../app/store';
import { prefersReducedMotion } from '../../app/theme';
import { NumericStepper } from '../../ui/NumericStepper';
import { ErrorBoundary } from '../../app/ErrorBoundary';

function ProjectBuilder({ rawProject }: { rawProject: ProjectDefinition }) {
  const { hydrated, preferences, projectSnapshots, saveProjectSnapshot, updatePreferences } = useAppStore();
  const locale = preferences.locale;
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);
  const reduced = prefersReducedMotion(preferences.reducedMotion);
  const project = useMemo(() => localizeProject(rawProject, locale), [rawProject, locale]);

  const existing = projectSnapshots[rawProject.id];
  const [params, setParams] = useState<Params>(() =>
    getMergedLabDefaults(rawProject.labId, {
      ...rawProject.defaults,
      ...(existing?.params ?? {}),
    }),
  );
  const [selfChecks, setSelfChecks] = useState<Record<string, boolean>>(() => ({
    ...(existing?.selfChecks ?? {}),
  }));
  const [savedNotice, setSavedNotice] = useState(false);
  const [saving, setSaving] = useState(false);
  const dirtyRef = useRef(false);
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (!hydrated || hydratedRef.current || dirtyRef.current) return;
    hydratedRef.current = true;
    const snap = useAppStore.getState().projectSnapshots[rawProject.id];
    if (snap) {
      setParams(getMergedLabDefaults(rawProject.labId, { ...rawProject.defaults, ...snap.params }));
      setSelfChecks({ ...snap.selfChecks });
    }
  }, [hydrated, rawProject]);

  const labDef = LAB_DEFINITIONS[rawProject.labId];
  const controls = localizeLab(labDef, params, locale).controls;
  const autoChecks = project.evaluate(params);
  const allAutoPassed = autoChecks.every((c) => c.passed);
  const allSelfChecked = rawProject.selfReviewPrompts.every((p) => selfChecks[p.id]);
  const completed = allAutoPassed && allSelfChecked;

  const persist = async (nextParams: Params, nextSelf: Record<string, boolean>) => {
    const checks = rawProject.evaluate(nextParams);
    const done = checks.every((c) => c.passed) && rawProject.selfReviewPrompts.every((p) => nextSelf[p.id]);
    await saveProjectSnapshot({
      projectId: rawProject.id,
      chapterId: rawProject.chapterId,
      params: nextParams,
      selfChecks: nextSelf,
      completed: done,
    });
  };

  const handleParamChange = (patch: Params, commit = false) => {
    dirtyRef.current = true;
    setParams((prev) => {
      const next = { ...prev, ...patch };
      if (commit) {
        void persist(next, selfChecks);
      }
      return next;
    });
  };

  const handleToggleSelf = (id: string, checked: boolean) => {
    dirtyRef.current = true;
    setSelfChecks((prev) => {
      const next = { ...prev, [id]: checked };
      void persist(params, next);
      return next;
    });
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await persist(params, selfChecks);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2400);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    const base = getMergedLabDefaults(project.labId, project.defaults);
    setParams(base);
    void persist(base, selfChecks);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--l3d-border)] pb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            to="/projects"
            aria-label={t('backToProjects')}
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-[var(--l3d-ink)] shrink-0"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </Link>
          <div className="min-w-0">
            <div className="text-xs text-[var(--l3d-ink-muted)]">
              {t('chapterWord')} {String(project.chapterId).padStart(2, '0')} · {completed ? t('projectComplete') : t('statusInProgress')}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--l3d-ink)] m-0 truncate">{project.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm font-semibold text-[var(--l3d-ink)] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{t('reset')}</span>
          </button>
          <button
            type="button"
            disabled={saving}
            aria-busy={saving || undefined}
            onClick={() => void handleSave()}
            className="min-h-[48px] px-4 rounded-lg bg-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-hover)] text-[var(--l3d-primary-ink)] text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{saving ? t('saving') : t('saveSnapshot')}</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <p role="status" className="text-sm font-semibold text-[var(--l3d-success)] m-0">
          {t('snapshotSaved')}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="contents lg:block lg:col-span-7 lg:space-y-4 lg:sticky lg:top-[72px]">
          <div
            className={`l3d-mobile-sticky-stage -mx-4 sm:-mx-6 lg:mx-0 rounded-none lg:rounded-xl border border-x-0 lg:border-x border-[var(--l3d-border)] overflow-hidden bg-[var(--l3d-surface-stage)] ${
              labDef.usesWebGL
                ? 'h-[clamp(220px,36dvh,310px)] sm:h-[clamp(250px,38dvh,340px)]'
                : 'h-[clamp(180px,31dvh,260px)] sm:h-[clamp(220px,34dvh,300px)]'
            } lg:h-[440px]`}
          >
            <ErrorBoundary fallbackTitle={t('projectScenePaused')}>
              <LabRenderer
                labId={project.labId}
                params={params}
                onChange={handleParamChange}
                highlightKey={null}
                locale={locale}
                renderMode={preferences.renderMode}
                reducedMotion={reduced}
                onToggleRenderMode={() =>
                  void updatePreferences({
                    renderMode: preferences.renderMode === 'wireframe' ? 'auto' : 'wireframe',
                  })
                }
              />
            </ErrorBoundary>
          </div>

          <section className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 space-y-2">
            <h2 className="text-sm font-bold text-[var(--l3d-ink)] m-0">{t('stepsHeading')}</h2>
            <ol className="m-0 ps-5 space-y-1.5 text-sm text-[var(--l3d-ink-secondary)]">
              {project.instructions.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* Controls */}
          <section className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 space-y-4">
            <h2 className="text-sm font-bold text-[var(--l3d-ink)] m-0">{t('controlsHeading')}</h2>
            {controls.map((ctrl) =>
              ctrl.kind === 'number' ? (
                <NumericStepper
                  key={ctrl.key}
                  label={ctrl.label}
                  value={Number(params[ctrl.key] ?? 0)}
                  min={ctrl.min}
                  max={ctrl.max}
                  step={ctrl.step}
                  unit={ctrl.unit}
                  axis={ctrl.axis}
                  locale={locale}
                  onChange={(n) => handleParamChange({ [ctrl.key]: n }, false)}
                  onCommit={(n) => handleParamChange({ [ctrl.key]: n }, true)}
                />
              ) : ctrl.kind === 'toggle' ? (
                <label key={ctrl.key} className="flex items-center justify-between min-h-[48px] cursor-pointer gap-3">
                  <span className="text-sm font-semibold text-[var(--l3d-ink)]">{ctrl.label}</span>
                  <input
                    type="checkbox"
                    checked={params[ctrl.key] === true}
                    onChange={(e) => handleParamChange({ [ctrl.key]: e.target.checked }, true)}
                    className="w-5 h-5 accent-[var(--l3d-primary)] shrink-0"
                  />
                </label>
              ) : (
                <div key={ctrl.key} className="space-y-1">
                  <label htmlFor={`proj-${ctrl.key}`} className="block text-sm font-semibold text-[var(--l3d-ink)]">
                    {ctrl.label}
                  </label>
                  <select
                    id={`proj-${ctrl.key}`}
                    value={String(params[ctrl.key] ?? ctrl.options?.[0]?.value ?? '')}
                    onChange={(e) => handleParamChange({ [ctrl.key]: e.target.value }, true)}
                    className="w-full min-h-[48px] px-3 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm text-[var(--l3d-ink)]"
                  >
                    {ctrl.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              ),
            )}
          </section>

          {/* Automatic geometry checks */}
          <section className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 space-y-2.5">
            <h2 className="text-sm font-bold text-[var(--l3d-ink)] m-0">{t('checklistAuto')}</h2>
            <ul className="list-none p-0 m-0 space-y-2">
              {autoChecks.map((check) => (
                <li key={check.id} className="flex items-start gap-2.5 text-sm">
                  {check.passed ? (
                    <CheckCircle2 className="w-5 h-5 text-[var(--l3d-success)] shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <Circle className="w-5 h-5 text-[var(--l3d-ink-muted)] shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-[var(--l3d-ink)]">{check.label}</div>
                    <div className="text-xs text-[var(--l3d-ink-muted)]">{check.detail}</div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Explicit self-review */}
          <section className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 space-y-2.5">
            <h2 className="text-sm font-bold text-[var(--l3d-ink)] m-0">{t('checklistSelf')}</h2>
            <div className="space-y-1.5">
              {project.selfReviewPrompts.map((prompt) => (
                <label
                  key={prompt.id}
                  className="flex items-start gap-3 min-h-[48px] py-1.5 cursor-pointer text-sm text-[var(--l3d-ink-secondary)]"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(selfChecks[prompt.id])}
                    onChange={(e) => handleToggleSelf(prompt.id, e.target.checked)}
                    className="w-5 h-5 mt-0.5 accent-[var(--l3d-primary)] shrink-0"
                  />
                  <span>{prompt.label}</span>
                </label>
              ))}
            </div>
          </section>

          {completed && (
            <div className="rounded-xl border border-[var(--l3d-success-border)] bg-[var(--l3d-success-soft)] p-4 text-sm font-semibold text-[var(--l3d-success)]">
              {t('projectComplete')} — {t('projectCompleteBanner')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProjectsPage() {
  const { projectId } = useParams();
  const { preferences, projectSnapshots } = useAppStore();
  const locale = preferences.locale;
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);

  if (projectId) {
    const playable = getProjectById(projectId);
    if (playable) {
      return <ProjectBuilder key={playable.id} rawProject={playable} />;
    }
  }

  const roadmap = localizeRoadmap(locale);
  const completedCount = PLAYABLE_PROJECTS.filter((p) => projectSnapshots[p.id]?.completed).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <header className="space-y-1.5 border-b border-[var(--l3d-border)] pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--l3d-ink)] m-0">{t('navProjects')}</h1>
        <p className="text-base text-[var(--l3d-ink-secondary)] m-0">
          {t('projectsSubtitle')} {completedCount} {t('projectsCountOf')} {PLAYABLE_PROJECTS.length}{' '}
          {t('projectsCountDone')} ({roadmap.length} {t('projectsCountTotal')}).
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roadmap.map((ch) => {
          const playable = PLAYABLE_PROJECTS.find((p) => p.chapterId === ch.id);
          const snap = playable ? projectSnapshots[playable.id] : undefined;

          if (playable) {
            const localized = localizeProject(playable, locale);
            return (
              <Link
                key={ch.id}
                to={`/projects/${playable.id}`}
                className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 sm:p-5 flex flex-col justify-between gap-3 no-underline hover:border-[var(--l3d-primary)] transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--l3d-ink-muted)]">
                    <span>
                      {t('chapterWord')} {ch.code} · {ch.title}
                    </span>
                    {snap?.completed ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--l3d-success)]">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>{t('projectComplete')}</span>
                      </span>
                    ) : snap ? (
                      <span>{t('savedDraft')}</span>
                    ) : (
                      <span>{t('readyLabel')}</span>
                    )}
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-[var(--l3d-ink)] m-0">{localized.title}</h2>
                  <p className="text-sm text-[var(--l3d-ink-secondary)] m-0">{localized.criterion}</p>
                </div>
                <span className="text-sm font-semibold text-[var(--l3d-primary-text)]">
                  {t('openProject')} {locale === 'ar' ? '←' : '→'}
                </span>
              </Link>
            );
          }

          return (
            <div
              key={ch.id}
              className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-bg)] p-4 sm:p-5 flex flex-col justify-between gap-2 text-[var(--l3d-ink-muted)]"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span>
                    {t('chapterWord')} {ch.code} · {ch.title}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {t('milestoneWord')} {ch.milestone} · {t('statusPlanned')}
                    </span>
                  </span>
                </div>
                <h2 className="text-base font-bold text-[var(--l3d-ink-secondary)] m-0">{ch.projectTitle}</h2>
                <p className="text-sm m-0">{ch.projectCriterion}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
