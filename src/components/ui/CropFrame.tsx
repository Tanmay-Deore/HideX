import React from 'react';

interface CropFrameProps {
  children: React.ReactNode;
  tone?: 'light' | 'dark';
  label?: string;
  cornerSize?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const CropFrame: React.FC<CropFrameProps> = ({
  children,
  tone = 'light',
  label,
  cornerSize = 14,
  className = '',
  style,
}) => {
  const stroke =
    tone === 'light' ? 'var(--graphite)' : 'var(--champagne)';
  const hairline =
    tone === 'light' ? 'var(--hairline-light)' : 'var(--hairline-dark)';

  const cornerBase: React.CSSProperties = {
    position: 'absolute',
    width: cornerSize,
    height: cornerSize,
    pointerEvents: 'none',
  };

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        border: `1px solid ${hairline}`,
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          ...cornerBase,
          top: -1,
          left: -1,
          borderTop: `2px solid ${stroke}`,
          borderLeft: `2px solid ${stroke}`,
        }}
      />
      <span
        aria-hidden="true"
        style={{
          ...cornerBase,
          top: -1,
          right: -1,
          borderTop: `2px solid ${stroke}`,
          borderRight: `2px solid ${stroke}`,
        }}
      />
      <span
        aria-hidden="true"
        style={{
          ...cornerBase,
          bottom: -1,
          left: -1,
          borderBottom: `2px solid ${stroke}`,
          borderLeft: `2px solid ${stroke}`,
        }}
      />
      <span
        aria-hidden="true"
        style={{
          ...cornerBase,
          bottom: -1,
          right: -1,
          borderBottom: `2px solid ${stroke}`,
          borderRight: `2px solid ${stroke}`,
        }}
      />
      {label && (
        <span
          className="font-mono-label"
          style={{
            position: 'absolute',
            top: -10,
            left: 18,
            padding: '1px 8px',
            backgroundColor: tone === 'light' ? 'var(--ivory)' : 'var(--olive)',
            color: tone === 'light' ? 'var(--graphite)' : 'var(--champagne)',
          }}
        >
          {label}
        </span>
      )}
      {children}
    </div>
  );
};
