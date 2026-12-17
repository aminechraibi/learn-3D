import { useEffect, useId, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { clamp, isIncompleteNumberDraft, parseLocaleNumber, roundTo } from '../domain/math';
import type { Locale } from '../domain/types';
import { formatLocaleNumber, translate } from '../content/translations';

interface NumericStepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  onCommit?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  axis?: 'x' | 'y' | 'z';
  showSlider?: boolean;
  allowNegative?: boolean;
  clampInput?: boolean;
  locale?: Locale;
  decimals?: number;
  disabled?: boolean;
  description?: string;
  compact?: boolean;
}

function AxisGlyph({ axis }: { axis: 'x' | 'y' | 'z' }) {
  const color =
    axis === 'x'
      ? 'var(--l3d-axis-x)'
      : axis === 'y'
        ? 'var(--l3d-axis-y)'
        : 'var(--l3d-axis-z)';
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
      {axis === 'x' && <line x1="1" y1="8" x2="15" y2="8" stroke={color} strokeWidth="3" />}
      {axis === 'y' && (
        <line x1="1" y1="8" x2="15" y2="8" stroke={color} strokeWidth="3" strokeDasharray="4 2" />
      )}
      {axis === 'z' && (
        <line
          x1="1"
          y1="8"
          x2="15"
          y2="8"
          stroke={color}
          strokeWidth="3"
          strokeDasharray="1.5 2.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function NumericStepper({
  label,
  value,
  onChange,
  onCommit,
  min = -10,
  max = 10,
  step = 1,
  unit,
  axis,
  showSlider = true,
  allowNegative = min < 0,
  clampInput = true,
  locale = 'en',
  decimals = 3,
  disabled = false,
  description,
  compact = false,
}: NumericStepperProps) {
  const inputId = useId();
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState<string>(() => formatLocaleNumber(value, locale, decimals));
  const [invalidDraft, setInvalidDraft] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(formatLocaleNumber(value, locale, decimals));
      setInvalidDraft(false);
    }
  }, [value, locale, decimals, focused]);

  const precision = step < 1 ? Math.max(decimals, String(step).split('.')[1]?.length ?? 2) : decimals;

  const applyStepped = (delta: number) => {
    if (disabled) return;
    const rawNext = roundTo(value + delta, precision);
    const next = clampInput ? clamp(rawNext, min, max) : rawNext;
    onChange(next);
    onCommit?.(next);
    setDraft(formatLocaleNumber(next, locale, precision));
    setInvalidDraft(false);
  };

  const toggleSign = () => {
    if (disabled) return;
    if (focused && (draft.trim() === '' || draft.trim() === '-')) {
      setDraft(draft.trim() === '-' ? '' : '-');
      return;
    }
    const rawNext = roundTo(value === 0 ? 0 : -value, precision);
    if (value === 0) {
      // Allow preparing a negative entry on keyboards without a minus key
      setDraft(draft.startsWith('-') ? '0' : '-');
      return;
    }
    const next = clampInput ? clamp(rawNext, min, max) : rawNext;
    onChange(next);
    onCommit?.(next);
    setDraft(formatLocaleNumber(next, locale, precision));
    setInvalidDraft(false);
  };

  const handleTextChange = (raw: string) => {
    setDraft(raw);
    if (isIncompleteNumberDraft(raw)) {
      setInvalidDraft(false);
      return;
    }
    const parsed = parseLocaleNumber(raw);
    if (parsed === null) {
      setInvalidDraft(true);
      return;
    }
    setInvalidDraft(false);
    const next = clampInput ? clamp(parsed, min, max) : parsed;
    onChange(next);
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parseLocaleNumber(draft);
    if (parsed === null) {
      // Revert incomplete/invalid draft cleanly without corrupting state
      setDraft(formatLocaleNumber(value, locale, precision));
      setInvalidDraft(false);
      return;
    }
    const next = clampInput ? clamp(roundTo(parsed, precision), min, max) : roundTo(parsed, precision);
    onChange(next);
    onCommit?.(next);
    setDraft(formatLocaleNumber(next, locale, precision));
    setInvalidDraft(false);
  };

  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);

  return (
    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={inputId}
          className="flex items-center gap-2 text-sm font-semibold text-[var(--l3d-ink)] min-w-0"
        >
          {axis && <AxisGlyph axis={axis} />}
          <span className="truncate">{label}</span>
          {unit && <span className="font-normal text-[var(--l3d-ink-muted)] shrink-0">({unit})</span>}
        </label>
        <span className="text-sm font-mono tabular text-[var(--l3d-ink-secondary)] ltr-math shrink-0">
          {formatLocaleNumber(value, locale, precision)}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>

      {description && <p className="text-xs text-[var(--l3d-ink-muted)] m-0">{description}</p>}

      <div className="flex items-stretch gap-1.5" dir="ltr">
        <button
          type="button"
          disabled={disabled || (clampInput && value <= min)}
          onClick={() => applyStepped(-step)}
          aria-label={`${t('decrease')} ${label}`}
          className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-[var(--l3d-ink)] hover:bg-[var(--l3d-surface-subtle)] active:bg-[var(--l3d-primary-soft)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
        >
          <Minus className="w-5 h-5" aria-hidden="true" />
        </button>

        {allowNegative && (
          <button
            type="button"
            disabled={disabled}
            onClick={toggleSign}
            aria-label={`${t('signToggle')} (${label})`}
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-base font-semibold text-[var(--l3d-ink)] hover:bg-[var(--l3d-surface-subtle)] active:bg-[var(--l3d-primary-soft)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            ±
          </button>
        )}

        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          value={draft}
          aria-invalid={invalidDraft}
          onFocus={(e) => {
            setFocused(true);
            e.currentTarget.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
          }}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              applyStepped(step);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              applyStepped(-step);
            } else if (e.key === 'Enter') {
              e.currentTarget.blur();
            }
          }}
          className={`min-w-0 flex-1 min-h-[48px] px-3 rounded-lg border text-center font-mono text-base tabular bg-[var(--l3d-surface)] text-[var(--l3d-ink)] ${
            invalidDraft
              ? 'border-[var(--l3d-error)] bg-[var(--l3d-error-soft)]'
              : 'border-[var(--l3d-border)]'
          }`}
        />

        <button
          type="button"
          disabled={disabled || (clampInput && value >= max)}
          onClick={() => applyStepped(step)}
          aria-label={`${t('increase')} ${label}`}
          className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-[var(--l3d-ink)] hover:bg-[var(--l3d-surface-subtle)] active:bg-[var(--l3d-primary-soft)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {showSlider && (
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          value={clamp(value, min, max)}
          aria-label={label}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (Number.isFinite(n)) onChange(roundTo(n, precision));
          }}
          onPointerUp={() => onCommit?.(value)}
          onKeyUp={() => onCommit?.(value)}
          onBlur={() => onCommit?.(value)}
          className="l3d-slider"
        />
      )}
    </div>
  );
}
