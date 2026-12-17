import { Link } from 'react-router';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { getAllRoadmapLessons } from '../../content/roadmap';
import { localizeExtensions, localizeRoadmap } from '../../content/localize';
import { getLessonById, PUBLISHED_LESSONS } from '../../content/registry';
import { translate } from '../../content/translations';
import { useAppStore } from '../../app/store';

export function CurriculumPage() {
  const { preferences, progressByLesson } = useAppStore();
  const locale = preferences.locale;
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);

  const roadmap = localizeRoadmap(locale);
  const extensions = localizeExtensions(locale);
  const allRoadmap = getAllRoadmapLessons();
  const playableCount = PUBLISHED_LESSONS.length;
  const plannedCount = allRoadmap.length - playableCount;
  const practicedCount = PUBLISHED_LESSONS.filter((l) => progressByLesson[l.id]?.practiced).length;
  const masteredCount = PUBLISHED_LESSONS.filter((l) => progressByLesson[l.id]?.mastered).length;
  const hasProgress = Object.keys(progressByLesson).length > 0;

  const resumeId = getLessonById(preferences.lastLessonId) ? preferences.lastLessonId : '01a';
  const resumeLesson = getLessonById(resumeId)!;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Header + Resume CTA */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--l3d-border)] pb-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--l3d-ink)] m-0">
            {t('curriculum')}
          </h1>
          <p className="text-base text-[var(--l3d-ink-secondary)] m-0">
            {t('homeSubtitle')} {t('freeExplorationNote')}
          </p>
        </div>

        <Link
          to={`/lesson/${resumeLesson.id}`}
          className="min-h-[48px] px-5 rounded-lg bg-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-hover)] text-[var(--l3d-primary-ink)] text-sm font-semibold inline-flex items-center justify-center gap-2 no-underline whitespace-nowrap shrink-0"
        >
          <span>
            {hasProgress ? `${t('resumeLesson')}: ${resumeLesson.id}` : t('startFirstLesson')}
          </span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>

      {/* Clean horizontal progress metrics (practiced & mastered separate, no pill clutter) */}
      <section aria-label={t('courseProgressAria')} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4">
          <div className="text-2xl font-bold tabular text-[var(--l3d-ink)]">
            {practicedCount} / {allRoadmap.length}
          </div>
          <div className="text-sm text-[var(--l3d-ink-muted)]">{t('practicedCount')}</div>
        </div>
        <div className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4">
          <div className="text-2xl font-bold tabular text-[var(--l3d-primary-text)]">
            {masteredCount} / {allRoadmap.length}
          </div>
          <div className="text-sm text-[var(--l3d-ink-muted)]">{t('masteredCount')}</div>
        </div>
        <div className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4">
          <div className="text-2xl font-bold tabular text-[var(--l3d-success)]">{playableCount}</div>
          <div className="text-sm text-[var(--l3d-ink-muted)]">{t('playableCount')}</div>
        </div>
        <div className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4">
          <div className="text-2xl font-bold tabular text-[var(--l3d-ink-secondary)]">{plannedCount}</div>
          <div className="text-sm text-[var(--l3d-ink-muted)]">{t('plannedCount')}</div>
        </div>
      </section>

      {/* All 16 chapters */}
      <section className="space-y-4">
        {roadmap.map((ch) => {
          const isPlayableChapter = ch.lessons.some((l) => l.status === 'playable');
          return (
            <article
              key={ch.id}
              className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold text-[var(--l3d-ink)] m-0">
                  {ch.code}. {ch.title}
                </h2>
                <span className="text-xs text-[var(--l3d-ink-muted)]">
                  {`${t('milestoneWord')} ${ch.milestone} · ${isPlayableChapter ? t('readyLabel') : t('statusPlanned')}`}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {ch.lessons.map((rl) => {
                  const lp = progressByLesson[rl.id];
                  const planned = rl.status === 'planned';
                  const full = getLessonById(rl.id);
                  const stateLabel = planned
                    ? t('statusPlanned')
                    : lp?.mastered
                      ? t('statusMastered')
                      : lp?.practiced
                        ? t('statusPracticed')
                        : lp && (lp.completedExerciseIds.length > 0 || lp.predictionDone)
                          ? `${lp.completedExerciseIds.length}/${full?.exercises.length ?? 3}`
                          : t('startLesson');

                  return (
                    <Link
                      key={rl.id}
                      to={`/lesson/${rl.id}`}
                      className={`min-h-[64px] rounded-lg border px-3.5 py-3 flex flex-col justify-between gap-1 no-underline transition-colors ${
                        planned
                          ? 'border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-[var(--l3d-ink-muted)] hover:border-[var(--l3d-border-strong)]'
                          : 'border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-[var(--l3d-ink)] hover:border-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-soft)]/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold leading-snug">
                          {rl.id} · {rl.title}
                        </span>
                        {planned ? (
                          <Lock className="w-4 h-4 shrink-0 mt-0.5 opacity-60" aria-hidden="true" />
                        ) : lp?.mastered ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[var(--l3d-primary-text)]" aria-hidden="true" />
                        ) : lp?.practiced ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[var(--l3d-success)]" aria-hidden="true" />
                        ) : null}
                      </div>
                      <span className="text-xs text-[var(--l3d-ink-muted)]">{stateLabel}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--l3d-ink-muted)] pt-1">
                <span>
                  {t('labPrefix')} {ch.labTitle}
                </span>
                <span>
                  {t('projectPrefix')} {ch.projectTitle}
                </span>
              </div>
            </article>
          );
        })}
      </section>

      {/* Optional extensions outside core 48-lesson count */}
      <section className="space-y-3 pt-4 border-t border-[var(--l3d-border)]">
        <div>
          <h2 className="text-xl font-bold text-[var(--l3d-ink)] m-0">{t('extensionsHeading')}</h2>
          <p className="text-sm text-[var(--l3d-ink-muted)] m-0 mt-1">{t('extensionsNote')}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {extensions.map((ext) => (
            <div key={ext.id} className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 space-y-1">
              <div className="text-sm font-semibold text-[var(--l3d-ink)]">{ext.title}</div>
              <p className="text-xs text-[var(--l3d-ink-secondary)] m-0">{ext.summary}</p>
              <div className="text-xs text-[var(--l3d-ink-muted)] pt-1">{t('optionalLabel')}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
