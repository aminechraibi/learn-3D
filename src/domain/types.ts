export type Locale = 'en' | 'fr' | 'ar';
export type ThemePreference = 'system' | 'light' | 'dark';
export type RenderMode = 'auto' | 'wireframe';

export type Params = Record<string, number | boolean | string>;
export type Answer = number | number[] | string | boolean;

export type ExerciseKind = 'number' | 'vector' | 'choice' | 'scene' | 'ordering';
export type ExerciseRole = 'guided' | 'independent' | 'transfer';

export interface ExerciseChoice {
  value: string;
  label: string;
  latex?: string;
}

export interface ExerciseVariant {
  id: string;
  seed: number;
  prompt: string;
  sceneSetup?: Params;
  inputs: Params;
  expected: Answer;
  unit?: string;
  choices?: ExerciseChoice[];
  solution: string[];
  hints?: [string, string];
}

export interface Exercise {
  id: string;
  role: ExerciseRole;
  prompt: string;
  kind: ExerciseKind;
  graderId: string;
  inputs: Params;
  expected: Answer;
  sceneSetup?: Params;
  unit?: string;
  decimals?: number;
  labels?: string[];
  choices?: ExerciseChoice[];
  hints: [string, string];
  solution: string[];
  misconceptionIds: string[];
  variants?: ExerciseVariant[];
  prerequisiteSuggestion?: string;
}

export interface PredictionOption {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}

export interface PredictionPrompt {
  question: string;
  options: PredictionOption[];
  revealText: string;
}

export interface NotationItem {
  symbol: string;
  meaning: string;
  unit?: string;
}

export interface FormulaStep {
  id: string;
  label: string;
  plain: string;
  latex: string;
  fallback: string;
  highlightKey?: string;
}

export interface LessonPreset {
  id: string;
  label: string;
  params: Params;
}

export interface Lesson {
  id: string;
  chapterId: number;
  revision: number;
  title: string;
  subtitle: string;
  prerequisites: string[];
  objective: string;
  notation: NotationItem[];
  prediction: PredictionPrompt;
  labId: LabId;
  defaults: Params;
  presets: LessonPreset[];
  explanation: string[];
  deeperNote?: string;
  exercises: Exercise[];
  projectStep: string;
  nextLessonId?: string;
  prevLessonId?: string;
}

export type LabId =
  | 'number-line'
  | 'grid-2d'
  | 'xyz-space'
  | 'rectangle-diagonal'
  | 'unit-circle'
  | 'vector-2d'
  | 'orientation-3d'
  | 'matrix-grid'
  | 'transform-frame'
  | 'camera-frustum';

export type LessonStatus = 'playable' | 'planned';

export interface RoadmapLesson {
  id: string;
  title: string;
  status: LessonStatus;
}

export interface ChapterRoadmap {
  id: number;
  code: string;
  title: string;
  milestone: number;
  labTitle: string;
  labId?: LabId;
  projectTitle: string;
  projectCriterion: string;
  lessons: [RoadmapLesson, RoadmapLesson, RoadmapLesson];
}

export interface ExtensionTopic {
  id: string;
  title: string;
  summary: string;
}

export interface Lab {
  mount(host: HTMLElement, change: (p: Params) => void): void;
  update(p: Params): void;
  reset(): void;
  dispose(): void;
}

export interface ControlSpec {
  key: string;
  label: string;
  kind: 'number' | 'toggle' | 'select';
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  axis?: 'x' | 'y' | 'z';
  options?: { value: string; label: string }[];
  description?: string;
}

export interface CodeSnippet {
  id: string;
  label: string;
  description: string;
  params: Params;
}

export interface GradeResult {
  correct: boolean;
  summary: string;
  detail: string;
  firstIncorrectStep?: string;
  misconceptionId?: string;
  prerequisiteLessonId?: string;
  highlightKey?: string;
}

export interface LessonProgress {
  lessonId: string;
  revision: number;
  predictionDone: boolean;
  completedExerciseIds: string[];
  /** Variant keys ("exerciseId:variantId") answered correctly without hints */
  independentVariantKeys: string[];
  practiced: boolean;
  mastered: boolean;
  lastParams?: Params;
  updatedAt: number;
}

export interface AttemptRecord {
  id?: number;
  lessonId: string;
  exerciseId: string;
  variantId: string;
  seed: number;
  timestamp: number;
  answer: Answer;
  correct: boolean;
  hintsUsed: number;
  misconceptionId?: string;
}

export interface ReviewItem {
  id: string; // `${lessonId}:${exerciseId}`
  lessonId: string;
  exerciseId: string;
  intervalIndex: number; // indexes into [1, 3, 7, 14, 30]
  dueAt: number;
  lastReviewedAt: number;
  lastCorrect: boolean;
  errorCount: number;
  lastMisconceptionId?: string;
}

export interface ProjectSnapshot {
  projectId: string; // e.g. 'project-01'
  chapterId: number;
  params: Params;
  selfChecks: Record<string, boolean>;
  completed: boolean;
  updatedAt: number;
}

export interface NoteRecord {
  lessonId: string;
  text: string;
  updatedAt: number;
}

export interface PreferencesRecord {
  id: 'user';
  theme: ThemePreference;
  locale: Locale;
  reducedMotion: 'system' | 'reduce';
  renderMode: RenderMode;
  lastLessonId: string;
  codeFontSize: number;
  codeWrap: boolean;
  reviewIntervalsDays: number[];
  updatedAt: number;
}

export interface BackupPayload {
  schemaVersion: 1;
  exportedAt: string;
  app: 'learn-3d';
  lessonProgress: LessonProgress[];
  attempts: Omit<AttemptRecord, 'id'>[];
  reviewQueue: ReviewItem[];
  projectSnapshots: ProjectSnapshot[];
  notes: NoteRecord[];
  preferences: PreferencesRecord | null;
}

export interface ProjectCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface ProjectDefinition {
  id: string;
  chapterId: number;
  title: string;
  criterion: string;
  labId: LabId;
  defaults: Params;
  instructions: string[];
  selfReviewPrompts: { id: string; label: string }[];
  evaluate: (params: Params) => ProjectCheck[];
}
