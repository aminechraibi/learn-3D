import type { AttemptRecord, BackupPayload } from '../domain/types';
import { backupPayloadSchema } from '../content/schemas';
import { db, defaultPreferences, isQuotaError, Learn3DDatabase } from './database';

export { db, defaultPreferences, isQuotaError, Learn3DDatabase };

export async function exportBackup(database: Learn3DDatabase = db): Promise<BackupPayload> {
  const [lessonProgress, rawAttempts, reviewQueue, projectSnapshots, notes, pref] = await Promise.all([
    database.lessonProgress.toArray(),
    database.attempts.toArray(),
    database.reviewQueue.toArray(),
    database.projectSnapshots.toArray(),
    database.notes.toArray(),
    database.preferences.get('user'),
  ]);

  const attempts = rawAttempts.map(({ id: _id, ...rest }) => rest);
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    app: 'learn-3d',
    lessonProgress,
    attempts,
    reviewQueue,
    projectSnapshots,
    notes,
    preferences: pref ?? null,
  };
}

export interface BackupPreview {
  valid: true;
  payload: BackupPayload;
  counts: {
    lessons: number;
    practiced: number;
    mastered: number;
    attempts: number;
    reviews: number;
    projects: number;
    notes: number;
  };
}

export interface BackupParseError {
  valid: false;
  error: string;
}

export function parseBackupJson(raw: string): BackupPreview | BackupParseError {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    return { valid: false, error: 'The selected file is not valid JSON.' };
  }

  const check = backupPayloadSchema.safeParse(parsedJson);
  if (!check.success) {
    const first = check.error.issues[0];
    return {
      valid: false,
      error: `Backup schema mismatch${first ? ` at ${first.path.join('.') || 'root'}: ${first.message}` : ''}.`,
    };
  }

  const payload = check.data as BackupPayload;
  return {
    valid: true,
    payload,
    counts: {
      lessons: payload.lessonProgress.length,
      practiced: payload.lessonProgress.filter((p) => p.practiced).length,
      mastered: payload.lessonProgress.filter((p) => p.mastered).length,
      attempts: payload.attempts.length,
      reviews: payload.reviewQueue.length,
      projects: payload.projectSnapshots.length,
      notes: payload.notes.length,
    },
  };
}

export async function restoreBackup(
  payload: BackupPayload,
  mode: 'merge' | 'replace',
  database: Learn3DDatabase = db,
): Promise<{ safetyBackup: BackupPayload | null }> {
  let safetyBackup: BackupPayload | null = null;
  if (mode === 'replace') {
    safetyBackup = await exportBackup(database);
  }

  await database.transaction(
    'rw',
    [
      database.lessonProgress,
      database.attempts,
      database.reviewQueue,
      database.projectSnapshots,
      database.notes,
      database.preferences,
    ],
    async () => {
      if (mode === 'replace') {
        await Promise.all([
          database.lessonProgress.clear(),
          database.attempts.clear(),
          database.reviewQueue.clear(),
          database.projectSnapshots.clear(),
          database.notes.clear(),
          database.preferences.clear(),
        ]);
      }

      if (mode === 'merge') {
        for (const incoming of payload.lessonProgress) {
          const current = await database.lessonProgress.get(incoming.lessonId);
          if (!current) {
            await database.lessonProgress.put(incoming);
          } else {
            const completed = Array.from(
              new Set([...current.completedExerciseIds, ...incoming.completedExerciseIds]),
            );
            const independent = Array.from(
              new Set([...current.independentVariantKeys, ...incoming.independentVariantKeys]),
            );
            await database.lessonProgress.put({
              ...(incoming.updatedAt >= current.updatedAt ? incoming : current),
              predictionDone: current.predictionDone || incoming.predictionDone,
              completedExerciseIds: completed,
              independentVariantKeys: independent,
              practiced: current.practiced || incoming.practiced,
              mastered: current.mastered || incoming.mastered,
              updatedAt: Math.max(current.updatedAt, incoming.updatedAt),
            });
          }
        }
        for (const rev of payload.reviewQueue) {
          const current = await database.reviewQueue.get(rev.id);
          if (!current || rev.lastReviewedAt > current.lastReviewedAt) {
            await database.reviewQueue.put(rev);
          }
        }
        for (const snap of payload.projectSnapshots) {
          const current = await database.projectSnapshots.get(snap.projectId);
          if (!current || snap.updatedAt > current.updatedAt) {
            await database.projectSnapshots.put(snap);
          }
        }
        for (const note of payload.notes) {
          const current = await database.notes.get(note.lessonId);
          if (!current || note.updatedAt > current.updatedAt) {
            await database.notes.put(note);
          }
        }
        if (payload.attempts.length > 0) {
          await database.attempts.bulkAdd(payload.attempts);
        }
        if (payload.preferences) {
          await database.preferences.put(payload.preferences);
        }
      } else {
        if (payload.lessonProgress.length) await database.lessonProgress.bulkPut(payload.lessonProgress);
        if (payload.attempts.length) await database.attempts.bulkAdd(payload.attempts);
        if (payload.reviewQueue.length) await database.reviewQueue.bulkPut(payload.reviewQueue);
        if (payload.projectSnapshots.length) await database.projectSnapshots.bulkPut(payload.projectSnapshots);
        if (payload.notes.length) await database.notes.bulkPut(payload.notes);
        if (payload.preferences) await database.preferences.put(payload.preferences);
      }
    },
  );

  return { safetyBackup };
}

export function buildTutorErrorSummary(attempts: AttemptRecord[]): string {
  const missed = attempts
    .filter((a) => !a.correct)
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 10);

  if (missed.length === 0) {
    return 'Learn 3D error summary: no recent missed attempts recorded.';
  }

  const lines = [
    'Learn 3D compact error summary (no personal data):',
    ...missed.map(
      (a) =>
        `- ${a.lessonId} / ${a.exerciseId} (${a.variantId}, seed ${a.seed}): answer=${JSON.stringify(a.answer)}, hints=${a.hintsUsed}${a.misconceptionId ? `, tag=${a.misconceptionId}` : ''}`,
    ),
  ];
  return lines.join('\n');
}

export function triggerJsonDownload(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
