import { z } from 'zod';
import type { ChapterRoadmap, Lesson } from '../domain/types';

export const paramValueSchema = z.union([z.number().finite(), z.boolean(), z.string()]);
export const paramsSchema = z.record(z.string(), paramValueSchema);
export const answerSchema = z.union([
  z.number().finite(),
  z.array(z.number().finite()).min(1).max(16),
  z.string(),
  z.boolean(),
]);

export const exerciseChoiceSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
  latex: z.string().optional(),
});

export const exerciseVariantSchema = z.object({
  id: z.string().min(1),
  seed: z.number().int(),
  prompt: z.string().min(1),
  sceneSetup: paramsSchema.optional(),
  inputs: paramsSchema,
  expected: answerSchema,
  unit: z.string().optional(),
  choices: z.array(exerciseChoiceSchema).optional(),
  solution: z.array(z.string().min(1)).min(1),
  hints: z.tuple([z.string().min(1), z.string().min(1)]).optional(),
});

export const exerciseSchema = z.object({
  id: z.string().min(1),
  role: z.enum(['guided', 'independent', 'transfer']),
  prompt: z.string().min(1),
  kind: z.enum(['number', 'vector', 'choice', 'scene', 'ordering']),
  graderId: z.string().min(1),
  inputs: paramsSchema,
  expected: answerSchema,
  sceneSetup: paramsSchema.optional(),
  unit: z.string().optional(),
  decimals: z.number().int().min(0).max(6).optional(),
  labels: z.array(z.string()).optional(),
  choices: z.array(exerciseChoiceSchema).optional(),
  hints: z.tuple([z.string().min(1), z.string().min(1)]),
  solution: z.array(z.string().min(1)).min(1),
  misconceptionIds: z.array(z.string()),
  variants: z.array(exerciseVariantSchema).optional(),
  prerequisiteSuggestion: z.string().optional(),
});

export const labIdSchema = z.enum([
  'number-line',
  'grid-2d',
  'xyz-space',
  'rectangle-diagonal',
  'unit-circle',
  'vector-2d',
  'orientation-3d',
  'matrix-grid',
  'transform-frame',
  'camera-frustum',
]);

export const lessonSchema = z.object({
  id: z.string().regex(/^\d{2}[abc]$/),
  chapterId: z.number().int().min(1).max(16),
  revision: z.number().int().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  prerequisites: z.array(z.string()),
  objective: z.string().min(1),
  notation: z.array(
    z.object({
      symbol: z.string().min(1),
      meaning: z.string().min(1),
      unit: z.string().optional(),
    }),
  ),
  prediction: z.object({
    question: z.string().min(1),
    options: z
      .array(
        z.object({
          id: z.string().min(1),
          label: z.string().min(1),
          correct: z.boolean(),
          feedback: z.string().min(1),
        }),
      )
      .min(2),
    revealText: z.string().min(1),
  }),
  labId: labIdSchema,
  defaults: paramsSchema,
  presets: z.array(
    z.object({
      id: z.string().min(1),
      label: z.string().min(1),
      params: paramsSchema,
    }),
  ),
  explanation: z.array(z.string().min(1)).min(1),
  deeperNote: z.string().optional(),
  exercises: z.array(exerciseSchema).min(3),
  projectStep: z.string().min(1),
  nextLessonId: z.string().optional(),
  prevLessonId: z.string().optional(),
});

export const lessonProgressSchema = z.object({
  lessonId: z.string().min(1),
  revision: z.number().int().min(1),
  predictionDone: z.boolean(),
  completedExerciseIds: z.array(z.string()),
  independentVariantKeys: z.array(z.string()),
  practiced: z.boolean(),
  mastered: z.boolean(),
  lastParams: paramsSchema.optional(),
  updatedAt: z.number().finite(),
});

export const attemptRecordSchema = z.object({
  lessonId: z.string().min(1),
  exerciseId: z.string().min(1),
  variantId: z.string().min(1),
  seed: z.number().int(),
  timestamp: z.number().finite(),
  answer: answerSchema,
  correct: z.boolean(),
  hintsUsed: z.number().int().min(0),
  misconceptionId: z.string().optional(),
});

export const reviewItemSchema = z.object({
  id: z.string().min(1),
  lessonId: z.string().min(1),
  exerciseId: z.string().min(1),
  intervalIndex: z.number().int().min(0),
  dueAt: z.number().finite(),
  lastReviewedAt: z.number().finite(),
  lastCorrect: z.boolean(),
  errorCount: z.number().int().min(0),
  lastMisconceptionId: z.string().optional(),
});

export const projectSnapshotSchema = z.object({
  projectId: z.string().min(1),
  chapterId: z.number().int().min(1).max(16),
  params: paramsSchema,
  selfChecks: z.record(z.string(), z.boolean()),
  completed: z.boolean(),
  updatedAt: z.number().finite(),
});

export const noteRecordSchema = z.object({
  lessonId: z.string().min(1),
  text: z.string(),
  updatedAt: z.number().finite(),
});

export const preferencesSchema = z.object({
  id: z.literal('user'),
  theme: z.enum(['system', 'light', 'dark']),
  locale: z.enum(['en', 'fr', 'ar']),
  reducedMotion: z.enum(['system', 'reduce']),
  renderMode: z.enum(['auto', 'wireframe']),
  lastLessonId: z.string().min(1),
  codeFontSize: z.number().int().min(12).max(24),
  codeWrap: z.boolean(),
  reviewIntervalsDays: z.array(z.number().int().min(1).max(365)).min(1),
  updatedAt: z.number().finite(),
});

export const backupPayloadSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string().min(1),
  app: z.literal('learn-3d'),
  lessonProgress: z.array(lessonProgressSchema),
  attempts: z.array(attemptRecordSchema),
  reviewQueue: z.array(reviewItemSchema),
  projectSnapshots: z.array(projectSnapshotSchema),
  notes: z.array(noteRecordSchema),
  preferences: preferencesSchema.nullable(),
});

export interface ContentValidationReport {
  errors: string[];
  publishedIds: string[];
  missingRoadmapIds: string[];
  totalExercises: number;
}

export function validateLessons(
  lessons: Lesson[],
  roadmap: ChapterRoadmap[],
  validLabIds: Set<string>,
): ContentValidationReport {
  const errors: string[] = [];
  const seenLessonIds = new Set<string>();
  const seenExerciseIds = new Set<string>();
  let totalExercises = 0;

  const roadmapIds = new Set(roadmap.flatMap((c) => c.lessons.map((l) => l.id)));

  for (const lesson of lessons) {
    const parsed = lessonSchema.safeParse(lesson);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(`Lesson ${lesson.id}: ${issue.path.join('.')} - ${issue.message}`);
      }
    }
    if (seenLessonIds.has(lesson.id)) {
      errors.push(`Duplicate lesson ID: ${lesson.id}`);
    }
    seenLessonIds.add(lesson.id);

    if (!roadmapIds.has(lesson.id)) {
      errors.push(`Lesson ${lesson.id} is not listed in roadmap`);
    }
    if (!validLabIds.has(lesson.labId)) {
      errors.push(`Lesson ${lesson.id} references unknown labId "${lesson.labId}"`);
    }

    const roles = new Set(lesson.exercises.map((e) => e.role));
    if (!roles.has('guided') || !roles.has('independent') || !roles.has('transfer')) {
      errors.push(`Lesson ${lesson.id} must include guided, independent, and transfer exercises`);
    }

    for (const ex of lesson.exercises) {
      totalExercises += 1;
      if (seenExerciseIds.has(ex.id)) {
        errors.push(`Duplicate exercise ID: ${ex.id}`);
      }
      seenExerciseIds.add(ex.id);
      if (ex.kind === 'vector') {
        if (!Array.isArray(ex.expected)) {
          errors.push(`Exercise ${ex.id}: vector exercise expected value must be an array`);
        } else if (ex.labels && ex.labels.length !== ex.expected.length) {
          errors.push(`Exercise ${ex.id}: labels length must match expected vector dimension`);
        }
      }
      if (ex.kind === 'choice' && (!ex.choices || ex.choices.length < 2)) {
        errors.push(`Exercise ${ex.id}: choice exercise must provide at least 2 options`);
      }
      if (ex.variants) {
        for (const v of ex.variants) {
          if (ex.kind === 'vector' && Array.isArray(ex.expected) && Array.isArray(v.expected)) {
            if (v.expected.length !== ex.expected.length) {
              errors.push(`Exercise ${ex.id} variant ${v.id}: dimension mismatch`);
            }
          }
        }
      }
    }
  }

  // Detect prerequisite cycles using 3-color DFS
  const byId = new Map(lessons.map((l) => [l.id, l]));
  const color = new Map<string, 0 | 1 | 2>();
  const visit = (id: string, stack: string[]) => {
    color.set(id, 1);
    const node = byId.get(id);
    if (node) {
      for (const pre of node.prerequisites) {
        if (!roadmapIds.has(pre)) {
          errors.push(`Lesson ${id} lists unknown prerequisite ${pre}`);
          continue;
        }
        const c = color.get(pre) ?? 0;
        if (c === 1) {
          errors.push(`Prerequisite cycle detected: ${[...stack, pre].join(' -> ')}`);
        } else if (c === 0) {
          visit(pre, [...stack, pre]);
        }
      }
    }
    color.set(id, 2);
  };
  for (const lesson of lessons) {
    if ((color.get(lesson.id) ?? 0) === 0) {
      visit(lesson.id, [lesson.id]);
    }
  }

  // Check roadmap status truthfulness
  for (const ch of roadmap) {
    for (const rl of ch.lessons) {
      if (rl.status === 'playable' && !seenLessonIds.has(rl.id)) {
        errors.push(`Roadmap marks ${rl.id} as playable, but no lesson pack is published`);
      }
    }
  }

  const missingRoadmapIds = Array.from(roadmapIds).filter((id) => !seenLessonIds.has(id));
  return {
    errors,
    publishedIds: Array.from(seenLessonIds),
    missingRoadmapIds,
    totalExercises,
  };
}
