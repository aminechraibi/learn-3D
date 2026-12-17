import type { FormulaStep, Locale } from '../domain/types';
import { translate } from '../content/translations';
import { MathFormula } from './MathFormula';

interface FormulaStepsProps {
  steps: FormulaStep[];
  activeHighlight: string | null;
  onHighlightChange?: (key: string | null) => void;
  locale?: Locale;
}

export function FormulaSteps({ steps, activeHighlight, onHighlightChange, locale = 'fr' }: FormulaStepsProps) {
  return (
    <ol className="space-y-2.5 list-none p-0 m-0">
      {steps.map((step, index) => {
        const isHighlighted = Boolean(step.highlightKey && activeHighlight === step.highlightKey);
        const interactive = Boolean(step.highlightKey && onHighlightChange);

        return (
          <li key={step.id}>
            <div
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-pressed={interactive ? isHighlighted : undefined}
              onClick={
                interactive
                  ? () => onHighlightChange?.(isHighlighted ? null : (step.highlightKey ?? null))
                  : undefined
              }
              onKeyDown={
                interactive
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onHighlightChange?.(isHighlighted ? null : (step.highlightKey ?? null));
                      }
                    }
                  : undefined
              }
              className={`rounded-xl border p-3.5 transition-colors ${
                isHighlighted
                  ? 'border-[var(--l3d-accent)] bg-[var(--l3d-accent-soft)]'
                  : 'border-[var(--l3d-border)] bg-[var(--l3d-surface)]'
              } ${interactive ? 'cursor-pointer hover:border-[var(--l3d-primary)]' : ''}`}
            >
              <div className="flex items-baseline justify-between gap-2 text-xs text-[var(--l3d-ink-muted)] mb-1">
                <span className="font-semibold text-[var(--l3d-ink-secondary)]">
                  {index + 1}. {step.label}
                </span>
                {interactive && (
                  <span className="shrink-0">
                    {isHighlighted ? translate(locale, 'formulaHighlighted') : translate(locale, 'formulaTapHighlight')}
                  </span>
                )}
              </div>
              <p className="text-sm text-[var(--l3d-ink-secondary)] m-0 mb-2">{step.plain}</p>
              <div className="rounded-lg bg-[var(--l3d-bg)] px-3 py-2 border border-[var(--l3d-border)]">
                <MathFormula latex={step.latex} fallback={step.fallback} display />
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
