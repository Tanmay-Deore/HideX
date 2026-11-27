import React, { useState } from 'react';
import type { RedactionMode } from '../../lib/types';
import { ScrambleText } from '../ui/ScrambleText';
import { Tabs } from '../ui/Tabs';

const MODE_DEMO: Record<
  RedactionMode,
  {
    source: string;
    result: string;
    secondSource?: string;
    secondResult?: string;
    explain: string;
  }
> = {
  FULL_MASK: {
    source: 'citizen@example.com',
    result: '[REDACTED]',
    explain:
      'Replaces every matched sensitive value with a uniform [REDACTED] token for strict external sharing.',
  },
  PARTIAL_MASK: {
    source: '9876543210',
    result: 'XXXXXX3210',
    explain:
      'Preserves at most the final four characters or non-identifying domain/prefix so verification teams keep minimal context.',
  },
  PSEUDONYMIZE: {
    source: 'citizen@example.com',
    result: 'USER_01',
    secondSource: 'citizen@example.com (again)',
    secondResult: 'USER_01',
    explain:
      'Maps normalized repeats to consistent in-memory placeholders (USER_01, PHONE_01) across a document or CSV.',
  },
};

export const ModesSection: React.FC = () => {
  const [mode, setMode] = useState<RedactionMode>('FULL_MASK');
  const demo = MODE_DEMO[mode];

  return (
    <section
      data-nav-tone="dark"
      className="band-olive"
      style={{
        paddingBlock: 'clamp(76px, 10vw, 138px)',
      }}
    >
      <div className="container-editorial">
        <span className="font-mono-label" style={{ color: 'var(--stone)' }}>
          THREE REDACTION MODES
        </span>
        <h2
          className="display-section"
          style={{
            marginTop: 14,
            maxWidth: 880,
            color: 'var(--champagne)',
          }}
        >
          Different information. Different levels of protection.
        </h2>

        <div style={{ marginTop: 36 }}>
          <Tabs<RedactionMode>
            tone="dark"
            ariaLabel="Redaction modes demonstration"
            value={mode}
            onChange={setMode}
            items={[
              { id: 'FULL_MASK', label: 'Full Mask' },
              { id: 'PARTIAL_MASK', label: 'Partial Mask' },
              { id: 'PSEUDONYMIZE', label: 'Pseudonyms' },
            ]}
          />
        </div>

        <div
          style={{
            marginTop: 32,
            borderTop: '1px solid var(--hairline-dark)',
            borderBottom: '1px solid var(--hairline-dark)',
            paddingBlock: 'clamp(28px, 5vw, 48px)',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '12px 24px',
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(20px, 3vw, 38px)',
              letterSpacing: '-0.02em',
            }}
          >
            <span style={{ opacity: 0.65 }}>{demo.source}</span>
            <span style={{ color: 'var(--rose)' }} aria-hidden="true">
              →
            </span>
            <span
              style={{
                borderBottom: '2px solid var(--rose)',
                paddingBottom: 2,
                fontWeight: 600,
              }}
            >
              <ScrambleText text={demo.result} />
            </span>
          </div>

          {demo.secondSource && demo.secondResult && (
            <div
              style={{
                marginTop: 18,
                paddingLeft: 18,
                borderLeft: '1px solid var(--champagne)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '8px 20px',
                fontFamily: 'var(--font-mono)',
                fontSize: 'clamp(16px, 2vw, 24px)',
              }}
            >
              <span style={{ opacity: 0.58 }}>{demo.secondSource}</span>
              <span style={{ color: 'var(--rose)' }} aria-hidden="true">
                →
              </span>
              <span style={{ color: 'var(--sage)', fontWeight: 600 }}>
                <ScrambleText text={demo.secondResult} />
              </span>
              <span className="font-mono-label" style={{ fontSize: 10, opacity: 0.72 }}>
                CONSISTENT IN-MEMORY LINK
              </span>
            </div>
          )}

          <p
            style={{
              margin: '24px 0 0',
              fontSize: 16,
              color: 'var(--champagne)',
              opacity: 0.9,
              maxWidth: 620,
            }}
          >
            {demo.explain}
          </p>

          <p
            className="font-mono-label"
            style={{
              marginTop: 16,
              fontSize: 10.5,
              color: 'var(--stone)',
            }}
          >
            NOTE: Pseudonymization is not irreversible anonymization.
          </p>
        </div>
      </div>
    </section>
  );
};
