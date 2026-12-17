import { describe, expect, it } from 'vitest';
import { PUBLISHED_LESSONS } from '../content/registry';
import { getAllRoadmapLessons, ROADMAP } from '../content/roadmap';
import { LESSONS_FR, localizeLesson, localizeRoadmap } from '../content/localize';
import { validateLessons } from '../content/schemas';
import { VALID_LAB_IDS } from '../labs/registry';
import { gradeExercise } from '../domain/grading';
import type { Params } from '../domain/types';

function sceneParamsFor(inputs: Params): Params {
  const out: Params = {};
  for (const [k, v] of Object.entries(inputs)) {
    if (k.startsWith('target_')) {
      out[k.replace('target_', '')] = v;
    }
  }
  return out;
}

describe('Curriculum schema and roadmap truthfulness', () => {
  it('validates all 24 published lessons with zero schema or dependency errors', () => {
    const report = validateLessons(PUBLISHED_LESSONS, ROADMAP, VALID_LAB_IDS);
    expect(report.errors).toEqual([]);
    expect(report.publishedIds).toHaveLength(24);
    expect(report.totalExercises).toBe(72);
    expect(getAllRoadmapLessons()).toHaveLength(48);
    expect(report.missingRoadmapIds).toHaveLength(24);
  });

  it('grades every published exercise and variant expected answer as correct', () => {
    const failures: string[] = [];
    for (const lesson of PUBLISHED_LESSONS) {
      for (const ex of lesson.exercises) {
        const baseRes = gradeExercise({
          exercise: ex,
          answer: ex.expected,
          sceneParams: ex.graderId === 'scene-target' ? sceneParamsFor(ex.inputs) : undefined,
        });
        if (!baseRes.correct) {
          failures.push(`${ex.id} base failed: ${baseRes.summary} (${baseRes.detail})`);
        }
        for (const variant of ex.variants ?? []) {
          const vRes = gradeExercise({
            exercise: ex,
            variant,
            answer: variant.expected,
            sceneParams: ex.graderId === 'scene-target' ? sceneParamsFor(variant.inputs) : undefined,
          });
          if (!vRes.correct) {
            failures.push(`${ex.id} variant ${variant.id} failed: ${vRes.summary} (${vRes.detail})`);
          }
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it('covers all 24 published lessons in French, validates cleanly, and grades in French', () => {
    const missing = PUBLISHED_LESSONS.filter((l) => !LESSONS_FR[l.id]).map((l) => l.id);
    expect(missing).toEqual([]);

    const localizedLessons = PUBLISHED_LESSONS.map((l) => localizeLesson(l, 'fr'));
    const report = validateLessons(localizedLessons, localizeRoadmap('fr'), VALID_LAB_IDS);
    expect(report.errors).toEqual([]);

    const failures: string[] = [];
    const expectedSummaries = new Set(['Bravo !', 'Cible atteinte !']);

    for (let i = 0; i < PUBLISHED_LESSONS.length; i++) {
      const raw = PUBLISHED_LESSONS[i];
      const fr = localizedLessons[i];
      for (let j = 0; j < fr.exercises.length; j++) {
        const ex = fr.exercises[j];
        if (ex.expected !== raw.exercises[j].expected) {
          failures.push(`${ex.id} changed expected reference identity`);
        }
        const baseRes = gradeExercise({
          exercise: ex,
          answer: ex.expected,
          sceneParams: ex.graderId === 'scene-target' ? sceneParamsFor(ex.inputs) : undefined,
          locale: 'fr',
        });
        if (!baseRes.correct || !expectedSummaries.has(baseRes.summary)) {
          failures.push(`${ex.id} base FR failed: correct=${baseRes.correct}, summary=${baseRes.summary}`);
        }
        for (const variant of ex.variants ?? []) {
          const vRes = gradeExercise({
            exercise: ex,
            variant,
            answer: variant.expected,
            sceneParams: ex.graderId === 'scene-target' ? sceneParamsFor(variant.inputs) : undefined,
            locale: 'fr',
          });
          if (!vRes.correct || !expectedSummaries.has(vRes.summary)) {
            failures.push(`${ex.id} variant ${variant.id} FR failed: correct=${vRes.correct}, summary=${vRes.summary}`);
          }
        }
      }
    }
    expect(failures).toEqual([]);
  });
});
