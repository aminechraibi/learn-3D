import { useState } from 'react';
import { CheckCircle2, Eye, HelpCircle } from 'lucide-react';
import type { Locale, PredictionPrompt } from '../domain/types';
import { translate } from '../content/translations';

interface PredictCardProps {
  prediction: PredictionPrompt;
  done: boolean;
  onComplete: () => void;
  locale: Locale;
}

export function PredictCard({ prediction, done, onComplete, locale }: PredictCardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);

  if (done && !selectedId && !revealed) {
    return null;
  }

  const chosen = prediction.options.find((o) => o.id === selectedId);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setRevealed(true);
    onComplete();
  };

  const handleShowMe = () => {
    setRevealed(true);
    onComplete();
  };

  return (
    <section
      aria-label={t('predictHeading')}
      className="rounded-xl border border-[var(--l3d-border-strong)] bg-[var(--l3d-primary-soft)] p-4 space-y-3"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--l3d-primary-text)]">
          <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('predictHeading')}</span>
        </div>
        <p className="text-base font-semibold text-[var(--l3d-ink)] m-0">{prediction.question}</p>
        {!revealed && (
          <p className="text-sm text-[var(--l3d-ink-secondary)] m-0">{t('predictSubtitle')}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2">
        {prediction.options.map((opt) => {
          const isSelected = selectedId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelect(opt.id)}
              aria-pressed={isSelected}
              className={`min-h-[48px] text-start px-3.5 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                isSelected
                  ? opt.correct
                    ? 'border-[var(--l3d-success)] bg-[var(--l3d-success-soft)] text-[var(--l3d-ink)]'
                    : 'border-[var(--l3d-warning)] bg-[var(--l3d-warning-soft)] text-[var(--l3d-ink)]'
                  : 'border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-[var(--l3d-ink)] hover:border-[var(--l3d-primary)]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {!revealed ? (
        <button
          type="button"
          onClick={handleShowMe}
          className="min-h-[48px] px-3.5 rounded-lg text-sm font-semibold text-[var(--l3d-primary-text)] hover:bg-[var(--l3d-surface)] inline-flex items-center gap-2 transition-colors"
        >
          <Eye className="w-4 h-4" aria-hidden="true" />
          <span>{t('showMe')}</span>
        </button>
      ) : (
        <div className="rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-3 text-sm text-[var(--l3d-ink)] space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-[var(--l3d-success)]">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{chosen ? (chosen.correct ? t('predictRight') : t('predictTry')) : t('predictNowTry')}</span>
          </div>
          <p className="m-0 text-[var(--l3d-ink-secondary)]">
            {chosen ? chosen.feedback : prediction.revealText}
          </p>
        </div>
      )}
    </section>
  );
}
