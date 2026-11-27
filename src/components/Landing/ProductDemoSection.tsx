import React, { useMemo, useState } from 'react';
import { useHidexSession } from '../../context/HidexSessionContext';
import { detectSensitiveEntities } from '../../lib/detection';
import { PseudonymStore, redactText } from '../../lib/redaction';
import { SAMPLE_DATASETS } from '../../lib/samples';
import type { RedactionMode } from '../../lib/types';
import { Button } from '../ui/Button';
import { DiffPane } from '../ui/DiffPane';
import { Tabs } from '../ui/Tabs';

const DEMO_SAMPLES = SAMPLE_DATASETS.filter((s) =>
  ['student', 'hospital', 'server-log'].includes(s.id)
);

export const ProductDemoSection: React.FC = () => {
  const { openWorkspaceWithText } = useHidexSession();
  const [text, setText] = useState(DEMO_SAMPLES[0].content);
  const [mode, setMode] = useState<RedactionMode>('PARTIAL_MASK');
  const [holdReveal, setHoldReveal] = useState(false);

  const liveResult = useMemo(() => {
    const det = detectSensitiveEntities(text);
    const store = new PseudonymStore();
    const red = redactText(text, det.findings, mode, { pseudonymStore: store });
    return {
      findings: det.findings,
      sanitizedText: red.sanitizedText,
      spans: red.spans,
      replacementCount: red.replacementCount,
    };
  }, [text, mode]);

  const categoryBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    for (const f of liveResult.findings) {
      map[f.category] = (map[f.category] ?? 0) + 1;
    }
    return Object.entries(map);
  }, [liveResult.findings]);

  return (
    <section
      data-nav-tone="light"
      className="band-ivory"
      style={{
        paddingBlock: 'clamp(72px, 10vw, 136px)',
      }}
    >
      <div className="container-editorial">
        <span className="font-mono-label" style={{ color: 'var(--ink-light-muted)' }}>
          LIVE ENGINE PREVIEW
        </span>
        <h2
          className="display-section"
          style={{
            marginTop: 14,
            maxWidth: 780,
            color: 'var(--graphite)',
          }}
        >
          See what protection looks like.
        </h2>

        {/* Dark Smoked Olive product shell inside Ivory section */}
        <div
          style={{
            marginTop: 38,
            backgroundColor: 'var(--olive)',
            color: 'var(--champagne)',
            border: '1px solid var(--graphite)',
            padding: 'clamp(18px, 3vw, 30px)',
          }}
        >
          {/* Top toolbar */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
              paddingBottom: 18,
              borderBottom: '1px solid var(--hairline-dark)',
            }}
          >
            <Tabs<RedactionMode>
              tone="dark"
              ariaLabel="Mini demo redaction mode"
              value={mode}
              onChange={setMode}
              items={[
                { id: 'FULL_MASK', label: 'Full Mask' },
                { id: 'PARTIAL_MASK', label: 'Partial Mask' },
                { id: 'PSEUDONYMIZE', label: 'Pseudonyms' },
              ]}
            />

            <div
              aria-live="polite"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 8,
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
              }}
            >
              <span
                style={{
                  padding: '4px 10px',
                  border: '1px solid var(--rose-border)',
                  color: 'var(--champagne)',
                }}
              >
                {liveResult.findings.length} DETECTED
              </span>
              {categoryBreakdown.map(([cat, count]) => (
                <span
                  key={cat}
                  style={{
                    padding: '4px 8px',
                    border: '1px solid var(--hairline-dark)',
                    color: 'var(--stone)',
                  }}
                >
                  {cat}: {count}
                </span>
              ))}
            </div>
          </div>

          {/* Dual live panes */}
          <div
            className="demo-dual-panes"
            style={{
              marginTop: 20,
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 16,
            }}
          >
            <div
              style={{
                border: '1px solid var(--hairline-dark)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  borderBottom: '1px solid var(--hairline-dark)',
                  backgroundColor: 'rgba(36, 39, 32, 0.7)',
                }}
              >
                <label
                  htmlFor="mini-demo-input"
                  className="font-mono-label"
                  style={{ fontSize: 10 }}
                >
                  ORIGINAL (EDITABLE)
                </label>
                <span className="font-mono-label" style={{ fontSize: 10, color: 'var(--rose)' }}>
                  LIVE INPUT
                </span>
              </div>
              <textarea
                id="mini-demo-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={10}
                spellCheck={false}
                style={{
                  width: '100%',
                  height: 270,
                  padding: 16,
                  backgroundColor: 'rgba(36, 39, 32, 0.38)',
                  color: 'var(--champagne)',
                  border: 'none',
                  resize: 'vertical',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12.5,
                  lineHeight: 1.7,
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <DiffPane
                title="SANITIZED"
                modeLabel={mode}
                text={liveResult.sanitizedText}
                variant="sanitized"
                spans={liveResult.spans}
                maxHeight={270}
                holdRevealMask={holdReveal}
                tone="dark"
              />
            </div>
          </div>

          {/* Bottom suggestion chips & actions */}
          <div
            style={{
              marginTop: 18,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {DEMO_SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => setText(sample.content)}
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--hairline-dark)',
                    color: 'var(--champagne)',
                    padding: '7px 12px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    cursor: 'pointer',
                  }}
                >
                  {sample.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <button
                type="button"
                onPointerDown={() => setHoldReveal(true)}
                onPointerUp={() => setHoldReveal(false)}
                onPointerLeave={() => setHoldReveal(false)}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') setHoldReveal(true);
                }}
                onKeyUp={() => setHoldReveal(false)}
                style={{
                  background: 'transparent',
                  border: '1px solid var(--hairline-dark-strong)',
                  color: holdReveal ? 'var(--rose)' : 'var(--stone)',
                  padding: '9px 14px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10.5,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  userSelect: 'none',
                }}
                title="Shows category & length mask only — never original values"
              >
                {holdReveal ? 'HOLDING: TYPE & LENGTH MASK' : 'HOLD TO PREVIEW MASKED SHAPE'}
              </button>

              <Button
                variant="rose"
                size="md"
                onClick={() => openWorkspaceWithText(text, 'demo-preview.txt')}
              >
                Try It Yourself →
              </Button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 880px) {
          .demo-dual-panes {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};
