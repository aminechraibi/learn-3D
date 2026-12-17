import type { CodeSnippet, ControlSpec, FormulaStep, LabId, Locale, Params, RenderMode } from '../domain/types';

export interface LabProps {
  params: Params;
  onChange: (patch: Params, commit?: boolean) => void;
  highlightKey: string | null;
  locale: Locale;
  renderMode: RenderMode;
  reducedMotion: boolean;
  onToggleRenderMode?: () => void;
  /** Optional matrix or extra scene description */
  lessonId?: string;
}

export interface LabDefinition {
  id: LabId;
  chapterId: number;
  title: string;
  shortDescription: string;
  usesWebGL: boolean;
  defaults: Params;
  getControls: (params: Params, lessonId?: string) => ControlSpec[];
  getFormulas: (params: Params, lessonId?: string) => FormulaStep[];
  getCode: (params: Params, lessonId?: string) => string;
  getSnippets: (lessonId?: string) => CodeSnippet[];
  getSummary: (params: Params, lessonId?: string) => string;
}
