import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowLeft, BookOpen, Coffee, ExternalLink, FlaskConical, FolderKanban, Settings, ShieldCheck } from 'lucide-react';
import { translate } from '../../content/translations';
import { useAppStore } from '../../app/store';

const KOFI_URL = 'https://ko-fi.com/P5P21ZQGK2';
const KOFI_BADGE_URL = 'https://storage.ko-fi.com/cdn/kofi6.png?v=6';

export function AboutPage() {
  const locale = useAppStore((s) => s.preferences.locale);
  const location = useLocation();
  const t = (k: Parameters<typeof translate>[1]) => translate(locale, k);
  const [badgeFailed, setBadgeFailed] = useState(false);

  useEffect(() => {
    const state = location.state as { focusSupport?: boolean } | null;
    if (state?.focusSupport) {
      const el = document.getElementById('support');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.key, location.state]);

  const facts = [
    { icon: BookOpen, label: t('aboutFactLessons') },
    { icon: FlaskConical, label: t('aboutFactLabs') },
    { icon: FolderKanban, label: t('aboutFactProjects') },
    { icon: ShieldCheck, label: t('aboutFactPrivacy') },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <header className="space-y-2 border-b border-[var(--l3d-border)] pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--l3d-ink)] m-0">{t('aboutTitle')}</h1>
        <p className="text-base text-[var(--l3d-ink-secondary)] m-0 leading-relaxed">{t('aboutSubtitle')}</p>
      </header>

      {/* What Learn 3D is */}
      <section className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 sm:p-5 space-y-4">
        <h2 className="text-base font-bold text-[var(--l3d-ink)] m-0">{t('aboutWhatHeading')}</h2>
        <p className="text-sm sm:text-base text-[var(--l3d-ink-secondary)] m-0 leading-relaxed">{t('aboutWhatBody')}</p>
        <ul className="list-none p-0 m-0 divide-y divide-[var(--l3d-border)] border-t border-[var(--l3d-border)]">
          {facts.map(({ icon: Icon, label }) => (
            <li key={label} className="py-2.5 flex items-center gap-3 text-sm font-medium text-[var(--l3d-ink)]">
              <Icon className="w-4 h-4 text-[var(--l3d-primary-text)] shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works & roadmap */}
      <section className="rounded-xl border border-[var(--l3d-border)] bg-[var(--l3d-surface)] p-4 sm:p-5 space-y-3">
        <h2 className="text-base font-bold text-[var(--l3d-ink)] m-0">{t('aboutHowHeading')}</h2>
        <ul className="m-0 ps-5 space-y-2 text-sm sm:text-base text-[var(--l3d-ink-secondary)] leading-relaxed">
          <li>{t('aboutHow1')}</li>
          <li>{t('aboutHow2')}</li>
          <li>{t('aboutHow3')}</li>
        </ul>
        <p className="text-xs sm:text-sm text-[var(--l3d-ink-muted)] m-0 pt-2 border-t border-[var(--l3d-border)]">
          {t('aboutRoadmapNote')}
        </p>
      </section>

      {/* Support on Ko-fi */}
      <section
        id="support"
        className="scroll-mt-20 rounded-xl border border-[var(--l3d-border-strong)] bg-[var(--l3d-surface)] p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <Coffee className="w-5 h-5 text-[var(--l3d-accent-text)] shrink-0" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[var(--l3d-ink)] m-0">{t('supportHeading')}</h2>
        </div>

        <p className="text-base text-[var(--l3d-ink-secondary)] m-0 leading-relaxed">{t('supportBody')}</p>

        <div className="pt-1">
          <a
            href={KOFI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={
              badgeFailed
                ? 'min-h-[48px] px-5 py-3 rounded-lg bg-[var(--l3d-accent)] hover:bg-[var(--l3d-accent-hover)] text-[var(--l3d-accent-ink)] text-sm font-bold inline-flex items-center gap-2.5 no-underline transition-colors'
                : 'inline-block rounded-lg focus-visible:outline-offset-4'
            }
          >
            {badgeFailed ? (
              <>
                <Coffee className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{t('supportButtonFallback')}</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </>
            ) : (
              <img
                src={KOFI_BADGE_URL}
                height={72}
                alt="Buy Me a Coffee at ko-fi.com"
                loading="lazy"
                onError={() => setBadgeFailed(true)}
                className="h-[72px] w-auto border-0 block"
              />
            )}
          </a>
        </div>

        <p className="text-xs sm:text-sm text-[var(--l3d-ink-muted)] m-0">{t('supportNote')}</p>
      </section>

      {/* Quick navigation */}
      <div className="flex flex-wrap gap-2.5 pt-1">
        <Link
          to="/"
          className="min-h-[48px] px-4 rounded-lg bg-[var(--l3d-primary)] hover:bg-[var(--l3d-primary-hover)] text-[var(--l3d-primary-ink)] text-sm font-semibold inline-flex items-center gap-2 no-underline whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('backToCurriculum')}</span>
        </Link>
        <Link
          to="/settings"
          className="min-h-[48px] px-4 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] hover:border-[var(--l3d-primary)] text-[var(--l3d-ink)] text-sm font-semibold inline-flex items-center gap-2 no-underline whitespace-nowrap"
        >
          <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {t('settings')} · {t('backup')}
          </span>
        </Link>
      </div>
    </div>
  );
}
