import { describe, expect, it } from 'vitest';
import { gradeExercise, toleranceForDecimals } from '../domain/grading';
import { applyAttemptToProgress, createEmptyProgress, DEFAULT_REVIEW_INTERVALS_DAYS, scheduleReview } from '../domain/scheduler';
import { getLessonById } from '../content/registry';

describe('Grader tolerance and misconception detection', () => {
  const lesson01a = getLessonById('01a')!;
  const lesson01b = getLessonById('01b')!;
  const lesson04c = getLessonById('04c')!;

  it('applies 0.5 * 10^-d + eps tolerance', () => {
    expect(toleranceForDecimals(3)).toBeCloseTo(0.000501, 9);
    const ex = lesson04c.exercises[0]; // (0, -0.6, 0.8), decimals: 3
    expect(gradeExercise({ exercise: ex, answer: [0, -0.6004, 0.8004] }).correct).toBe(true);
    expect(gradeExercise({ exercise: ex, answer: [0, -0.61, 0.8] }).correct).toBe(false);
  });

  it('rejects NaN and Infinity cleanly', () => {
    const ex = lesson01a.exercises[0];
    expect(gradeExercise({ exercise: ex, answer: NaN }).correct).toBe(false);
    expect(gradeExercise({ exercise: ex, answer: Infinity }).correct).toBe(false);
    expect(gradeExercise({ exercise: lesson04c.exercises[0], answer: [0, NaN, 1] }).correct).toBe(false);
  });

  it('flags sign-reversed misconception on 01a', () => {
    const ex = lesson01a.exercises[1]; // 4 -> -1, expected -5
    const wrong = gradeExercise({ exercise: ex, answer: 5 });
    expect(wrong.correct).toBe(false);
    expect(wrong.misconceptionId).toBe('sign-reversed');
  });

  it('flags zero vector, unnormalized length, and opposite direction on 04c unit vector', () => {
    const ex = lesson04c.exercises[0]; // expected [0, -0.6, 0.8]
    expect(gradeExercise({ exercise: ex, answer: [0, 0, 0] }).misconceptionId).toBe('zero-vector');
    expect(gradeExercise({ exercise: ex, answer: [0, -3, 4] }).misconceptionId).toBe('not-normalized');
    expect(gradeExercise({ exercise: ex, answer: [0, 0.6, -0.8] }).misconceptionId).toBe('sign-reversed');
  });

  it('flags XY-swap on 01b vector exercise', () => {
    const ex = lesson01b.exercises.find((e) => e.kind === 'vector' && Array.isArray(e.expected) && e.expected[0] !== e.expected[1]);
    expect(ex).toBeDefined();
    if (ex && Array.isArray(ex.expected)) {
      const swapped = [ex.expected[1], ex.expected[0], ...ex.expected.slice(2)];
      const res = gradeExercise({ exercise: ex, answer: swapped });
      expect(res.correct).toBe(false);
      expect(res.misconceptionId).toBe('xy-swapped');
    }
  });
});

describe('Mastery & spaced repetition scheduler', () => {
  const lesson = getLessonById('01a')!;
  const DAY = 24 * 60 * 60 * 1000;

  it('tracks practiced and mastered separately (mastered requires >=2 hint-free variants incl. transfer)', () => {
    let p = createEmptyProgress(lesson, 1000);
    // Complete all 3 tasks with hints -> practiced, NOT mastered
    for (const ex of lesson.exercises) {
      p = applyAttemptToProgress(p, lesson, ex, 'base', true, 1, 2000);
    }
    expect(p.practiced).toBe(true);
    expect(p.mastered).toBe(false);

    // One hint-free guided task -> still not mastered (no hint-free transfer & < 2)
    p = applyAttemptToProgress(p, lesson, lesson.exercises[0], 'base', true, 0, 3000);
    expect(p.mastered).toBe(false);

    // Add a hint-free transfer task -> now mastered
    const transfer = lesson.exercises.find((e) => e.role === 'transfer')!;
    p = applyAttemptToProgress(p, lesson, transfer, 'base', true, 0, 4000);
    expect(p.mastered).toBe(true);
  });

  it('advances intervals 1, 3, 7, 14, 30 days on hint-free success and resets to day 1 on error', () => {
    const t0 = 1_700_000_000_000;
    let item = scheduleReview(undefined, '01a', '01a-1', true, 0, undefined, DEFAULT_REVIEW_INTERVALS_DAYS, t0);
    expect(item.intervalIndex).toBe(0);
    expect(item.dueAt).toBe(t0 + 1 * DAY);

    for (const [idx, days] of DEFAULT_REVIEW_INTERVALS_DAYS.slice(1).entries()) {
      item = scheduleReview(item, '01a', '01a-1', true, 0, undefined, DEFAULT_REVIEW_INTERVALS_DAYS, t0);
      expect(item.intervalIndex).toBe(idx + 1);
      expect(item.dueAt).toBe(t0 + days * DAY);
    }

    // Clamp at last interval (30 days)
    item = scheduleReview(item, '01a', '01a-1', true, 0, undefined, DEFAULT_REVIEW_INTERVALS_DAYS, t0);
    expect(item.dueAt).toBe(t0 + 30 * DAY);

    // Error resets to 1 day and records misconception
    item = scheduleReview(item, '01a', '01a-1', false, 0, 'sign-reversed', DEFAULT_REVIEW_INTERVALS_DAYS, t0);
    expect(item.intervalIndex).toBe(0);
    expect(item.dueAt).toBe(t0 + 1 * DAY);
    expect(item.lastCorrect).toBe(false);
    expect(item.errorCount).toBe(1);
    expect(item.lastMisconceptionId).toBe('sign-reversed');
  });
});
