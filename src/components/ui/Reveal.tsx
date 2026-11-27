import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  delayMs?: number;
  y?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  delayMs = 0,
  y = 22,
  className = '',
  style,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        overflow: 'hidden',
        ...style,
      }}
    >
      <div
        style={{
          transform: shown ? 'translate3d(0, 0, 0)' : `translate3d(0, ${y}px, 0)`,
          opacity: shown ? 1 : 0,
          transition: `transform 0.7s var(--ease-signature) ${delayMs}ms, opacity 0.6s ease ${delayMs}ms`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
