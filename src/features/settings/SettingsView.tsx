import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  Download,
  FlaskConical,
  FolderKanban,
  Info,
  Loader2,
  RotateCcw,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { Locale, ThemePreference } from '../../domain/types';
import { LOCALE_META, translate } from '../../content/translations';
import { useAppStore } from '../../app/store';
import { markLocaleExplicit } from '../../app/theme';
import {
  buildTutorErrorSummary,
  exportBackup,
  parseBackupJson,
  restoreBackup,
  triggerJsonDownload,
  type BackupPreview,
} from '../../storage/db';
import { DEFAULT_REVIEW_INTERVALS_DAYS } from '../../domain/scheduler';

export function SettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { preferences, updatePreferences } = useAppStore();
  const locale = preferences.locale;
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const navItems = [
    { to: '/', label: t('navHome'), icon: BookOpen },
    { to: '/labs', label: t('navLabs'), icon: FlaskConical },
    { to: '/review', label: t('navReview'), icon: RotateCcw },
    { to: '/projects', label: t('navProjects'), icon: FolderKanban },
    { to: '/settings', label: `${t('settings')} · ${t('backup')} · ${t('offline')}`, icon: Settings },
    { to: '/about', label: t('navAbout'), icon: Info },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={t('menu')}>
      <button
        type="button"
        aria-label={t('close')}
        onClick={onClose}
        className="flex-1 bg-[#0A1424]/50 border-0 cursor-default"
      />
      <div className="w-80 max-w-[88vw] h-full bg-[var(--l3d-surface)] border-s border-[var(--l3d-border)] flex flex-col pt-safe pb-safe overflow-y-auto">
        <div className="flex items-center justify-between px-4 h-[56px] border-b border-[var(--l3d-border)] shrink-0">
          <span className="text-base font-bold text-[var(--l3d-ink)]">{t('brand')}</span>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="p-3 space-y-1 border-b border-[var(--l3d-border)]" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={onClose}
              className="min-h-[48px] px-3 rounded-lg flex items-center gap-3 text-sm font-semibold text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)] no-underline"
            >
              <Icon className="w-5 h-5 text-[var(--l3d-primary-text)] shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--l3d-ink-muted)]">{t('themeLabel')}</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'light', label: t('themeLight') },
                  { id: 'dark', label: t('themeDark') },
                  { id: 'system', label: t('themeSystem') },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => void updatePreferences({ theme: opt.id })}
                  className={`min-h-[48px] px-2 rounded-lg border text-xs font-semibold whitespace-nowrap ${
                    preferences.theme === opt.id
                      ? 'border-[var(--l3d-primary)] bg-[var(--l3d-primary-soft)] text-[var(--l3d-ink)]'
                      : 'border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-[var(--l3d-ink-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="drawer-locale" className="block text-xs font-semibold text-[var(--l3d-ink-muted)]">
              {t('languageLabel')}
            </label>
            <select
              id="drawer-locale"
              value={preferences.locale}
              onChange={(e) => void updatePreferences({ locale: e.target.value as Locale })}
              className="w-full min-h-[48px] px-3 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm text-[var(--l3d-ink)]"
            >
              {(Object.keys(LOCALE_META) as Locale[]).map((code) => (
                <option key={code} value={code}>
                  {LOCALE_META[code].nativeLabel} ({LOCALE_META[code].label})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const { preferences, recentAttempts, updatePreferences, hydrate, resetAllProgress } = useAppStore();
  const locale = preferences.locale;
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [intervalDraft, setIntervalDraft] = useState(() => preferences.reviewIntervalsDays.join(', '));
  const [intervalStatus, setIntervalStatus] = useState<string | null>(null);

  const [preview, setPreview] = useState<BackupPreview | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [savingIntervals, setSavingIntervals] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [readingFile, setReadingFile] = useState(false);
  const [restoringMode, setRestoringMode] = useState<'merge' | 'replace' | null>(null);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    setIntervalDraft(preferences.reviewIntervalsDays.join(', '));
  }, [preferences.reviewIntervalsDays]);

  const handleSaveIntervals = async () => {
    if (savingIntervals) return;
    const parsed = intervalDraft
      .split(/[,;\s]+/)
      .map((s) => Number.parseInt(s.trim(), 10))
      .filter((n) => Number.isFinite(n) && n >= 1 && n <= 365);

    if (parsed.length === 0) {
      setIntervalStatus(t('intervalsInvalid'));
      return;
    }
    setSavingIntervals(true);
    try {
      await updatePreferences({ reviewIntervalsDays: parsed });
      setIntervalStatus(`${t('intervalsSaved')} ${parsed.join(', ')} ${t('daysWord')}`);
      window.setTimeout(() => setIntervalStatus(null), 2400);
    } finally {
      setSavingIntervals(false);
    }
  };

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const payload = await exportBackup();
      const stamp = new Date().toISOString().slice(0, 10);
      triggerJsonDownload(`learn-3d-backup-${stamp}.json`, payload);
      setBackupMessage(t('backupDownloaded'));
    } finally {
      setExporting(false);
    }
  };

  const handleFileChange = async (file: File | undefined) => {
    setImportError(null);
    setBackupMessage(null);
    setPreview(null);
    if (!file) return;
    setReadingFile(true);
    try {
      const text = await file.text();
      const res = parseBackupJson(text);
      if (!res.valid) {
        setImportError(res.error);
        return;
      }
      setPreview(res);
    } finally {
      setReadingFile(false);
    }
  };

  const handleRestore = async (mode: 'merge' | 'replace') => {
    if (!preview || restoringMode !== null) return;
    setRestoringMode(mode);
    try {
      const { safetyBackup } = await restoreBackup(preview.payload, mode);
      if (safetyBackup) {
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        triggerJsonDownload(`learn-3d-safety-backup-${stamp}.json`, safetyBackup);
      }
      if (preview.payload.preferences?.locale) {
        markLocaleExplicit();
      }
      await hydrate();
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setBackupMessage(mode === 'replace' ? t('backupReplaced') : t('backupMerged'));
    } finally {
      setRestoringMode(null);
    }
  };

  const handleCopySummary = async () => {
    const text = buildTutorErrorSummary(recentAttempts);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2400);
    } catch {
      setBackupMessage(text);
    }
  };

  const handleClear = async () => {
    if (clearing) return;
    setClearing(true);
    try {
      await resetAllProgress();
      setConfirmClear(false);
      setBackupMessage(t('backupCleared'));
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <header className="space-y-1.5 border-b border-[var(--l3d-border)] pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--l3d-ink)] m-0">{t('settings')}</h1>
        <p className="text-base text-[var(--l3d-ink-secondary)] m-0">{t('settingsSubtitle')}</p>
      </header>

      {/* Display & Language */}
      <section className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 sm:p-5 space-y-5">
        <h2 className="text-base font-bold text-[var(--l3d-ink)] m-0">{t('displayHeading')}</h2>

        <div className="space-y-2">
          <div className="text-sm font-semibold text-[var(--l3d-ink)]">{t('themeLabel')}</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'light', label: t('themeLight') },
                { id: 'dark', label: t('themeDark') },
                { id: 'system', label: t('themeSystem') },
              ] as { id: ThemePreference; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={preferences.theme === opt.id}
                onClick={() => void updatePreferences({ theme: opt.id })}
                className={`min-h-[48px] px-3 rounded-lg border text-sm font-semibold whitespace-nowrap ${
                  preferences.theme === opt.id
                    ? 'border-[var(--l3d-primary)] bg-[var(--l3d-primary-soft)] text-[var(--l3d-ink)]'
                    : 'border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-[var(--l3d-ink-secondary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="settings-locale" className="block text-sm font-semibold text-[var(--l3d-ink)]">
            {t('languageLabel')}
          </label>
          <select
            id="settings-locale"
            value={preferences.locale}
            onChange={(e) => void updatePreferences({ locale: e.target.value as Locale })}
            className="w-full min-h-[48px] px-3 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm text-[var(--l3d-ink)]"
          >
            {(Object.keys(LOCALE_META) as Locale[]).map((code) => (
              <option key={code} value={code}>
                {LOCALE_META[code].nativeLabel} ({LOCALE_META[code].label})
              </option>
            ))}
          </select>
          <p className="text-xs text-[var(--l3d-ink-muted)] m-0">
            {locale === 'ar' ? t('lessonContentLocaleNote') : t('languageNoteAll')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="settings-motion" className="block text-sm font-semibold text-[var(--l3d-ink)]">
              {t('motionLabel')}
            </label>
            <select
              id="settings-motion"
              value={preferences.reducedMotion}
              onChange={(e) =>
                void updatePreferences({ reducedMotion: e.target.value === 'reduce' ? 'reduce' : 'system' })
              }
              className="w-full min-h-[48px] px-3 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm text-[var(--l3d-ink)]"
            >
              <option value="system">{t('motionSystem')}</option>
              <option value="reduce">{t('motionReduce')}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="settings-renderer" className="block text-sm font-semibold text-[var(--l3d-ink)]">
              {t('rendererLabel')}
            </label>
            <select
              id="settings-renderer"
              value={preferences.renderMode}
              onChange={(e) =>
                void updatePreferences({ renderMode: e.target.value === 'wireframe' ? 'wireframe' : 'auto' })
              }
              className="w-full min-h-[48px] px-3 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm text-[var(--l3d-ink)]"
            >
              <option value="auto">{t('rendererAuto')}</option>
              <option value="wireframe">{t('rendererWireframe')}</option>
            </select>
          </div>
        </div>
      </section>

      {/* Spaced repetition intervals */}
      <section className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 sm:p-5 space-y-3">
        <label htmlFor="settings-intervals" className="block text-base font-bold text-[var(--l3d-ink)]">
          {t('reviewIntervals')}
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id="settings-intervals"
            type="text"
            dir="ltr"
            value={intervalDraft}
            onChange={(e) => setIntervalDraft(e.target.value)}
            className="flex-1 min-w-[200px] min-h-[48px] px-3 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] font-mono text-sm text-[var(--l3d-ink)]"
          />
          <button
            type="button"
            disabled={savingIntervals}
            aria-busy={savingIntervals || undefined}
            onClick={() => void handleSaveIntervals()}
            className="min-h-[48px] px-4 rounded-lg bg-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-hover)] text-[var(--l3d-primary-ink)] text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {savingIntervals && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
            <span>{savingIntervals ? t('saving') : t('saveBtn')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const def = [...DEFAULT_REVIEW_INTERVALS_DAYS];
              setIntervalDraft(def.join(', '));
              void updatePreferences({ reviewIntervalsDays: def });
            }}
            className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm font-semibold text-[var(--l3d-ink-secondary)] whitespace-nowrap"
          >
            {t('defaultBtn')}
          </button>
        </div>
        {intervalStatus && <p className="text-xs text-[var(--l3d-success)] m-0">{intervalStatus}</p>}
      </section>

      {/* Backup & Restore */}
      <section className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 sm:p-5 space-y-4">
        <h2 className="text-base font-bold text-[var(--l3d-ink)] m-0">{t('backup')}</h2>

        <div className="rounded-lg border border-[var(--l3d-warning-border)] bg-[var(--l3d-warning-soft)] p-3 flex items-start gap-2.5 text-sm text-[var(--l3d-ink)]">
          <AlertTriangle className="w-5 h-5 text-[var(--l3d-warning)] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="m-0">{t('backupWarning')}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={exporting}
            aria-busy={exporting || undefined}
            onClick={() => void handleExport()}
            className="min-h-[48px] px-4 rounded-lg bg-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-hover)] text-[var(--l3d-primary-ink)] text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {exporting ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{exporting ? t('exporting') : t('backupExport')}</span>
          </button>

          <label
            aria-busy={readingFile || undefined}
            className={`min-h-[48px] px-4 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] hover:border-[var(--l3d-primary)] text-sm font-semibold text-[var(--l3d-ink)] inline-flex items-center gap-2 whitespace-nowrap ${
              readingFile ? 'opacity-60 cursor-wait pointer-events-none' : 'cursor-pointer'
            }`}
          >
            {readingFile ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{readingFile ? t('importing') : t('backupImport')}</span>
            <input
              ref={fileInputRef}
              type="file"
              disabled={readingFile}
              accept="application/json,.json"
              onChange={(e) => void handleFileChange(e.target.files?.[0])}
              className="sr-only"
            />
          </label>
        </div>

        {importError && (
          <p role="alert" className="text-sm text-[var(--l3d-error)] m-0">
            {importError}
          </p>
        )}

        {preview && (
          <div className="rounded-lg border border-[var(--l3d-primary)] bg-[var(--l3d-bg)] p-4 space-y-3 text-sm">
            <div className="font-semibold text-[var(--l3d-ink)]">
              {t('backupPreviewTitle')} ({preview.payload.exportedAt.slice(0, 10)})
            </div>
            <p className="m-0 text-[var(--l3d-ink-secondary)]">
              {preview.counts.lessons} {t('backupLessons')} ({preview.counts.practiced} {t('practicedCount').toLowerCase()},{' '}
              {preview.counts.mastered} {t('masteredCount').toLowerCase()}) · {preview.counts.attempts} {t('backupAttempts')} ·{' '}
              {preview.counts.reviews} {t('backupReviews')} · {preview.counts.projects} {t('backupProjects')} ·{' '}
              {preview.counts.notes} {t('backupNotes')}.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={restoringMode !== null}
                aria-busy={restoringMode === 'merge' || undefined}
                onClick={() => void handleRestore('merge')}
                className="min-h-[48px] px-4 rounded-lg bg-[var(--l3d-primary)] text-[var(--l3d-primary-ink)] text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {restoringMode === 'merge' && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
                <span>{restoringMode === 'merge' ? t('restoring') : t('backupMerge')}</span>
              </button>
              <button
                type="button"
                disabled={restoringMode !== null}
                aria-busy={restoringMode === 'replace' || undefined}
                onClick={() => void handleRestore('replace')}
                className="min-h-[48px] px-4 rounded-lg border border-[var(--l3d-error-border)] bg-[var(--l3d-error-soft)] text-[var(--l3d-error)] text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {restoringMode === 'replace' && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
                <span>{restoringMode === 'replace' ? t('restoring') : t('backupReplace')}</span>
              </button>
              <button
                type="button"
                disabled={restoringMode !== null}
                onClick={() => {
                  setPreview(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="min-h-[48px] px-3.5 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-sm font-semibold text-[var(--l3d-ink-secondary)] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {t('cancel')}
              </button>
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-[var(--l3d-border)] space-y-2">
          <button
            type="button"
            onClick={() => void handleCopySummary()}
            className="min-h-[48px] px-4 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm font-semibold text-[var(--l3d-ink)] inline-flex items-center gap-2 whitespace-nowrap"
          >
            {copiedSummary ? <Check className="w-4 h-4 text-[var(--l3d-success)]" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            <span>{copiedSummary ? t('copied') : t('tutorSummary')}</span>
          </button>
          <p className="text-xs text-[var(--l3d-ink-muted)] m-0">{t('tutorSummaryHint')}</p>
        </div>

        {backupMessage && (
          <p role="status" className="text-sm text-[var(--l3d-success)] m-0 whitespace-pre-wrap">
            {backupMessage}
          </p>
        )}
      </section>

      {/* Offline status */}
      <section className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 sm:p-5 space-y-2">
        <h2 className="text-base font-bold text-[var(--l3d-ink)] m-0">{t('offline')}</h2>
        <p className="text-sm text-[var(--l3d-ink-secondary)] m-0 leading-relaxed">{t('offlineNote')}</p>
      </section>

      {/* Danger zone: clear local progress */}
      <section className="rounded-xl border border-[var(--l3d-error-border)] bg-[var(--l3d-surface)] p-4 sm:p-5 space-y-3">
        <h2 className="text-base font-bold text-[var(--l3d-error)] m-0">{t('clearProgress')}</h2>
        {!confirmClear ? (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="min-h-[48px] px-4 rounded-lg border border-[var(--l3d-error-border)] bg-[var(--l3d-error-soft)] text-[var(--l3d-error)] text-sm font-semibold inline-flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>{t('clearProgress')}</span>
          </button>
        ) : (
          <div className="space-y-2.5">
            <p className="text-sm text-[var(--l3d-ink-secondary)] m-0">{t('clearProgressBody')}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={clearing}
                aria-busy={clearing || undefined}
                onClick={() => void handleClear()}
                className="min-h-[48px] px-4 rounded-lg bg-[var(--l3d-error)] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {clearing && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
                <span>{clearing ? t('clearing') : t('confirmClear')}</span>
              </button>
              <button
                type="button"
                disabled={clearing}
                onClick={() => setConfirmClear(false)}
                className="min-h-[48px] px-4 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-bg)] text-sm font-semibold text-[var(--l3d-ink)] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {t('cancel')}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
