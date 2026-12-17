import { useState } from 'react';
import type { Locale } from '../domain/types';
import { translate } from '../content/translations';
import { cleanZero } from '../domain/math';

interface MatrixDisplayProps {
  title: string;
  rows: readonly (readonly number[])[];
  rowLabels?: string[];
  colLabels?: string[];
  showColumnMajorNote?: boolean;
  locale?: Locale;
}

export function MatrixDisplay({
  title,
  rows,
  rowLabels,
  colLabels,
  showColumnMajorNote = false,
  locale = 'fr',
}: MatrixDisplayProps) {
  const [selectedRow, setSelectedRow] = useState<number>(0);
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);

  const colCount = rows[0]?.length ?? 0;
  const colMajor: number[] = [];
  if (showColumnMajorNote) {
    for (let c = 0; c < colCount; c++) {
      for (let r = 0; r < rows.length; r++) {
        colMajor.push(Number(cleanZero(rows[r][c]).toFixed(2)));
      }
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-3.5">
      <div className="text-sm font-semibold text-[var(--l3d-ink)]">{title}</div>

      <div className="overflow-x-auto ltr-math" dir="ltr">
        <table className="w-full border-collapse font-mono text-sm tabular">
          {colLabels && (
            <thead>
              <tr>
                <th className="p-1.5 text-left text-xs text-[var(--l3d-ink-muted)] font-normal">{t('matrixRow')}</th>
                {colLabels.map((cl, i) => (
                  <th key={i} className="p-1.5 text-right text-xs text-[var(--l3d-ink-muted)] font-semibold">
                    {cl}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((row, r) => {
              const active = selectedRow === r;
              return (
                <tr
                  key={r}
                  onClick={() => setSelectedRow(r)}
                  className={`cursor-pointer transition-colors ${
                    active ? 'bg-[var(--l3d-accent-soft)]' : 'hover:bg-[var(--l3d-bg)]'
                  }`}
                >
                  <td className="p-2 text-xs font-sans font-semibold text-[var(--l3d-ink-secondary)] border-b border-[var(--l3d-border)] whitespace-nowrap">
                    {rowLabels?.[r] ?? `r${r}`}
                  </td>
                  {row.map((val, c) => (
                    <td
                      key={c}
                      className="p-2 text-right text-[var(--l3d-ink)] border-b border-[var(--l3d-border)]"
                    >
                      {cleanZero(val).toFixed(2)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {rows[selectedRow] && (
        <p className="text-xs text-[var(--l3d-ink-secondary)] m-0 font-mono ltr-math" dir="ltr">
          {rowLabels?.[selectedRow] ?? `row ${selectedRow}`} = [
          {rows[selectedRow].map((v) => cleanZero(v).toFixed(2)).join(', ')}]
        </p>
      )}

      {showColumnMajorNote && (
        <details className="text-xs text-[var(--l3d-ink-muted)]">
          <summary className="cursor-pointer font-medium text-[var(--l3d-ink-secondary)] py-1">
            {t('matrixColMajorTitle')}
          </summary>
          <p className="m-0 mt-1">
            {t('matrixColMajorBody')} <code className="font-mono">matrix.elements</code>:
          </p>
          <p className="m-0 mt-1 font-mono ltr-code break-all bg-[var(--l3d-bg)] p-2 rounded border border-[var(--l3d-border)]">
            [{colMajor.join(', ')}]
          </p>
        </details>
      )}
    </div>
  );
}
