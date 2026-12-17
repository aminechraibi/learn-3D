import { useState } from 'react';
import { Check, Copy, WrapText } from 'lucide-react';
import type { CodeSnippet, ControlSpec, Locale, Params } from '../domain/types';
import { translate } from '../content/translations';
import { NumericStepper } from './NumericStepper';

interface CodeViewProps {
  code: string;
  title?: string;
  controls: ControlSpec[];
  params: Params;
  onChangeParams: (patch: Params, commit?: boolean) => void;
  snippets: CodeSnippet[];
  fontSize: number;
  wrap: boolean;
  onFontSizeChange: (size: number) => void;
  onWrapChange: (wrap: boolean) => void;
  locale: Locale;
}

export function CodeView({
  code,
  title,
  controls,
  params,
  onChangeParams,
  snippets,
  fontSize,
  wrap,
  onFontSizeChange,
  onWrapChange,
  locale,
}: CodeViewProps) {
  const [copied, setCopied] = useState(false);
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be blocked in restricted iframes
      setCopied(false);
    }
  };

  const lines = code.split('\n');
  const numericControls = controls.filter((c) => c.kind === 'number').slice(0, 4);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-[var(--l3d-ink)] m-0">{title ?? t('codeDefaultTitle')}</h3>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onFontSizeChange(Math.max(12, fontSize - 2))}
            aria-label={t('fontSmaller')}
            className="min-w-[48px] min-h-[48px] px-2 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm font-semibold text-[var(--l3d-ink)] hover:bg-[var(--l3d-surface-subtle)] whitespace-nowrap shrink-0"
          >
            A−
          </button>
          <button
            type="button"
            onClick={() => onFontSizeChange(Math.min(22, fontSize + 2))}
            aria-label={t('fontLarger')}
            className="min-w-[48px] min-h-[48px] px-2 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm font-semibold text-[var(--l3d-ink)] hover:bg-[var(--l3d-surface-subtle)] whitespace-nowrap shrink-0"
          >
            A+
          </button>
          <button
            type="button"
            aria-pressed={wrap}
            onClick={() => onWrapChange(!wrap)}
            className={`min-h-[48px] px-3 rounded-lg border text-sm font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              wrap
                ? 'border-[var(--l3d-primary)] bg-[var(--l3d-primary-soft)] text-[var(--l3d-ink)]'
                : 'border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-[var(--l3d-ink)]'
            }`}
          >
            <WrapText className="w-4 h-4" aria-hidden="true" />
            <span>{t('wrapLines')}</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[48px] px-3 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm font-medium text-[var(--l3d-ink)] hover:bg-[var(--l3d-surface-subtle)] flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[var(--l3d-success)]" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copied ? t('copied') : t('copyCode')}</span>
          </button>
        </div>
      </div>

      <p className="text-sm text-[var(--l3d-ink-secondary)] m-0">{t('codeLiveNote')}</p>

      <div className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-bg)] overflow-x-auto ltr-code" dir="ltr">
        <pre
          className={`m-0 p-3.5 leading-relaxed text-[var(--l3d-ink)] ${
            wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
          }`}
          style={{ fontSize: `${fontSize}px` }}
        >
          <code>
            {lines.map((line, i) => (
              <span key={i} className="block">
                <span className="inline-block w-7 select-none text-[var(--l3d-ink-muted)] text-right mr-3 tabular">
                  {i + 1}
                </span>
                <span>{line}</span>
              </span>
            ))}
          </code>
        </pre>
      </div>

      {snippets.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[var(--l3d-ink)] m-0">{t('snippets')}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {snippets.map((snip) => (
              <button
                key={snip.id}
                type="button"
                onClick={() => onChangeParams(snip.params, true)}
                className="min-h-[48px] text-start px-3 py-2.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] hover:border-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-soft)] transition-colors"
              >
                <div className="text-sm font-semibold text-[var(--l3d-ink)]">{snip.label}</div>
                <div className="text-xs text-[var(--l3d-ink-muted)]">{snip.description}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {numericControls.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-[var(--l3d-border)]">
          <p className="text-sm font-semibold text-[var(--l3d-ink)] m-0">{t('codeEditParams')}</p>
          {numericControls.map((ctrl) => (
            <NumericStepper
              key={ctrl.key}
              label={ctrl.key}
              value={Number(params[ctrl.key] ?? 0)}
              min={ctrl.min}
              max={ctrl.max}
              step={ctrl.step}
              unit={ctrl.unit}
              axis={ctrl.axis}
              locale={locale}
              showSlider={false}
              compact
              onChange={(n) => onChangeParams({ [ctrl.key]: n }, false)}
              onCommit={(n) => onChangeParams({ [ctrl.key]: n }, true)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
