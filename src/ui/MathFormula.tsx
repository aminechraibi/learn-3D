import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

type KatexModule = typeof import('katex');
let katexPromise: Promise<KatexModule['default']> | null = null;
let katexResolved: KatexModule['default'] | null = null;

function loadKatex(): Promise<KatexModule['default']> {
  if (!katexPromise) {
    katexPromise = Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([mod]) => {
      katexResolved = mod.default;
      return mod.default;
    });
  }
  return katexPromise;
}

interface MathFormulaProps {
  latex: string;
  fallback: string;
  display?: boolean;
  className?: string;
}

export function MathFormula({ latex, fallback, display = false, className = '' }: MathFormulaProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(() => !katexResolved);

  useEffect(() => {
    let cancelled = false;
    const renderWith = (katex: KatexModule['default']) => {
      if (cancelled) return;
      const el = ref.current;
      if (!el) return;
      try {
        katex.render(latex, el, {
          displayMode: display,
          trust: false,
          throwOnError: true,
          strict: 'ignore',
          output: 'htmlAndMathml',
        });
        setFailed(false);
      } catch {
        el.textContent = fallback;
        setFailed(true);
      } finally {
        setLoading(false);
      }
    };

    if (katexResolved) {
      renderWith(katexResolved);
      return () => {
        cancelled = true;
      };
    }

    void loadKatex()
      .then(renderWith)
      .catch(() => {
        if (cancelled) return;
        const el = ref.current;
        if (el) el.textContent = fallback;
        setFailed(true);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [latex, fallback, display]);

  if (display) {
    return (
      <div className={`katex-scroll ltr-math ${className}`} dir="ltr">
        {loading && (
          <Loader2
            className="w-3.5 h-3.5 animate-spin inline-block me-1.5 align-middle text-[var(--l3d-ink-muted)] shrink-0"
            aria-hidden="true"
          />
        )}
        <span ref={ref} aria-label={fallback} className={failed ? 'font-mono text-sm' : loading ? 'text-sm text-[var(--l3d-ink-muted)]' : ''}>
          {fallback}
        </span>
      </div>
    );
  }

  return (
    <span dir="ltr" className={`ltr-math inline-flex items-baseline gap-1 ${className}`}>
      {loading && (
        <Loader2
          className="w-3 h-3 animate-spin self-center text-[var(--l3d-ink-muted)] shrink-0"
          aria-hidden="true"
        />
      )}
      <span ref={ref} aria-label={fallback} className={failed ? 'font-mono text-sm' : ''}>
        {fallback}
      </span>
    </span>
  );
}
