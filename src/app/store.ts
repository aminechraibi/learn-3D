import { create } from 'zustand';
import type {
  Answer,
  AttemptRecord,
  Exercise,
  Lesson,
  LessonProgress,
  NoteRecord,
  Params,
  PreferencesRecord,
  ProjectSnapshot,
  ReviewItem,
} from '../domain/types';
import {
  applyAttemptToProgress,
  createEmptyProgress,
  scheduleReview,
} from '../domain/scheduler';
import { db, defaultPreferences, isQuotaError } from '../storage/database';
import {
  applyDocumentLocale,
  applyDocumentTheme,
  getBootLocale,
  hasExplicitLocale,
  markLocaleExplicit,
} from './theme';

interface AppState {
  hydrated: boolean;
  storageWarning: string | null;
  preferences: PreferencesRecord;
  progressByLesson: Record<string, LessonProgress>;
  reviewQueue: ReviewItem[];
  recentAttempts: AttemptRecord[];
  projectSnapshots: Record<string, ProjectSnapshot>;
  notesByLesson: Record<string, NoteRecord>;

  hydrate: () => Promise<void>;
  clearStorageWarning: () => void;
  updatePreferences: (patch: Partial<Omit<PreferencesRecord, 'id'>>) => Promise<void>;
  setLastLessonId: (lessonId: string) => Promise<void>;
  markPredictionDone: (lesson: Lesson) => Promise<void>;
  saveLessonParams: (lesson: Lesson, params: Params) => Promise<void>;
  recordAttempt: (args: {
    lesson: Lesson;
    exercise: Exercise;
    variantId: string;
    seed: number;
    answer: Answer;
    correct: boolean;
    hintsUsed: number;
    misconceptionId?: string;
  }) => Promise<void>;
  saveNote: (lessonId: string, text: string) => Promise<void>;
  saveProjectSnapshot: (snapshot: Omit<ProjectSnapshot, 'updatedAt'>) => Promise<void>;
  resetAllProgress: () => Promise<void>;
}

const initialPrefs: PreferencesRecord = {
  ...defaultPreferences(),
  theme: 'light',
  locale: getBootLocale(),
};

export const useAppStore = create<AppState>((set, get) => {
  const handleErr = (err: unknown) => {
    if (isQuotaError(err)) {
      set({ storageWarning: 'quota' });
    }
  };

  return {
    hydrated: false,
    storageWarning: null,
    preferences: initialPrefs,
    progressByLesson: {},
    reviewQueue: [],
    recentAttempts: [],
    projectSnapshots: {},
    notesByLesson: {},

    clearStorageWarning: () => set({ storageWarning: null }),

    hydrate: async () => {
      try {
        const [progressList, reviews, attempts, snapshots, notes, pref] = await Promise.all([
          db.lessonProgress.toArray(),
          db.reviewQueue.orderBy('dueAt').toArray(),
          db.attempts.orderBy('timestamp').reverse().limit(100).toArray(),
          db.projectSnapshots.toArray(),
          db.notes.toArray(),
          db.preferences.get('user'),
        ]);

        const preferences: PreferencesRecord = pref
          ? { ...pref, locale: hasExplicitLocale() ? pref.locale : 'fr' }
          : { ...defaultPreferences(), theme: 'light', locale: getBootLocale() };
        applyDocumentTheme(preferences.theme);
        applyDocumentLocale(preferences.locale);

        const progressByLesson: Record<string, LessonProgress> = {};
        for (const p of progressList) progressByLesson[p.lessonId] = p;

        const projectSnapshots: Record<string, ProjectSnapshot> = {};
        for (const s of snapshots) projectSnapshots[s.projectId] = s;

        const notesByLesson: Record<string, NoteRecord> = {};
        for (const n of notes) notesByLesson[n.lessonId] = n;

        set({
          hydrated: true,
          preferences,
          progressByLesson,
          reviewQueue: reviews,
          recentAttempts: attempts,
          projectSnapshots,
          notesByLesson,
        });
      } catch (err) {
        handleErr(err);
        set({ hydrated: true });
      }
    },

    updatePreferences: async (patch) => {
      const next: PreferencesRecord = {
        ...get().preferences,
        ...patch,
        id: 'user',
        updatedAt: Date.now(),
      };
      set({ preferences: next });
      if (patch.theme !== undefined) applyDocumentTheme(next.theme);
      if (patch.locale !== undefined) {
        markLocaleExplicit();
        applyDocumentLocale(next.locale);
      }
      try {
        await db.preferences.put(next);
      } catch (err) {
        handleErr(err);
      }
    },

    setLastLessonId: async (lessonId) => {
      if (get().preferences.lastLessonId === lessonId) return;
      await get().updatePreferences({ lastLessonId: lessonId });
    },

    markPredictionDone: async (lesson) => {
      const current = get().progressByLesson[lesson.id] ?? createEmptyProgress(lesson);
      if (current.predictionDone) return;
      const updated: LessonProgress = {
        ...current,
        predictionDone: true,
        updatedAt: Date.now(),
      };
      set((s) => ({
        progressByLesson: { ...s.progressByLesson, [lesson.id]: updated },
      }));
      try {
        await db.lessonProgress.put(updated);
      } catch (err) {
        handleErr(err);
      }
    },

    saveLessonParams: async (lesson, params) => {
      const current = get().progressByLesson[lesson.id] ?? createEmptyProgress(lesson);
      const updated: LessonProgress = {
        ...current,
        lastParams: { ...params },
        updatedAt: Date.now(),
      };
      set((s) => ({
        progressByLesson: { ...s.progressByLesson, [lesson.id]: updated },
      }));
      try {
        await db.lessonProgress.put(updated);
      } catch (err) {
        handleErr(err);
      }
    },

    recordAttempt: async ({ lesson, exercise, variantId, seed, answer, correct, hintsUsed, misconceptionId }) => {
      const now = Date.now();
      const attempt: AttemptRecord = {
        lessonId: lesson.id,
        exerciseId: exercise.id,
        variantId,
        seed,
        timestamp: now,
        answer,
        correct,
        hintsUsed,
        misconceptionId,
      };

      const existingProgress = get().progressByLesson[lesson.id] ?? createEmptyProgress(lesson, now);
      const updatedProgress = applyAttemptToProgress(
        existingProgress,
        lesson,
        exercise,
        variantId,
        correct,
        hintsUsed,
        now,
      );

      const reviewId = `${lesson.id}:${exercise.id}`;
      const existingReview = get().reviewQueue.find((r) => r.id === reviewId);
      const updatedReview = scheduleReview(
        existingReview,
        lesson.id,
        exercise.id,
        correct,
        hintsUsed,
        misconceptionId,
        get().preferences.reviewIntervalsDays,
        now,
      );

      set((s) => {
        const nextQueue = [...s.reviewQueue.filter((r) => r.id !== reviewId), updatedReview].sort(
          (a, b) => a.dueAt - b.dueAt,
        );
        return {
          progressByLesson: { ...s.progressByLesson, [lesson.id]: updatedProgress },
          reviewQueue: nextQueue,
          recentAttempts: [attempt, ...s.recentAttempts].slice(0, 100),
        };
      });

      try {
        await db.transaction('rw', [db.attempts, db.lessonProgress, db.reviewQueue], async () => {
          await db.attempts.add(attempt);
          await db.lessonProgress.put(updatedProgress);
          await db.reviewQueue.put(updatedReview);
        });
      } catch (err) {
        handleErr(err);
      }
    },

    saveNote: async (lessonId, text) => {
      const record: NoteRecord = { lessonId, text, updatedAt: Date.now() };
      set((s) => ({
        notesByLesson: { ...s.notesByLesson, [lessonId]: record },
      }));
      try {
        await db.notes.put(record);
      } catch (err) {
        handleErr(err);
      }
    },

    saveProjectSnapshot: async (snapshot) => {
      const record: ProjectSnapshot = { ...snapshot, updatedAt: Date.now() };
      set((s) => ({
        projectSnapshots: { ...s.projectSnapshots, [snapshot.projectId]: record },
      }));
      try {
        await db.projectSnapshots.put(record);
      } catch (err) {
        handleErr(err);
      }
    },

    resetAllProgress: async () => {
      const prefs: PreferencesRecord = {
        ...get().preferences,
        lastLessonId: '01a',
        updatedAt: Date.now(),
      };
      set({
        progressByLesson: {},
        reviewQueue: [],
        recentAttempts: [],
        projectSnapshots: {},
        notesByLesson: {},
        preferences: prefs,
      });
      try {
        await db.transaction(
          'rw',
          [db.lessonProgress, db.attempts, db.reviewQueue, db.projectSnapshots, db.notes, db.preferences],
          async () => {
            await Promise.all([
              db.lessonProgress.clear(),
              db.attempts.clear(),
              db.reviewQueue.clear(),
              db.projectSnapshots.clear(),
              db.notes.clear(),
            ]);
            await db.preferences.put(prefs);
          },
        );
      } catch (err) {
        handleErr(err);
      }
    },
  };
});
