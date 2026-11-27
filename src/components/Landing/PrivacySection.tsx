import React, { useEffect, useState } from 'react';
import { getNetworkSnapshot, subscribeNetworkMonitor } from '../../lib/networkMonitor';

const FAQS = [
  {
    q: 'Is my document uploaded?',
    a: 'No. Reading, pattern detection, masking, pseudonymization, and CSV cell processing all run directly in your browser memory via a local Web Worker.',
  },
  {
    q: 'Can pseudonyms be reversed?',
    a: 'HIDEX keeps the active pseudonym map only in volatile JavaScript memory for your active document session and drops it when cleared or closed. However, pseudonymization is not irreversible anonymization — repeated records share identifiers within the exported file.',
  },
  {
    q: 'Does HIDEX guarantee compliance?',
    a: 'No — HIDEX is a deterministic technical privacy tool, not legal advice or a regulatory compliance certification. Purpose Lens uses transparent, editable rules as guidance.',
  },
  {
    q: 'What happens when I clear the session?',
    a: 'Clear Session replaces document text, clears detection arrays and in-memory pseudonym Maps, resets logs and receipts, and revokes any download blob URLs.',
  },
];

export const PrivacySection: React.FC = () => {
  const [netSnapshot, setNetSnapshot] = useState(getNetworkSnapshot);
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  useEffect(() => {
    return subscribeNetworkMonitor(setNetSnapshot);
  }, []);

  return (
    <section
      id="privacy"
      data-nav-tone="dark"
      className="band-olive"
      style={{
        paddingBlock: 'clamp(76px, 10vw, 138px)',
      }}
    >
      <div className="container-editorial">
        <span className="font-mono-label" style={{ color: 'var(--stone)' }}>
          LOCAL-FIRST ARCHITECTURE
        </span>
        <h2
          className="display-section"
          style={{
            marginTop: 14,
            maxWidth: 720,
            color: 'var(--champagne)',
          }}
        >
          Your data stays yours.
        </h2>

        {/* Three hairline-separated points */}
        <div
          className="privacy-pillars-grid"
          style={{
            marginTop: 48,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            borderTop: '1px solid var(--hairline-dark)',
            borderBottom: '1px solid var(--hairline-dark)',
          }}
        >
          {[
            {
              label: 'LOCAL-FIRST PROCESSING',
              copy: 'Sensitive text is parsed, scanned, and sanitized directly inside your browser.',
            },
            {
              label: 'NO EXTERNAL AI TRANSMISSION',
              copy: 'No external AI API or cloud backend is called for the core sanitization workflow.',
            },
            {
              label: 'SESSION CONTROL',
              copy: 'Clear the active document and in-memory pseudonym mapping whenever you finish.',
            },
          ].map((item, idx) => (
            <div
              key={item.label}
              style={{
                padding: '28px 24px 28px 0',
                paddingLeft: idx > 0 ? 24 : 0,
                borderLeft: idx > 0 ? '1px solid var(--hairline-dark)' : 'none',
              }}
            >
              <div className="font-mono-label" style={{ color: 'var(--champagne)' }}>
                {item.label}
              </div>
              <p
                style={{
                  margin: '10px 0 0',
                  fontSize: 15,
                  lineHeight: 1.55,
                  color: 'var(--stone)',
                }}
              >
                {item.copy}
              </p>
            </div>
          ))}
        </div>

        {/* Live "Prove it" Network Monitor */}
        <div
          style={{
            marginTop: 32,
            border: '1px solid var(--hairline-dark-strong)',
            backgroundColor: 'rgba(36, 39, 32, 0.55)',
            padding: '20px 24px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 18,
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '999px',
                  backgroundColor: 'var(--sage)',
                }}
              />
              <span className="font-mono-label" style={{ color: 'var(--champagne)' }}>
                PROVE IT · LIVE SESSION NETWORK MONITOR
              </span>
            </div>
            <p
              style={{
                margin: '6px 0 0',
                fontSize: 13.5,
                color: 'var(--stone)',
              }}
            >
              Runtime fetch / XHR / sendBeacon instrumentation plus strict{' '}
              <code>connect-src &apos;self&apos;</code> CSP. All fonts are bundled locally.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 24,
              fontFamily: 'var(--font-mono)',
            }}
          >
            <div>
              <div style={{ fontSize: 10, color: 'var(--stone)' }}>
                REQUESTS CONTAINING YOUR DOCUMENT
              </div>
              <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--sage)' }}>
                {netSnapshot.documentPayloadRequests}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: 'var(--stone)' }}>
                EXTERNAL API CALLS
              </div>
              <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--champagne)' }}>
                {netSnapshot.externalRequests}
              </div>
            </div>
          </div>
        </div>

        {/* Accordion FAQ */}
        <div style={{ marginTop: 64 }}>
          <div className="font-mono-label" style={{ color: 'var(--stone)', marginBottom: 18 }}>
            FREQUENTLY ASKED QUESTIONS
          </div>
          <div style={{ borderTop: '1px solid var(--hairline-dark)' }}>
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.q}
                  style={{ borderBottom: '1px solid var(--hairline-dark)' }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    style={{
                      width: '100%',
                      padding: '22px 0',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--champagne)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 16,
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: 'clamp(18px, 2vw, 24px)',
                        fontWeight: 500,
                      }}
                    >
                      {item.q}
                    </span>
                    <span
                      aria-hidden="true"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 22,
                        color: isOpen ? 'var(--rose)' : 'var(--champagne)',
                        transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                        transition: 'transform 0.25s var(--ease-signature)',
                        flexShrink: 0,
                      }}
                    >
                      +
                    </span>
                  </button>
                  {isOpen && (
                    <div
                      style={{
                        paddingBottom: 22,
                        maxWidth: 740,
                        fontSize: 15.5,
                        lineHeight: 1.6,
                        color: 'var(--stone)',
                      }}
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .privacy-pillars-grid {
            grid-template-columns: 1fr !important;
          }
          .privacy-pillars-grid > div {
            border-left: none !important;
            border-top: 1px solid var(--hairline-dark);
            padding-left: 0 !important;
          }
          .privacy-pillars-grid > div:first-child {
            border-top: none;
          }
        }
      `}</style>
    </section>
  );
};
