import React, { useEffect, useState } from 'react';

interface ScrambleTextProps {
  text: string;
  durationMs?: number;
  className?: string;
  style?: React.CSSProperties;
}

const GLYPHS = '█▓▒░X01#*&@';

export const ScrambleText: React.FC<ScrambleTextProps> = ({
  text,
  durationMs = 440,
  className = '',
  style,
}) => {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.reduceMotion === 'true');

    if (reduce) {
      setDisplay(text);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const len = text.length;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const lockedCount = Math.floor(progress * len);

      let next = '';
      for (let i = 0; i < len; i++) {
        if (i < lockedCount || text[i] === ' ') {
          next += text[i];
        } else {
          next += GLYPHS[(i + Math.floor(elapsed / 28)) % GLYPHS.length];
        }
      }
      setDisplay(next);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [text, durationMs]);

  return (
    <span className={className} style={style}>
      {display}
    </span>
  );
};
