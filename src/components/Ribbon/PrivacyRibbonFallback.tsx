import React from 'react';

interface SheetSpec {
  id: number;
  x: number;
  y: number;
  rot: number;
  redacted: boolean;
  label?: string;
}

const SHEETS: SheetSpec[] = [
  { id: 1, x: 34, y: -12, rot: -16, redacted: false },
  { id: 2, x: 58, y: 58, rot: -8, redacted: false, label: 'EMAIL' },
  { id: 3, x: 24, y: 132, rot: 5, redacted: true, label: 'PAN' },
  { id: 4, x: 64, y: 206, rot: 12, redacted: true, label: 'AADHAAR' },
  { id: 5, x: 30, y: 280, rot: -6, redacted: true, label: 'CARD' },
  { id: 6, x: 54, y: 356, rot: 7, redacted: true },
];

export const PrivacyRibbonFallback: React.FC<{ isMobile?: boolean }> = ({
  isMobile = false,
}) => {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'visible',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
      }}
    >
      <svg
        viewBox="0 0 380 460"
        fill="none"
        style={{
          width: isMobile ? '280px' : '100%',
          maxWidth: 440,
          height: 'auto',
          overflow: 'visible',
        }}
      >
        {/* Flowing continuous S-curve titanium spine */}
        <path
          d="M 140 -20 C 260 60, 120 180, 230 270 C 310 340, 170 420, 250 490"
          stroke="var(--champagne)"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        <path
          d="M 164 -20 C 284 60, 144 180, 254 270 C 334 340, 194 420, 274 490"
          stroke="var(--champagne)"
          strokeOpacity="0.16"
          strokeWidth="1"
        />

        {SHEETS.map((sheet, idx) => (
          <g
            key={sheet.id}
            transform={`translate(${sheet.x}, ${sheet.y}) rotate(${sheet.rot} 110 42)`}
            style={{
              animation: `hidexRibbonFloat ${6 + idx * 0.7}s ease-in-out infinite alternate`,
            }}
          >
            <rect
              x="40"
              y="10"
              width="196"
              height="94"
              fill="#343A2E"
              fillOpacity="0.92"
              stroke="var(--champagne)"
              strokeOpacity={sheet.redacted ? 0.65 : 0.34}
              strokeWidth="1.2"
            />
            {/* Metallic top strip */}
            <rect
              x="40"
              y="10"
              width="196"
              height="3"
              fill="var(--champagne)"
              fillOpacity={sheet.redacted ? 0.8 : 0.25}
            />
            {/* Ruled text lines / redaction bars */}
            <line
              x1="58"
              y1="32"
              x2="164"
              y2="32"
              stroke="var(--champagne)"
              strokeOpacity="0.3"
              strokeWidth="2"
            />
            {sheet.redacted ? (
              <>
                <rect x="58" y="44" width="136" height="10" fill="var(--champagne)" />
                <rect
                  x="58"
                  y="64"
                  width="108"
                  height="10"
                  fill="var(--champagne)"
                  fillOpacity="0.88"
                />
              </>
            ) : (
              <>
                <line
                  x1="58"
                  y1="49"
                  x2="192"
                  y2="49"
                  stroke="var(--champagne)"
                  strokeOpacity="0.28"
                  strokeWidth="2"
                />
                <line
                  x1="58"
                  y1="67"
                  x2="154"
                  y2="67"
                  stroke="var(--champagne)"
                  strokeOpacity="0.22"
                  strokeWidth="2"
                />
              </>
            )}

            {sheet.label && (
              <>
                <circle cx="218" cy="49" r="3.5" fill="var(--rose)" />
                <line
                  x1="218"
                  y1="49"
                  x2="256"
                  y2="36"
                  stroke="var(--champagne)"
                  strokeOpacity="0.38"
                  strokeWidth="0.9"
                />
                <text
                  x="260"
                  y="39"
                  fill="var(--champagne)"
                  fontFamily="var(--font-mono)"
                  fontSize="9.5"
                  letterSpacing="0.14em"
                >
                  {sheet.label}
                </text>
              </>
            )}
          </g>
        ))}
      </svg>
      <style>{`
        @keyframes hidexRibbonFloat {
          0% { transform: translateY(0px); }
          100% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
};
