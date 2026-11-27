import React, { useState } from 'react';

interface ChipSpec {
  id: string;
  label: string;
  rawExample: string;
  maskedExample: string;
  rotation: number;
  offsetY: number;
}

const CHIPS: ChipSpec[] = [
  {
    id: 'email',
    label: 'EMAIL',
    rawExample: 'citizen@example.com',
    maskedExample: 'c*****@example.com',
    rotation: -4.5,
    offsetY: 12,
  },
  {
    id: 'phone',
    label: 'PHONE',
    rawExample: '+91 98765 43210',
    maskedExample: 'XXXXXX3210',
    rotation: 3.2,
    offsetY: -8,
  },
  {
    id: 'ipv4',
    label: 'IPV4',
    rawExample: '192.0.2.44',
    maskedExample: '192.0.X.X',
    rotation: -2.4,
    offsetY: 18,
  },
  {
    id: 'ipv6',
    label: 'IPV6',
    rawExample: '2001:db8::1',
    maskedExample: '2001:0db8:XXXX:…',
    rotation: 4.8,
    offsetY: -12,
  },
  {
    id: 'pan',
    label: 'PAN',
    rawExample: 'ABCDE1234F',
    maskedExample: 'XXXXX1234X',
    rotation: -3.6,
    offsetY: 10,
  },
  {
    id: 'aadhaar',
    label: 'AADHAAR',
    rawExample: '2345 6789 0123',
    maskedExample: 'XXXX XXXX 0123',
    rotation: 2.8,
    offsetY: -14,
  },
  {
    id: 'card',
    label: 'CARD · LUHN',
    rawExample: '4111-1111-1111-1111',
    maskedExample: 'XXXX-XXXX-XXXX-1111',
    rotation: -2.2,
    offsetY: 8,
  },
];

export const DataTypesSection: React.FC = () => {
  const [aligned, setAligned] = useState(false);

  return (
    <section
      data-nav-tone="light"
      className="band-ivory"
      style={{
        paddingBlock: 'clamp(72px, 10vw, 132px)',
        overflow: 'hidden',
      }}
    >
      <div className="container-editorial">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div>
            <span className="font-mono-label" style={{ color: 'var(--ink-light-muted)' }}>
              SUPPORTED IDENTIFIERS
            </span>
            <h2
              className="display-section"
              style={{
                marginTop: 14,
                maxWidth: 780,
                color: 'var(--graphite)',
              }}
            >
              Seven kinds of exposure. One calm place to handle them.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setAligned((v) => !v)}
            className="font-mono-label"
            style={{
              padding: '9px 14px',
              background: aligned ? 'var(--graphite)' : 'transparent',
              color: aligned ? 'var(--champagne)' : 'var(--graphite)',
              border: '1px solid var(--hairline-light-strong)',
              cursor: 'pointer',
              minHeight: 40,
            }}
          >
            {aligned ? 'GRID ALIGNED' : 'SNAP INTO GRID'}
          </button>
        </div>

        <div
          onMouseEnter={() => setAligned(true)}
          onMouseLeave={() => setAligned(false)}
          style={{
            marginTop: 'clamp(42px, 6vw, 68px)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: aligned ? 14 : 24,
            transition: 'gap 0.45s var(--ease-signature)',
          }}
        >
          {CHIPS.map((chip) => (
            <div
              key={chip.id}
              data-redactable="true"
              style={{
                padding: '20px 18px',
                border: '1px solid var(--hairline-light-strong)',
                backgroundColor: 'rgba(255, 255, 255, 0.5)',
                transform: aligned
                  ? 'rotate(0deg) translate3d(0, 0, 0)'
                  : `rotate(${chip.rotation}deg) translate3d(0, ${chip.offsetY}px, 0)`,
                transition: 'transform 0.52s var(--ease-signature), border-color 0.2s ease',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span className="font-mono-label" style={{ fontSize: 11 }}>
                  {chip.label}
                </span>
                <span
                  aria-hidden="true"
                  style={{
                    width: 6,
                    height: 6,
                    backgroundColor: aligned ? 'var(--sage)' : 'var(--rose)',
                  }}
                />
              </div>

              <div
                style={{
                  marginTop: 14,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11.5,
                  color: 'var(--ink-light-muted)',
                  textDecoration: aligned ? 'line-through' : 'none',
                  opacity: aligned ? 0.55 : 0.9,
                }}
              >
                {chip.rawExample}
              </div>

              <div
                style={{
                  marginTop: 6,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: 'var(--graphite)',
                  opacity: aligned ? 1 : 0.72,
                  transition: 'opacity 0.3s ease',
                }}
              >
                → {chip.maskedExample}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
