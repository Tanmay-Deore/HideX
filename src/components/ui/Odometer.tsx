import React, { useEffect, useRef, useState } from 'react';

interface OdometerProps {
  value: number;
  minDigits?: number;
  suffix?: string;
  style?: React.CSSProperties;
}

export const Odometer: React.FC<OdometerProps> = ({
  value,
  minDigits = 1,
  suffix = '',
  style,
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHasEntered(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const formatted = String(Math.max(0, Math.round(value))).padStart(minDigits, '0');
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <span
      ref={containerRef}
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        fontVariantNumeric: 'tabular-nums',
        ...style,
      }}
      aria-label={`${formatted}${suffix}`}
    >
      {formatted.split('').map((ch, idx) => {
        const digit = Number(ch);
        if (Number.isNaN(digit) || reduceMotion) {
          return <span key={idx}>{ch}</span>;
        }
        const targetIndex = hasEntered ? digit : 0;
        return (
          <span
            key={idx}
            aria-hidden="true"
            style={{
              display: 'inline-block',
              height: '1.05em',
              overflow: 'hidden',
              lineHeight: '1.05em',
            }}
          >
            <span
              style={{
                display: 'flex',
                flexDirection: 'column',
                transform: `translate3d(0, ${-targetIndex * 1.05}em, 0)`,
                transition: `transform ${0.65 + idx * 0.12}s var(--ease-signature)`,
              }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span key={n} style={{ height: '1.05em', display: 'block' }}>
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
      {suffix && <span>{suffix}</span>}
    </span>
  );
};
