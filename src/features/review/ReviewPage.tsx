import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, CheckCircle2, Clock, Loader2, RotateCcw, XCircle } from 'lucide-react';
import type { Answer, Exercise, ExerciseVariant, GradeResult, Lesson, Locale, ReviewItem } from '../../domain/types';
import { getLessonById } from '../../content/registry';
import { localizeLesson } from '../../content/localize';
import { translate } from '../../content/translations';
import { gradeExercise } from '../../domain/grading';
import { formatRelativeDays, isDue } from '../../domain/scheduler';
import { useAppStore } from '../../app/store';
import { NumericStepper } from '../../ui/NumericStepper';

function resolveExercise(
  lessonId: string,
  exerciseId: string,
  locale: Locale,
): { rawLesson: Lesson; lesson: Lesson; exercise: Exercise } | null {
  const rawLesson = getLessonById(lessonId);
  if (!rawLesson) return null;
  const lesson = localizeLesson(rawLesson, locale);
  const exercise = lesson.exercises.find((e) => e.id === exerciseId);
  if (!exercise) return null;
  return { rawLesson, lesson, exercise };
}

function defaultAnswerFor(exercise: Exercise, variant?: ExerciseVariant): Answer {
  const expected = variant ? variant.expected : exercise.expected;
  if (typeof expected === 'number') return 0;
  if (Array.isArray(expected)) return expected.map(() => 0);
  if (typeof expected === 'boolean') return false;
  return '';
}

function QuickReviewRunner({
  item,
  rawLesson,
  lesson,
  exercise,
  onClose,
}: {
  item: ReviewItem;
  rawLesson: Lesson;
  lesson: Lesson;
  exercise: Exercise;
  onClose: () => void;
}) {
  const { preferences, recordAttempt } = useAppStore();
  const locale = preferences.locale;
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);

  // Pick a compatible variant when available (avoid cross-kind variant mismatches)
  const compatibleVariants = useMemo(() => {
    const all = exercise.variants ?? [];
    if (exercise.kind === 'choice') return all.filter((v) => typeof v.expected === 'string');
    if (exercise.kind === 'vector') return all.filter((v) => Array.isArray(v.expected));
    if (exercise.kind === 'number') return all.filter((v) => typeof v.expected === 'number');
    return all;
  }, [exercise]);

  const [variantIdx, setVariantIdx] = useState<number>(() => (compatibleVariants.length > 0 ? 0 : -1));
  const variant = variantIdx >= 0 ? compatibleVariants[variantIdx] : undefined;

  const [answer, setAnswer] = useState<Answer>(() => defaultAnswerFor(exercise, variant));
  const [hintsShown, setHintsShown] = useState(0);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const prompt = variant ? variant.prompt : exercise.prompt;
  const hints = variant?.hints ?? exercise.hints;
  const solution = variant ? variant.solution : exercise.solution;
  const choices = variant?.choices ?? exercise.choices;

  const handleSubmit = async () => {
    if (exercise.kind === 'scene' || submitting) return;
    setSubmitting(true);
    try {
      const graded = gradeExercise({ exercise, variant, answer, locale });
      setResult(graded);
      await recordAttempt({
        lesson: rawLesson,
        exercise: rawLesson.exercises.find((e) => e.id === exercise.id) ?? exercise,
        variantId: variant ? variant.id : 'base',
        seed: variant ? variant.seed : 0,
        answer,
        correct: graded.correct,
        hintsUsed: hintsShown + (showSolution ? 2 : 0),
        misconceptionId: graded.misconceptionId,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextVariant = () => {
    if (compatibleVariants.length === 0) return;
    const nextIdx = variantIdx + 1 >= compatibleVariants.length ? -1 : variantIdx + 1;
    const nextVariant = nextIdx >= 0 ? compatibleVariants[nextIdx] : undefined;
    setVariantIdx(nextIdx);
    setAnswer(defaultAnswerFor(exercise, nextVariant));
    setHintsShown(0);
    setResult(null);
    setShowSolution(false);
  };

  return (
    <section
      aria-label={`Review ${lesson.id} ${exercise.id}`}
      className="rounded-xl border border-[var(--l3d-primary)] bg-[var(--l3d-surface)] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--l3d-border)] pb-3">
        <div className="space-y-0.5 min-w-0">
          <div className="text-xs text-[var(--l3d-ink-muted)]">
            {lesson.id} · {lesson.title} · {t(exercise.role)}
          </div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--l3d-ink)] m-0">
            {t('quickReview')} · {formatRelativeDays(item.dueAt, undefined, locale)}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm font-semibold text-[var(--l3d-ink)] whitespace-nowrap shrink-0"
        >
          {t('close')}
        </button>
      </div>

      <p className="text-base text-[var(--l3d-ink)] m-0 leading-relaxed">{prompt}</p>

      {exercise.kind === 'scene' ? (
        <div className="rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] p-4 space-y-3">
          <p className="text-sm text-[var(--l3d-ink-secondary)] m-0">{t('reviewSceneNote')}</p>
          <Link
            to={`/lesson/${lesson.id}`}
            className="min-h-[48px] px-4 rounded-lg bg-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-hover)] text-[var(--l3d-primary-ink)] text-sm font-semibold inline-flex items-center gap-2 no-underline"
          >
            <span>
              {t('openWord')} {lesson.id}
            </span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : exercise.kind === 'number' ? (
        <NumericStepper
          label={t('answerLabel')}
          value={typeof answer === 'number' ? answer : 0}
          min={-1000}
          max={1000}
          step={exercise.decimals && exercise.decimals > 0 ? Number((10 ** -Math.min(exercise.decimals, 2)).toFixed(2)) : 1}
          unit={variant?.unit ?? exercise.unit}
          decimals={exercise.decimals ?? 2}
          showSlider={false}
          allowNegative
          clampInput={false}
          locale={locale}
          onChange={(n) => {
            setAnswer(n);
            if (result && !result.correct) setResult(null);
          }}
        />
      ) : exercise.kind === 'vector' && Array.isArray(answer) ? (
        <div className="space-y-3">
          {answer.map((val, idx) => {
            const defaultLabels = ['x', 'y', 'z', 'w'];
            const label = exercise.labels?.[idx] ?? defaultLabels[idx] ?? `c${idx}`;
            const axis = idx === 0 ? 'x' : idx === 1 ? 'y' : idx === 2 ? 'z' : undefined;
            return (
              <NumericStepper
                key={idx}
                label={label}
                value={val}
                min={-1000}
                max={1000}
                step={exercise.decimals && exercise.decimals > 0 ? 0.1 : 1}
                decimals={exercise.decimals ?? 2}
                axis={axis}
                showSlider={false}
                allowNegative
                clampInput={false}
                locale={locale}
                compact
                onChange={(n) => {
                  setAnswer((prev) => {
                    const arr = Array.isArray(prev) ? [...prev] : [];
                    arr[idx] = n;
                    return arr;
                  });
                  if (result && !result.correct) setResult(null);
                }}
              />
            );
          })}
        </div>
      ) : exercise.kind === 'choice' && choices ? (
        <fieldset className="border-0 p-0 m-0 space-y-2">
          <legend className="sr-only">{t('answerLabel')}</legend>
          {choices.map((ch) => {
            const selected = answer === ch.value;
            return (
              <label
                key={ch.value}
                className={`flex items-center gap-3 min-h-[48px] px-3.5 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                  selected
                    ? 'border-[var(--l3d-primary)] bg-[var(--l3d-primary-soft)] text-[var(--l3d-ink)] font-semibold'
                    : 'border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-[var(--l3d-ink)] hover:border-[var(--l3d-border-strong)]'
                }`}
              >
                <input
                  type="radio"
                  name={`review-${item.id}`}
                  value={ch.value}
                  checked={selected}
                  onChange={() => {
                    setAnswer(ch.value);
                    if (result && !result.correct) setResult(null);
                  }}
                  className="w-5 h-5 accent-[var(--l3d-primary)] shrink-0"
                />
                <span className="text-sm">{ch.label}</span>
              </label>
            );
          })}
        </fieldset>
      ) : null}

      {exercise.kind !== 'scene' && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={submitting}
            aria-busy={submitting || undefined}
            onClick={() => void handleSubmit()}
            className="min-h-[48px] px-5 rounded-lg bg-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-hover)] text-[var(--l3d-primary-ink)] text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
            <span>{submitting ? t('checking') : t('check')}</span>
          </button>
          {hintsShown < hints.length && (
            <button
              type="button"
              onClick={() => setHintsShown((h) => Math.min(hints.length, h + 1))}
              className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm font-semibold text-[var(--l3d-ink)] whitespace-nowrap"
            >
              {t('hint')} {hintsShown + 1}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowSolution((s) => !s)}
            className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm font-semibold text-[var(--l3d-ink-secondary)] whitespace-nowrap"
          >
            {showSolution ? t('hideSolution') : t('showSolution')}
          </button>
          {compatibleVariants.length > 0 && (
            <button
              type="button"
              onClick={handleNextVariant}
              className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm font-semibold text-[var(--l3d-ink-secondary)] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{t('newVariant')}</span>
            </button>
          )}
        </div>
      )}

      {hintsShown > 0 && (
        <div className="space-y-1.5 rounded-lg border border-[var(--l3d-warning-border)] bg-[var(--l3d-warning-soft)] p-3 text-sm text-[var(--l3d-ink)]">
          {hints.slice(0, hintsShown).map((h, i) => (
            <p key={i} className="m-0">
              <strong>
                {t('hint')} {i + 1}:
              </strong>{' '}
              {h}
            </p>
          ))}
        </div>
      )}

      <div aria-live="polite" aria-atomic="true">
        {result && (
          <div
            className={`rounded-lg border p-3.5 space-y-1 text-sm ${
              result.correct
                ? 'border-[var(--l3d-success-border)] bg-[var(--l3d-success-soft)]'
                : 'border-[var(--l3d-error-border)] bg-[var(--l3d-error-soft)]'
            }`}
          >
            <div
              className={`font-bold flex items-center gap-1.5 ${
                result.correct ? 'text-[var(--l3d-success)]' : 'text-[var(--l3d-error)]'
              }`}
            >
              {result.correct ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{result.summary}</span>
            </div>
            <p className="m-0 text-[var(--l3d-ink)]">{result.detail}</p>
            {result.firstIncorrectStep && (
              <p className="m-0 text-xs text-[var(--l3d-ink-secondary)]">{result.firstIncorrectStep}</p>
            )}
          </div>
        )}
      </div>

      {showSolution && (
        <div className="rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] p-3.5 space-y-1.5 text-sm">
          <div className="font-semibold text-[var(--l3d-ink)]">{t('workedSolution')}</div>
          <ol className="m-0 ps-5 space-y-1 text-[var(--l3d-ink-secondary)]">
            {solution.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

export function ReviewPage() {
  const { preferences, reviewQueue, recentAttempts } = useAppStore();
  const locale = preferences.locale;
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);

  const [activeId, setActiveId] = useState<string | null>(null);
  const now = Date.now();

  const dueItems = useMemo(() => reviewQueue.filter((item) => isDue(item, now)), [reviewQueue, now]);
  const upcomingItems = useMemo(() => reviewQueue.filter((item) => !isDue(item, now)), [reviewQueue, now]);
  const recentMistakes = useMemo(
    () => recentAttempts.filter((a) => !a.correct).slice(0, 8),
    [recentAttempts],
  );

  const activeItem = activeId ? reviewQueue.find((r) => r.id === activeId) ?? null : null;
  const activeResolved = activeItem ? resolveExercise(activeItem.lessonId, activeItem.exerciseId, locale) : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      <header className="space-y-1.5 border-b border-[var(--l3d-border)] pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--l3d-ink)] m-0">{t('navReview')}</h1>
        <p className="text-base text-[var(--l3d-ink-secondary)] m-0">
          {t('reviewSubtitleBefore')} {preferences.reviewIntervalsDays.join(', ')} {t('reviewSubtitleAfter')}
        </p>
      </header>

      {activeItem && activeResolved && (
        <QuickReviewRunner
          key={activeItem.id}
          item={activeItem}
          rawLesson={activeResolved.rawLesson}
          lesson={activeResolved.lesson}
          exercise={activeResolved.exercise}
          onClose={() => setActiveId(null)}
        />
      )}

      {/* Due now */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-[var(--l3d-ink)] m-0">{t('dueNow')}</h2>
          <span className="text-sm tabular text-[var(--l3d-ink-muted)]">{dueItems.length}</span>
        </div>

        {dueItems.length === 0 ? (
          <div className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-5 space-y-3">
            <p className="text-sm text-[var(--l3d-ink-secondary)] m-0">{t('noDueReviews')}</p>
            <Link
              to={`/lesson/${getLessonById(preferences.lastLessonId) ? preferences.lastLessonId : '01a'}`}
              className="min-h-[48px] px-4 rounded-lg bg-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-hover)] text-[var(--l3d-primary-ink)] text-sm font-semibold inline-flex items-center gap-2 no-underline"
            >
              <span>{t('resumeLesson')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <ul className="list-none p-0 m-0 space-y-2.5">
            {dueItems.map((item) => {
              const resolved = resolveExercise(item.lessonId, item.exerciseId, locale);
              if (!resolved) return null;
              return (
                <li
                  key={item.id}
                  className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs text-[var(--l3d-ink-muted)]">
                      {resolved.lesson.id} · {resolved.lesson.title} · {t(resolved.exercise.role)}
                      {item.lastMisconceptionId ? ` · ${item.lastMisconceptionId}` : ''}
                    </div>
                    <p className="text-sm font-medium text-[var(--l3d-ink)] m-0 line-clamp-2">
                      {resolved.exercise.prompt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    className="min-h-[48px] px-4 rounded-lg bg-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-hover)] text-[var(--l3d-primary-ink)] text-sm font-semibold whitespace-nowrap shrink-0"
                  >
                    {t('reviewNow')}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Scheduled upcoming */}
      {upcomingItems.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold text-[var(--l3d-ink)] m-0">{t('upcoming')}</h2>
            <span className="text-sm tabular text-[var(--l3d-ink-muted)]">{upcomingItems.length}</span>
          </div>
          <ul className="list-none p-0 m-0 divide-y divide-[var(--l3d-border)] rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)]">
            {upcomingItems.map((item) => {
              const resolved = resolveExercise(item.lessonId, item.exerciseId, locale);
              if (!resolved) return null;
              return (
                <li
                  key={item.id}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-sm font-semibold text-[var(--l3d-ink)] truncate">
                      {resolved.lesson.id} · {resolved.exercise.id} ({t(resolved.exercise.role)})
                    </div>
                    <div className="text-xs text-[var(--l3d-ink-muted)] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{formatRelativeDays(item.dueAt, now, locale)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm font-semibold text-[var(--l3d-ink)] hover:border-[var(--l3d-primary)] whitespace-nowrap shrink-0"
                  >
                    {t('practiceEarly')}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Recent mistakes / concepts to revisit */}
      {recentMistakes.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--l3d-ink)] m-0">{t('recentMistakes')}</h2>
          <ul className="list-none p-0 m-0 divide-y divide-[var(--l3d-border)] rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)]">
            {recentMistakes.map((attempt, idx) => {
              const resolved = resolveExercise(attempt.lessonId, attempt.exerciseId, locale);
              return (
                <li key={attempt.id ?? `${attempt.exerciseId}-${idx}`} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-semibold text-[var(--l3d-ink)]">
                      {attempt.lessonId} · {resolved?.lesson.title ?? t('lessonWord')} · {attempt.exerciseId}
                    </div>
                    <div className="text-xs text-[var(--l3d-ink-muted)]">
                      {attempt.misconceptionId
                        ? `${t('patternLabel')}${locale === 'fr' ? ' :' : ':'} ${attempt.misconceptionId}`
                        : t('missedAttempt')}{' '}
                      · {t('yourAnswerWas')}{' '}
                      <span className="font-mono ltr-math">{JSON.stringify(attempt.answer)}</span>
                    </div>
                  </div>
                  <Link
                    to={`/lesson/${attempt.lessonId}`}
                    className="min-h-[48px] px-3 inline-flex items-center text-sm font-semibold text-[var(--l3d-primary-text)] underline whitespace-nowrap shrink-0"
                  >
                    {t('revisitLesson')}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
