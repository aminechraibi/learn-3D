import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it } from 'vitest';
import {
  buildTutorErrorSummary,
  defaultPreferences,
  exportBackup,
  Learn3DDatabase,
  parseBackupJson,
  restoreBackup,
} from '../storage/db';

const createdDbs: Learn3DDatabase[] = [];

function makeDb(suffix: string): Learn3DDatabase {
  const db = new Learn3DDatabase(`learn-3d-test-${suffix}-${Math.random().toString(36).slice(2)}`);
  createdDbs.push(db);
  return db;
}

afterEach(async () => {
  while (createdDbs.length > 0) {
    const db = createdDbs.pop()!;
    db.close();
    await db.delete();
  }
});

describe('Local Dexie storage and versioned JSON backup', () => {
  it('persists records and round-trips through export, parse, merge, and replace', async () => {
    const source = makeDb('src');
    const now = Date.now();
    await source.lessonProgress.put({
      lessonId: '01a',
      revision: 1,
      predictionDone: true,
      completedExerciseIds: ['01a-1', '01a-2', '01a-3'],
      independentVariantKeys: ['01a-1:base', '01a-3:base'],
      practiced: true,
      mastered: true,
      lastParams: { x: 3 },
      updatedAt: now,
    });
    await source.attempts.add({
      lessonId: '01a',
      exerciseId: '01a-2',
      variantId: 'base',
      seed: 0,
      timestamp: now - 5000,
      answer: 5,
      correct: false,
      hintsUsed: 0,
      misconceptionId: 'sign-reversed',
    });
    await source.notes.put({ lessonId: '01a', text: 'target minus start', updatedAt: now });
    await source.preferences.put({ ...defaultPreferences(), theme: 'dark', lastLessonId: '04c' });

    const exported = await exportBackup(source);
    const parsed = parseBackupJson(JSON.stringify(exported));
    expect(parsed.valid).toBe(true);
    if (!parsed.valid) return;
    expect(parsed.counts).toMatchObject({
      lessons: 1,
      practiced: 1,
      mastered: 1,
      attempts: 1,
      notes: 1,
    });

    // Merge into a destination with separate existing progress
    const dest = makeDb('dest');
    await dest.lessonProgress.put({
      lessonId: '01b',
      revision: 1,
      predictionDone: true,
      completedExerciseIds: ['01b-1'],
      independentVariantKeys: [],
      practiced: false,
      mastered: false,
      updatedAt: now - 1000,
    });

    const mergeRes = await restoreBackup(parsed.payload, 'merge', dest);
    expect(mergeRes.safetyBackup).toBeNull();
    expect((await dest.lessonProgress.toArray()).map((p) => p.lessonId).sort()).toEqual(['01a', '01b']);

    // Replace produces a non-null safety backup containing the prior 2 lessons
    const replaceRes = await restoreBackup(parsed.payload, 'replace', dest);
    expect(replaceRes.safetyBackup).not.toBeNull();
    expect(replaceRes.safetyBackup?.lessonProgress).toHaveLength(2);
    expect((await dest.lessonProgress.toArray()).map((p) => p.lessonId)).toEqual(['01a']);
    expect((await dest.preferences.get('user'))?.lastLessonId).toBe('04c');
  });

  it('rejects malformed JSON and schema mismatches', () => {
    expect(parseBackupJson('{not json').valid).toBe(false);
    expect(parseBackupJson(JSON.stringify({ schemaVersion: 99, app: 'other' })).valid).toBe(false);
  });

  it('builds a compact tutor error summary containing only missed attempts', () => {
    const summary = buildTutorErrorSummary([
      { lessonId: '01a', exerciseId: '01a-1', variantId: 'base', seed: 0, timestamp: 1, answer: 5, correct: true, hintsUsed: 0 },
      { lessonId: '01a', exerciseId: '01a-2', variantId: 'base', seed: 0, timestamp: 2, answer: 5, correct: false, hintsUsed: 0, misconceptionId: 'sign-reversed' },
    ]);
    expect(summary).toContain('01a-2');
    expect(summary).toContain('sign-reversed');
    expect(summary).not.toContain('01a-1');
  });
});
