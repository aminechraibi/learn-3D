import type { Exercise, Lesson, LessonProgress, ReviewItem } from './types';

export const DEFAULT_REVIEW_INTERVALS_DAYS = [1, 3, 7, 14, 30];
const DAY_MS = 24 * 60 * 60 * 1000;

export function createEmptyProgress(lesson: Lesson, now = Date.now()): LessonProgress {
  return {
    lessonId: lesson.id,
    revision: lesson.revision,
    predictionDone: false,
    completedExerciseIds: [],
    independentVariantKeys: [],
    practiced: false,
    mastered: false,
    updatedAt: now,
  };
}

/**
 * Mastery rules from the brief:
 * - Practiced: all three core tasks completed (guided solution counts toward practice).
 * - Mastered: practiced AND at least two independent correct variants without hints,
 *   including a transfer task.
 */
export function evaluateMastery(
  lesson: Lesson,
  completedExerciseIds: string[],
  independentVariantKeys: string[],
): { practiced: boolean; mastered: boolean } {
  const coreIds = lesson.exercises.map((e) => e.id);
  const completedSet = new Set(completedExerciseIds);
  const practiced = coreIds.length > 0 && coreIds.every((id) => completedSet.has(id));

  const transferIds = new Set(lesson.exercises.filter((e) => e.role === 'transfer').map((e) => e.id));
  const uniqueIndependent = new Set(independentVariantKeys);
  const hasIndependentTransfer = Array.from(uniqueIndependent).some((key) => {
    const exId = key.split(':')[0];
    return transferIds.has(exId);
  });

  const mastered = practiced && uniqueIndependent.size >= 2 && hasIndependentTransfer;
  return { practiced, mastered };
}

export function applyAttemptToProgress(
  existing: LessonProgress,
  lesson: Lesson,
  exercise: Exercise,
  variantId: string,
  correct: boolean,
  hintsUsed: number,
  now = Date.now(),
): LessonProgress {
  const completedSet = new Set(existing.completedExerciseIds);
  const independentSet = new Set(existing.independentVariantKeys);

  if (correct) {
    completedSet.add(exercise.id);
    if (hintsUsed === 0) {
      independentSet.add(`${exercise.id}:${variantId}`);
    }
  }

  const completedExerciseIds = Array.from(completedSet);
  const independentVariantKeys = Array.from(independentSet);
  const { practiced, mastered } = evaluateMastery(lesson, completedExerciseIds, independentVariantKeys);

  return {
    ...existing,
    revision: lesson.revision,
    completedExerciseIds,
    independentVariantKeys,
    practiced,
    mastered,
    updatedAt: now,
  };
}

/**
 * Schedule next spaced-repetition review:
 * - Successful independent attempt (hintsUsed === 0): advance interval [1, 3, 7, 14, 30] days.
 * - Error or heavy hint reliance: revisit next day (index 0).
 */
export function scheduleReview(
  existing: ReviewItem | undefined,
  lessonId: string,
  exerciseId: string,
  correct: boolean,
  hintsUsed: number,
  misconceptionId?: string,
  intervalsDays: number[] = DEFAULT_REVIEW_INTERVALS_DAYS,
  now = Date.now(),
): ReviewItem {
  const safeIntervals = intervalsDays.length > 0 ? intervalsDays : DEFAULT_REVIEW_INTERVALS_DAYS;
  const id = `${lessonId}:${exerciseId}`;

  if (correct && hintsUsed === 0) {
    const nextIndex = existing
      ? existing.lastCorrect
        ? Math.min(existing.intervalIndex + 1, safeIntervals.length - 1)
        : 0
      : 0;
    const days = safeIntervals[nextIndex];
    return {
      id,
      lessonId,
      exerciseId,
      intervalIndex: nextIndex,
      dueAt: now + days * DAY_MS,
      lastReviewedAt: now,
      lastCorrect: true,
      errorCount: existing?.errorCount ?? 0,
      lastMisconceptionId: existing?.lastMisconceptionId,
    };
  }

  // Error or guided hint: schedule next day (1 day)
  return {
    id,
    lessonId,
    exerciseId,
    intervalIndex: 0,
    dueAt: now + safeIntervals[0] * DAY_MS,
    lastReviewedAt: now,
    lastCorrect: false,
    errorCount: (existing?.errorCount ?? 0) + (correct ? 0 : 1),
    lastMisconceptionId: correct ? existing?.lastMisconceptionId : (misconceptionId ?? existing?.lastMisconceptionId),
  };
}

export function isDue(item: ReviewItem, now = Date.now()): boolean {
  return item.dueAt <= now;
}

export function formatRelativeDays(timestamp: number, now = Date.now(), locale: 'en' | 'fr' | 'ar' = 'en'): string {
  const diffDays = Math.round((timestamp - now) / DAY_MS);
  if (locale === 'fr') {
    if (diffDays <= 0) return 'Aujourd’hui';
    if (diffDays === 1) return 'Demain';
    return `Dans ${diffDays} jours`;
  }
  if (locale === 'ar') {
    if (diffDays <= 0) return 'اليوم';
    if (diffDays === 1) return 'غداً';
    return `بعد ${diffDays} أيام`;
  }
  if (diffDays <= 0) return 'Due today';
  if (diffDays === 1) return 'Tomorrow';
  return `In ${diffDays} days`;
}
