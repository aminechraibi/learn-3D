import Dexie, { type EntityTable } from 'dexie';
import type {
  AttemptRecord,
  LessonProgress,
  NoteRecord,
  PreferencesRecord,
  ProjectSnapshot,
  ReviewItem,
} from '../domain/types';
import { DEFAULT_REVIEW_INTERVALS_DAYS } from '../domain/scheduler';

export class Learn3DDatabase extends Dexie {
  lessonProgress!: EntityTable<LessonProgress, 'lessonId'>;
  attempts!: EntityTable<AttemptRecord, 'id'>;
  reviewQueue!: EntityTable<ReviewItem, 'id'>;
  projectSnapshots!: EntityTable<ProjectSnapshot, 'projectId'>;
  notes!: EntityTable<NoteRecord, 'lessonId'>;
  preferences!: EntityTable<PreferencesRecord, 'id'>;

  constructor(name = 'learn-3d-db') {
    super(name);
    this.version(1).stores({
      lessonProgress: 'lessonId, practiced, mastered, updatedAt',
      attempts: '++id, lessonId, exerciseId, timestamp, correct',
      reviewQueue: 'id, lessonId, dueAt',
      projectSnapshots: 'projectId, chapterId, updatedAt',
      notes: 'lessonId, updatedAt',
      preferences: 'id',
    });
  }
}

export const db = new Learn3DDatabase();

export function defaultPreferences(): PreferencesRecord {
  return {
    id: 'user',
    theme: 'system',
    locale: 'fr',
    reducedMotion: 'system',
    renderMode: 'auto',
    lastLessonId: '01a',
    codeFontSize: 14,
    codeWrap: true,
    reviewIntervalsDays: [...DEFAULT_REVIEW_INTERVALS_DAYS],
    updatedAt: Date.now(),
  };
}

export function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const name = 'name' in err ? String((err as { name: unknown }).name) : '';
  return name === 'QuotaExceededError' || name === 'AbortError' || name === 'DatabaseClosedError';
}
