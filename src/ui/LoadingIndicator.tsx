import { Loader2, X } from 'lucide-react';

export function TopProgressBar() {
  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-[60] h-[3px] bg-[var(--l3d-primary-soft)] overflow-hidden pointer-events-none"
    >
      <div className="l3d-progress-bar h-full bg-[var(--l3d-primary)]" />
    </div>
  );
}

export function RouteLoadingScreen({ label, hint }: { label: string; hint?: string }) {
  return (
    <>
      <TopProgressBar />
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="flex-1 min-h-[50dvh] w-full flex flex-col items-center justify-center gap-3 px-6 py-12 text-center bg-[var(--l3d-bg)]"
      >
        <Loader2 className="w-8 h-8 animate-spin text-[var(--l3d-primary-text)] shrink-0" aria-hidden="true" />
        <p className="text-base font-bold text-[var(--l3d-ink)] m-0">{label}</p>
        {hint && <p className="text-sm text-[var(--l3d-ink-muted)] m-0 max-w-xs">{hint}</p>}
      </div>
    </>
  );
}

export function LabLoadingStage({ label, hint }: { label: string; hint?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="relative w-full h-full min-h-[80px] flex flex-col items-center justify-center gap-2 px-4 py-4 text-center bg-[var(--l3d-surface-stage)]"
    >
      <div
        aria-hidden="true"
        className="absolute top-0 inset-x-0 h-[3px] bg-[var(--l3d-primary-soft)] overflow-hidden"
      >
        <div className="l3d-progress-bar h-full bg-[var(--l3d-primary)]" />
      </div>
      <Loader2 className="w-7 h-7 animate-spin text-[var(--l3d-primary-text)] shrink-0" aria-hidden="true" />
      <p className="text-sm font-bold text-[var(--l3d-ink)] m-0">{label}</p>
      {hint && <p className="text-xs text-[var(--l3d-ink-muted)] m-0 max-w-xs">{hint}</p>}
    </div>
  );
}

export function DrawerLoadingFallback({
  label,
  menuLabel,
  closeLabel,
  onClose,
}: {
  label: string;
  menuLabel: string;
  closeLabel: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={menuLabel}>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="flex-1 bg-[#0A1424]/50 border-0 cursor-default"
      />
      <div className="relative w-80 max-w-[88vw] h-full bg-[var(--l3d-surface)] border-s border-[var(--l3d-border)] flex flex-col pt-safe pb-safe">
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-[3px] bg-[var(--l3d-primary-soft)] overflow-hidden"
        >
          <div className="l3d-progress-bar h-full bg-[var(--l3d-primary)]" />
        </div>
        <div className="flex items-center justify-between px-4 h-[56px] border-b border-[var(--l3d-border)] shrink-0">
          <span className="text-base font-bold text-[var(--l3d-ink)]">Learn 3D</span>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-lg text-[var(--l3d-ink)] hover:bg-[var(--l3d-bg)]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center"
        >
          <Loader2 className="w-7 h-7 animate-spin text-[var(--l3d-primary-text)] shrink-0" aria-hidden="true" />
          <p className="text-sm font-semibold text-[var(--l3d-ink)] m-0">{label}</p>
        </div>
      </div>
    </div>
  );
}

export function LoadingToast({ label }: { label: string }) {
  return (
    <div className="fixed bottom-[76px] md:bottom-5 left-1/2 -translate-x-1/2 z-[55] pointer-events-none px-4">
      <div
        role="status"
        aria-live="polite"
        className="rounded-lg border border-[var(--l3d-border-strong)] bg-[var(--l3d-surface)] shadow-lg px-4 py-2.5 flex items-center gap-2.5 text-sm font-semibold text-[var(--l3d-ink)] whitespace-nowrap"
      >
        <Loader2 className="w-4 h-4 animate-spin text-[var(--l3d-primary-text)] shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </div>
    </div>
  );
}
