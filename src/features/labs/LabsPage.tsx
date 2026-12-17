import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import type { LabId, Params } from '../../domain/types';
import { LAB_DEFINITIONS, LabRenderer } from '../../labs/registry';
import { localizeLab, localizeLabMeta } from '../../content/localize';
import { translate } from '../../content/translations';
import { useAppStore } from '../../app/store';
import { prefersReducedMotion } from '../../app/theme';
import { NumericStepper } from '../../ui/NumericStepper';
import { FormulaSteps } from '../../ui/FormulaSteps';
import { ErrorBoundary } from '../../app/ErrorBoundary';

export function LabsPage() {
  const { labId } = useParams();
  const { preferences, updatePreferences } = useAppStore();
  const locale = preferences.locale;
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);

  if (labId && labId in LAB_DEFINITIONS) {
    return <LabSandbox labId={labId as LabId} onToggleRender={() => void updatePreferences({ renderMode: preferences.renderMode === 'wireframe' ? 'auto' : 'wireframe' })} />;
  }

  const labs = Object.values(LAB_DEFINITIONS);
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--l3d-ink)] m-0">{t('navLabs')}</h1>
        <p className="text-base text-[var(--l3d-ink-secondary)] m-0">{t('labsSubtitle')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {labs.map((lab) => {
          const meta = localizeLabMeta(lab, locale);
          return (
            <Link
              key={lab.id}
              to={`/labs/${lab.id}`}
              className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 flex flex-col justify-between gap-3 no-underline hover:border-[var(--l3d-primary)] transition-colors"
            >
              <div className="space-y-1.5">
                <div className="text-xs text-[var(--l3d-ink-muted)]">
                  {t('chapterWord')} {String(lab.chapterId).padStart(2, '0')} · {lab.usesWebGL ? t('labsWebglTag') : t('labs2dTag')}
                </div>
                <h2 className="text-base font-bold text-[var(--l3d-ink)] m-0">{meta.title}</h2>
                <p className="text-sm text-[var(--l3d-ink-secondary)] m-0">{meta.shortDescription}</p>
              </div>
              <span className="text-sm font-semibold text-[var(--l3d-primary-text)]">{t('openSandbox')}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function LabSandbox({ labId, onToggleRender }: { labId: LabId; onToggleRender: () => void }) {
  const { preferences } = useAppStore();
  const def = LAB_DEFINITIONS[labId];
  const [params, setParams] = useState<Params>(() => ({ ...def.defaults }));
  const [highlightKey, setHighlightKey] = useState<string | null>(null);
  const reduced = prefersReducedMotion(preferences.reducedMotion);
  const locale = preferences.locale;
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);

  const localized = localizeLab(def, params, locale);
  const controls = localized.controls;
  const formulas = localized.formulas;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            to="/labs"
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-[var(--l3d-ink)]"
            aria-label={t('backToLabs')}
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-[var(--l3d-ink)] m-0 truncate">{localized.title}</h1>
            <p className="text-xs text-[var(--l3d-ink-muted)] m-0">
              {t('freeSandbox')} · {t('chapterWord')} {String(def.chapterId).padStart(2, '0')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setParams({ ...def.defaults })}
          className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm font-semibold text-[var(--l3d-ink)] inline-flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{t('reset')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className={`l3d-mobile-sticky-stage lg:col-span-7 lg:sticky lg:top-[72px] -mx-4 sm:-mx-6 lg:mx-0 rounded-none lg:rounded-xl border border-x-0 lg:border-x border-[var(--l3d-border)] overflow-hidden bg-[var(--l3d-surface-stage)] ${
            def.usesWebGL
              ? 'h-[clamp(220px,36dvh,310px)] sm:h-[clamp(250px,38dvh,340px)]'
              : 'h-[clamp(180px,31dvh,260px)] sm:h-[clamp(220px,34dvh,300px)]'
          } lg:h-[min(560px,calc(100dvh-104px))]`}
        >
          <ErrorBoundary fallbackTitle={t('scenePaused')}>
            <LabRenderer
              labId={labId}
              params={params}
              onChange={(patch) => setParams((p) => ({ ...p, ...patch }))}
              highlightKey={highlightKey}
              locale={locale}
              renderMode={preferences.renderMode}
              reducedMotion={reduced}
              onToggleRenderMode={onToggleRender}
            />
          </ErrorBoundary>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 space-y-4">
            {controls.map((ctrl) =>
              ctrl.kind === 'number' ? (
                <NumericStepper
                  key={ctrl.key}
                  label={ctrl.label}
                  value={Number(params[ctrl.key] ?? 0)}
                  min={ctrl.min}
                  max={ctrl.max}
                  step={ctrl.step}
                  unit={ctrl.unit}
                  axis={ctrl.axis}
                  locale={locale}
                  onChange={(n) => setParams((p) => ({ ...p, [ctrl.key]: n }))}
                />
              ) : ctrl.kind === 'toggle' ? (
                <label key={ctrl.key} className="flex items-center justify-between min-h-[48px] cursor-pointer">
                  <span className="text-sm font-semibold text-[var(--l3d-ink)]">{ctrl.label}</span>
                  <input
                    type="checkbox"
                    checked={params[ctrl.key] === true}
                    onChange={(e) => setParams((p) => ({ ...p, [ctrl.key]: e.target.checked }))}
                    className="w-5 h-5 accent-[var(--l3d-primary)]"
                  />
                </label>
              ) : (
                <div key={ctrl.key} className="space-y-1">
                  <label className="block text-sm font-semibold text-[var(--l3d-ink)]">{ctrl.label}</label>
                  <select
                    value={String(params[ctrl.key] ?? '')}
                    onChange={(e) => setParams((p) => ({ ...p, [ctrl.key]: e.target.value }))}
                    className="w-full min-h-[48px] px-3 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm text-[var(--l3d-ink)]"
                  >
                    {ctrl.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              ),
            )}
          </div>

          <FormulaSteps steps={formulas} activeHighlight={highlightKey} onHighlightChange={setHighlightKey} locale={locale} />
        </div>
      </div>
    </div>
  );
}
