import type {
  ChapterRoadmap,
  CodeSnippet,
  ControlSpec,
  Exercise,
  ExtensionTopic,
  FormulaStep,
  Lesson,
  Locale,
  Params,
  ProjectDefinition,
  RoadmapLesson,
} from '../domain/types';
import type { LabDefinition } from '../labs/types';
import { EXTENSIONS, findRoadmapLesson, ROADMAP } from './roadmap';
import { EXTENSIONS_FR, ROADMAP_FR } from './fr/roadmapFr';
import { LESSONS_FR_1 } from './fr/lessonsFr1';
import { LESSONS_FR_2 } from './fr/lessonsFr2';
import { LABS_FR, PROJECTS_FR } from './fr/labsProjectsFr';

export interface ExerciseVariantTranslation {
  prompt?: string;
  unit?: string;
  choices?: Record<string, string>;
  hints?: [string, string];
  solution?: string[];
}

export interface ExerciseTranslation {
  prompt?: string;
  unit?: string;
  choices?: Record<string, string>;
  hints?: [string, string];
  solution?: string[];
  variants?: Record<string, ExerciseVariantTranslation>;
}

export interface LessonTranslation {
  title: string;
  subtitle: string;
  objective: string;
  notation: { meaning: string; unit?: string }[];
  prediction: {
    question: string;
    options: Record<string, { label: string; feedback: string }>;
    revealText: string;
  };
  presets: Record<string, string>;
  explanation: string[];
  deeperNote?: string;
  exercises: Record<string, ExerciseTranslation>;
  projectStep: string;
}

export const LESSONS_FR: Record<string, LessonTranslation> = {
  ...LESSONS_FR_1,
  ...LESSONS_FR_2,
};

function applyExerciseTranslation(ex: Exercise, tr?: ExerciseTranslation): Exercise {
  if (!tr) return ex;
  return {
    ...ex,
    prompt: tr.prompt ?? ex.prompt,
    unit: tr.unit ?? ex.unit,
    choices: ex.choices
      ? ex.choices.map((c) => (tr.choices?.[c.value] ? { ...c, label: tr.choices[c.value] } : c))
      : undefined,
    hints: tr.hints ?? ex.hints,
    solution: tr.solution ?? ex.solution,
    variants: ex.variants
      ? ex.variants.map((v) => {
          const vt = tr.variants?.[v.id];
          if (!vt) return v;
          return {
            ...v,
            prompt: vt.prompt ?? v.prompt,
            unit: vt.unit ?? v.unit,
            choices: v.choices
              ? v.choices.map((c) => (vt.choices?.[c.value] ? { ...c, label: vt.choices[c.value] } : c))
              : undefined,
            hints: vt.hints ?? v.hints,
            solution: vt.solution ?? v.solution,
          };
        })
      : undefined,
  };
}

/**
 * Overlays easy-French prose onto a lesson without altering any IDs, math inputs,
 * expected answers, scene presets, or grader keys.
 */
export function localizeLesson(lesson: Lesson, locale: Locale): Lesson {
  if (locale !== 'fr') return lesson;
  const tr = LESSONS_FR[lesson.id];
  if (!tr) return lesson;

  return {
    ...lesson,
    title: tr.title,
    subtitle: tr.subtitle,
    objective: tr.objective,
    notation: lesson.notation.map((item, idx) => {
      const nt = tr.notation[idx];
      if (!nt) return item;
      return {
        ...item,
        meaning: nt.meaning,
        unit: nt.unit ?? item.unit,
      };
    }),
    prediction: {
      question: tr.prediction.question,
      revealText: tr.prediction.revealText,
      options: lesson.prediction.options.map((opt) => {
        const ot = tr.prediction.options[opt.id];
        if (!ot) return opt;
        return { ...opt, label: ot.label, feedback: ot.feedback };
      }),
    },
    presets: lesson.presets.map((p) => (tr.presets[p.id] ? { ...p, label: tr.presets[p.id] } : p)),
    explanation: tr.explanation,
    deeperNote: tr.deeperNote ?? lesson.deeperNote,
    exercises: lesson.exercises.map((ex) => applyExerciseTranslation(ex, tr.exercises[ex.id])),
    projectStep: tr.projectStep,
  };
}

export function localizeRoadmap(locale: Locale): ChapterRoadmap[] {
  if (locale !== 'fr') return ROADMAP;
  return ROADMAP.map((ch) => {
    const tr = ROADMAP_FR[ch.id];
    if (!tr) return ch;
    const lessons = ch.lessons.map((l) => ({
      ...l,
      title: tr.lessons[l.id] ?? l.title,
    })) as [RoadmapLesson, RoadmapLesson, RoadmapLesson];
    return {
      ...ch,
      title: tr.title,
      labTitle: tr.labTitle,
      projectTitle: tr.projectTitle,
      projectCriterion: tr.projectCriterion,
      lessons,
    };
  });
}

export function localizeExtensions(locale: Locale): ExtensionTopic[] {
  if (locale !== 'fr') return EXTENSIONS;
  return EXTENSIONS.map((ext) => {
    const tr = EXTENSIONS_FR[ext.id];
    return tr ? { ...ext, title: tr.title, summary: tr.summary } : ext;
  });
}

export function findLocalizedRoadmapLesson(id: string, locale: Locale) {
  const found = findRoadmapLesson(id);
  if (!found || locale !== 'fr') return found;
  const chTr = ROADMAP_FR[found.chapter.id];
  if (!chTr) return found;
  return {
    lesson: { ...found.lesson, title: chTr.lessons[found.lesson.id] ?? found.lesson.title },
    chapter: {
      ...found.chapter,
      title: chTr.title,
      labTitle: chTr.labTitle,
      projectTitle: chTr.projectTitle,
      projectCriterion: chTr.projectCriterion,
    },
  };
}

export function localizeProject(project: ProjectDefinition, locale: Locale): ProjectDefinition {
  if (locale !== 'fr') return project;
  const tr = PROJECTS_FR[project.id];
  if (!tr) return project;
  return {
    ...project,
    title: tr.title,
    criterion: tr.criterion,
    instructions: tr.instructions,
    selfReviewPrompts: project.selfReviewPrompts.map((sr) =>
      tr.selfReviewPrompts[sr.id] ? { ...sr, label: tr.selfReviewPrompts[sr.id] } : sr,
    ),
    evaluate: (params: Params) => project.evaluate(params).map((c) => tr.translateCheck(c, params)),
  };
}

export interface LocalizedLabView {
  title: string;
  shortDescription: string;
  controls: ControlSpec[];
  formulas: FormulaStep[];
  code: string;
  snippets: CodeSnippet[];
  summary: string;
}

export function localizeLabMeta(def: LabDefinition, locale: Locale): { title: string; shortDescription: string } {
  if (locale !== 'fr') return { title: def.title, shortDescription: def.shortDescription };
  const tr = LABS_FR[def.id];
  return tr ? { title: tr.title, shortDescription: tr.shortDescription } : { title: def.title, shortDescription: def.shortDescription };
}

export function localizeLab(def: LabDefinition, params: Params, locale: Locale, lessonId?: string): LocalizedLabView {
  const baseControls = def.getControls(params, lessonId);
  const baseFormulas = def.getFormulas(params, lessonId);
  const baseSnippets = def.getSnippets(lessonId);
  const code = def.getCode(params, lessonId);

  if (locale !== 'fr') {
    return {
      title: def.title,
      shortDescription: def.shortDescription,
      controls: baseControls,
      formulas: baseFormulas,
      code,
      snippets: baseSnippets,
      summary: def.getSummary(params, lessonId),
    };
  }

  const tr = LABS_FR[def.id];
  if (!tr) {
    return {
      title: def.title,
      shortDescription: def.shortDescription,
      controls: baseControls,
      formulas: baseFormulas,
      code,
      snippets: baseSnippets,
      summary: def.getSummary(params, lessonId),
    };
  }

  const controls = baseControls.map((ctrl) => {
    const ct = tr.controls?.[ctrl.key];
    if (!ct) return ctrl;
    return {
      ...ctrl,
      label: ct.label,
      unit: ct.unit ?? ctrl.unit,
      options: ctrl.options
        ? ctrl.options.map((o) => (ct.options?.[o.value] ? { ...o, label: ct.options[o.value] } : o))
        : undefined,
    };
  });

  const formulas = baseFormulas.map((f) => {
    const ft = tr.formulas?.[f.id];
    if (!ft) return f;
    return {
      ...f,
      label: ft.label,
      plain: typeof ft.plain === 'function' ? ft.plain(params) : ft.plain,
      latex: ft.latex ? ft.latex(params, f.latex) : f.latex,
      fallback: ft.fallback ? ft.fallback(params, f.fallback) : f.fallback,
    };
  });

  const snippets = baseSnippets.map((s) => {
    const st = tr.snippets?.[s.id];
    return st ? { ...s, label: st.label, description: st.description } : s;
  });

  return {
    title: tr.title,
    shortDescription: tr.shortDescription,
    controls,
    formulas,
    code,
    snippets,
    summary: tr.summary(params),
  };
}
