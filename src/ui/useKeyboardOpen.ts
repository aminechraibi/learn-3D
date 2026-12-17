import { useEffect, useState } from 'react';

/**
 * Detects when a mobile virtual keyboard is likely open using visualViewport,
 * allowing the lesson stage to shrink cleanly while typing an answer.
 */
export function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    const vv = window.visualViewport;
    const check = () => {
      const ratio = vv.height / window.innerHeight;
      const isNarrow = window.innerWidth < 768;
      setOpen(isNarrow && ratio < 0.72 && window.innerHeight - vv.height > 140);
    };
    check();
    vv.addEventListener('resize', check);
    return () => vv.removeEventListener('resize', check);
  }, []);

  return open;
}
