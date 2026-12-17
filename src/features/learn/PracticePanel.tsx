import { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lightbulb, RefreshCw } from 'lucide-react';
import type {
  Answer,
  Exercise,
  ExerciseVariant,
  GradeResult,
  Lesson,
  LessonProgress,
  Locale,
  Params,
} from '../../domain/types';
import { gradeExercise } from '../../domain/grading';
import { translate } from '../../content/translations';
import { NumericStepper } from '../../ui/NumericStepper';

export interface PracticePanelHandle {
  submit: () => boolean;
}

interface PracticePanelProps {
  lesson: Lesson;
  progress: LessonProgress | undefined;
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  sceneParams: Params;
  onLoadScene: (setup: Params) => void;
  onAttemptRecorded: (args: {
    exercise: Exercise;
    variantId: string;
    seed: number;
    answer: Answer;
    correct: boolean;
    hintsUsed: number;
    misconceptionId?: string;
    highlightKey?: string;
  }) => void;
  onStateChange?: (state: { lastCorrect: boolean; canAdvance: boolean }) => void;
  locale: Locale;
}

export const PracticePanel = forwardRef<PracticePanelHandle, PracticePanelProps>(function PracticePanel(
  {
    lesson,
    progress,
    activeIndex,
    onSelectIndex,
    sceneParams,
    onLoadScene,
    onAttemptRecorded,
    onStateChange,
    locale,
  },
  ref,
) {
  const exercise = lesson.exercises[activeIndex] ?? lesson.exercises[0];
  const [variantIdx, setVariantIdx] = useState<number>(-1); // -1 = base exercise, >=0 = variant
  const [numAnswer, setNumAnswer] = useState<number>(0);
  const [numTouched, setNumTouched] = useState<boolean>(false);
  const [vecAnswer, setVecAnswer] = useState<number[]>([0, 0]);
  const [choiceAnswer, setChoiceAnswer] = useState<string>('');
  const [hintsShown, setHintsShown] = useState<number>(0);
  const [solutionShown, setSolutionShown] = useState<boolean>(false);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [announcement, setAnnouncement] = useState<string>('');

  const variant: ExerciseVariant | undefined = useMemo(() => {
    if (variantIdx < 0 || !exercise.variants?.length) return undefined;
    return exercise.variants[variantIdx % exercise.variants.length];
  }, [exercise, variantIdx]);

  const variantId = variant ? variant.id : 'base';
  const seed = variant ? variant.seed : 0;
  const prompt = variant ? variant.prompt : exercise.prompt;
  const choices = variant?.choices ?? exercise.choices ?? [];
  const hints = variant?.hints ?? exercise.hints;
  const solution = variant?.solution ?? exercise.solution;
  const sceneSetup = variant?.sceneSetup ?? exercise.sceneSetup;

  // Reset local inputs when switching exercise or variant
  useEffect(() => {
    setNumAnswer(0);
    setNumTouched(false);
    const dim = Array.isArray(exercise.expected) ? exercise.expected.length : 2;
    setVecAnswer(new Array<number>(dim).fill(0));
    setChoiceAnswer('');
    setHintsShown(0);
    setSolutionShown(false);
    setResult(null);
    setAnnouncement('');
    onStateChange?.({ lastCorrect: false, canAdvance: false });
  }, [exercise.id, variantId, exercise.expected, onStateChange]);

  // Reset variant to base when changing exercise
  useEffect(() => {
    setVariantIdx(-1);
  }, [exercise.id]);

  const submit = (): boolean => {
    let answer: Answer;
    if (exercise.kind === 'number') {
      if (!numTouched && numAnswer === 0) {
        // Allow submitting 0 explicitly (e.g. dot product 0, w = 0)
        answer = 0;
      } else {
        answer = numAnswer;
      }
    } else if (exercise.kind === 'vector') {
      answer = [...vecAnswer];
    } else if (exercise.kind === 'choice') {
      answer = choiceAnswer;
    } else {
      answer = true;
    }

    const graded = gradeExercise({
      exercise,
      variant,
      answer,
      sceneParams,
      locale,
    });
    setResult(graded);
    setAnnouncement(`${graded.summary}. ${graded.detail}`);
    onAttemptRecorded({
      exercise,
      variantId,
      seed,
      answer,
      correct: graded.correct,
      hintsUsed: hintsShown + (solutionShown ? 1 : 0),
      misconceptionId: graded.misconceptionId,
      highlightKey: graded.highlightKey,
    });
    onStateChange?.({ lastCorrect: graded.correct, canAdvance: graded.correct });
    return graded.correct;
  };

  useImperativeHandle(ref, () => ({ submit }));

  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);
  const completedIds = new Set(progress?.completedExerciseIds ?? []);
  const roleLabel = (role: Exercise['role']) =>
    role === 'guided' ? t('guided') : role === 'independent' ? t('independent') : t('transfer');

  const hasVariants = Boolean(exercise.variants && exercise.variants.length > 0);
  const isCompleted = completedIds.has(exercise.id);

  return (
    <div className="space-y-4">
      {/* Task selector strip */}
      <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Practice tasks">
        {lesson.exercises.map((ex, idx) => {
          const active = idx === activeIndex;
          const done = completedIds.has(ex.id);
          return (
            <button
              key={ex.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectIndex(idx)}
              className={`min-h-[48px] px-2 py-1.5 rounded-lg border text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                active
                  ? 'border-[var(--l3d-primary)] bg-[var(--l3d-primary-soft)] text-[var(--l3d-ink)]'
                  : 'border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-[var(--l3d-ink-secondary)] hover:bg-[var(--l3d-bg)]'
              }`}
            >
              {done && <CheckCircle2 className="w-4 h-4 text-[var(--l3d-success)] shrink-0" aria-hidden="true" />}
              <span className="truncate">
                {idx + 1}. {roleLabel(ex.role)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Prompt header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--l3d-ink-muted)]">
          <span>
            {t('taskOf')} {activeIndex + 1} {t('of')} {lesson.exercises.length}
            <span aria-hidden="true"> · </span>
            {roleLabel(exercise.role)}
            {variant && ` · #${variantIdx + 2}`}
            {isCompleted && ` · ${t('doneWord')}`}
          </span>
          {hasVariants && (
            <button
              type="button"
              onClick={() => setVariantIdx((i) => i + 1)}
              className="min-h-[48px] px-2.5 rounded-md text-xs font-semibold text-[var(--l3d-primary-text)] hover:bg-[var(--l3d-primary-soft)] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('newVariant')}</span>
            </button>
          )}
        </div>

        <p className="text-base font-semibold text-[var(--l3d-ink)] m-0 leading-snug">{prompt}</p>

        {sceneSetup && (
          <button
            type="button"
            onClick={() => onLoadScene(sceneSetup)}
            className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm font-medium text-[var(--l3d-primary-text)] hover:bg-[var(--l3d-primary-soft)] transition-colors"
          >
            {t('loadIntoScene')}
          </button>
        )}
      </div>

      {/* Answer input by kind */}
      <div className="space-y-3">
        {exercise.kind === 'number' && (
          <NumericStepper
            label={t('answerLabel')}
            value={numAnswer}
            onChange={(n) => {
              setNumAnswer(n);
              setNumTouched(true);
            }}
            min={-1000}
            max={1000}
            step={exercise.decimals && exercise.decimals >= 2 ? 0.5 : 1}
            unit={variant?.unit ?? exercise.unit}
            showSlider={false}
            allowNegative
            clampInput={false}
            locale={locale}
            decimals={Math.max(exercise.decimals ?? 2, 3)}
          />
        )}

        {exercise.kind === 'vector' && (
          <div className="space-y-2.5">
            {vecAnswer.map((val, idx) => {
              const lbl = exercise.labels?.[idx] ?? (['x', 'y', 'z', 'w'][idx] ?? `c${idx}`);
              const axis = lbl === 'x' ? 'x' : lbl === 'y' ? 'y' : lbl === 'z' ? 'z' : undefined;
              return (
                <NumericStepper
                  key={idx}
                  label={lbl}
                  value={val}
                  onChange={(n) =>
                    setVecAnswer((prev) => {
                      const next = [...prev];
                      next[idx] = n;
                      return next;
                    })
                  }
                  min={-1000}
                  max={1000}
                  step={exercise.decimals && exercise.decimals >= 2 ? 0.1 : 1}
                  axis={axis}
                  showSlider={false}
                  allowNegative
                  clampInput={false}
                  locale={locale}
                  decimals={Math.max(exercise.decimals ?? 2, 3)}
                  compact
                />
              );
            })}
          </div>
        )}

        {exercise.kind === 'choice' && (
          <div className="space-y-2" role="radiogroup" aria-label={prompt}>
            {choices.map((ch) => {
              const selected = choiceAnswer === ch.value;
              return (
                <button
                  key={ch.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setChoiceAnswer(ch.value)}
                  className={`w-full min-h-[48px] text-start px-3.5 py-3 rounded-lg border text-sm font-medium transition-colors ${
                    selected
                      ? 'border-[var(--l3d-primary)] bg-[var(--l3d-primary-soft)] text-[var(--l3d-ink)] font-semibold'
                      : 'border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-[var(--l3d-ink)] hover:border-[var(--l3d-primary)]'
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>
        )}

        {exercise.kind === 'scene' && (
          <div className="rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] p-3 text-sm text-[var(--l3d-ink-secondary)]">
            {t('sceneTaskHint')}{' '}
            <strong className="text-[var(--l3d-ink)]">{t('check')}</strong>.
          </div>
        )}
      </div>

      {/* Inline feedback box */}
      {result && (
        <div
          className={`rounded-xl border p-3.5 space-y-1.5 text-sm ${
            result.correct
              ? 'border-[var(--l3d-success-border)] bg-[var(--l3d-success-soft)]'
              : 'border-[var(--l3d-error-border)] bg-[var(--l3d-error-soft)]'
          }`}
        >
          <div
            className={`flex items-center gap-2 font-semibold ${
              result.correct ? 'text-[var(--l3d-success)]' : 'text-[var(--l3d-error)]'
            }`}
          >
            {result.correct ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            )}
            <span>{result.summary}</span>
          </div>
          <p className="m-0 text-[var(--l3d-ink)]">{result.detail}</p>
          {result.firstIncorrectStep && (
            <p className="m-0 text-[var(--l3d-ink-secondary)] font-medium">{result.firstIncorrectStep}</p>
          )}
          {result.prerequisiteLessonId && (
            <Link
              to={`/lesson/${result.prerequisiteLessonId}`}
              className="inline-block text-sm font-semibold text-[var(--l3d-primary-text)] underline pt-1"
            >
              {t('reviewPrereq')} {result.prerequisiteLessonId}
            </Link>
          )}
        </div>
      )}

      {/* Progressive hints (2) and worked solution */}
      <div className="space-y-2 pt-1">
        <div className="flex flex-wrap gap-2">
          {hintsShown < hints.length && (
            <button
              type="button"
              onClick={() => setHintsShown((n) => Math.min(hints.length, n + 1))}
              className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm font-medium text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] inline-flex items-center gap-2"
            >
              <Lightbulb className="w-4 h-4 text-[var(--l3d-accent-text)]" aria-hidden="true" />
              <span>
                {t('hint')} {hintsShown + 1} / {hints.length}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSolutionShown((s) => !s)}
            className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm font-medium text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] inline-flex items-center gap-2"
          >
            {solutionShown ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
            <span>{solutionShown ? t('hideSolution') : t('showSolution')}</span>
          </button>
        </div>

        {hintsShown > 0 && (
          <div className="space-y-1.5">
            {hints.slice(0, hintsShown).map((h, i) => (
              <div
                key={i}
                className="rounded-lg border border-[var(--l3d-warning-border)] bg-[var(--l3d-warning-soft)] px-3 py-2 text-sm text-[var(--l3d-ink)]"
              >
                <strong>
                  {t('hint')} {i + 1}:
                </strong>{' '}
                {h}
              </div>
            ))}
          </div>
        )}

        {solutionShown && (
          <div className="rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] p-3 space-y-1.5 text-sm text-[var(--l3d-ink)]">
            <div className="font-semibold">{t('workedSolution')}</div>
            <ol className="m-0 ps-5 space-y-1 text-[var(--l3d-ink-secondary)]">
              {solution.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        )}
      </div>

      {/* Screen-reader live region announcing results strictly on submission */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
});
