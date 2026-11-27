import React from 'react';

interface HidexLogoProps {
  size?: number;
  showWordmark?: boolean;
  tone?: 'dark' | 'light';
}

export const HidexLogo: React.FC<HidexLogoProps> = ({
  size = 26,
  showWordmark = true,
  tone = 'dark',
}) => {
  const strokeColor = tone === 'dark' ? 'var(--champagne)' : 'var(--graphite)';
  const textColor = tone === 'dark' ? 'var(--champagne)' : 'var(--graphite)';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        color: textColor,
        userSelect: 'none',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="28"
          height="28"
          stroke={strokeColor}
          strokeWidth="1.5"
        />
        {/* Slightly offset diagonal strips forming an X */}
        <path
          d="M7.5 10L20.5 23"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinecap="square"
        />
        <path
          d="M24.5 9.5L11.5 22.5"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinecap="square"
        />
        {/* Single Rose Voltage detected point in upper-right gap */}
        <circle cx="23" cy="9" r="2.2" fill="var(--rose)" />
      </svg>
      {showWordmark && (
        <span
          style={{
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            fontSize: 15,
            letterSpacing: '0.1em',
            lineHeight: 1,
          }}
        >
          HIDEX
        </span>
      )}
    </span>
  );
};
