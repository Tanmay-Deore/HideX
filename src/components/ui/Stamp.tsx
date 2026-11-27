import React from 'react';

interface StampProps {
  text?: string;
  tone?: 'rose' | 'sage' | 'champagne';
  visible?: boolean;
  style?: React.CSSProperties;
}

export const Stamp: React.FC<StampProps> = ({
  text = 'SANITIZED',
  tone = 'rose',
  visible = true,
  style,
}) => {
  const color =
    tone === 'rose'
      ? 'var(--rose)'
      : tone === 'sage'
      ? 'var(--sage)'
      : 'var(--champagne)';

  return (
    <span
      aria-label={text}
      style={{
        display: 'inline-block',
        padding: '4px 10px',
        border: `1.5px solid ${color}`,
        color,
        fontFamily: 'var(--font-mono)',
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        transform: visible ? 'rotate(-6deg) scale(1)' : 'rotate(-6deg) scale(1.22)',
        opacity: visible ? 1 : 0,
        transition:
          'transform 0.36s var(--ease-signature), opacity 0.28s ease',
        userSelect: 'none',
        pointerEvents: 'none',
        ...style,
      }}
    >
      {text}
    </span>
  );
};
