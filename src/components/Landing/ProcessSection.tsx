import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CropFrame } from '../ui/CropFrame';
import { Stamp } from '../ui/Stamp';

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    num: '01',
    title: 'DETECT',
    desc: 'Emails, phone numbers, IPv4/IPv6, PAN, Aadhaar-format values and Luhn-validated card candidates.',
  },
  {
    num: '02',
    title: 'REVIEW',
    desc: 'Inspect each finding and judge whether it is necessary for the stated purpose.',
  },
  {
    num: '03',
    title: 'PROTECT',
    desc: 'Pick a redaction mode and export a sanitized document with a zero-PII audit receipt.',
  },
];

export const ProcessSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const reduce =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.reduceMotion === 'true';
    const isDesktop = window.innerWidth >= 960;

    if (reduce || !isDesktop || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 20%',
        end: 'bottom 80%',
        onUpdate: (self) => {
          const p = self.progress;
          const idx = p < 0.33 ? 0 : p < 0.67 ? 1 : 2;
          setActiveStep(idx);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      data-nav-tone="light"
      className="band-ivory"
      style={{
        paddingBlock: 'clamp(72px, 10vw, 140px)',
      }}
    >
      <div className="container-editorial">
        <span className="font-mono-label" style={{ color: 'var(--ink-light-muted)' }}>
          HOW HIDEX WORKS
        </span>
        <h2
          className="display-section"
          style={{
            marginTop: 14,
            maxWidth: 820,
            color: 'var(--graphite)',
          }}
        >
          Three steps. A better way to protect information.
        </h2>

        <div
          className="process-grid"
          style={{
            marginTop: 'clamp(42px, 6vw, 72px)',
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.05fr)',
            gap: 'clamp(32px, 5vw, 72px)',
            alignItems: 'start',
          }}
        >
          {/* Left: stacked giant list with active solid and others ghosted */}
          <div style={{ position: 'relative', display: 'grid', gap: 18 }}>
            {/* Animated hairline connector */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                top: 10,
                bottom: 10,
                width: 1,
                backgroundColor: 'var(--hairline-light)',
              }}
            >
              <span
                style={{
                  display: 'block',
                  width: 2,
                  height: `${((activeStep + 1) / STEPS.length) * 100}%`,
                  backgroundColor: 'var(--rose)',
                  transition: 'height 0.42s var(--ease-signature)',
                }}
              />
            </div>

            {STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  aria-pressed={isActive}
                  style={{
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    padding: '10px 0 10px 28px',
                    cursor: 'pointer',
                    color: isActive ? 'var(--graphite)' : 'var(--ink-light-ghost)',
                    transition: 'color 0.3s ease',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: 16,
                    }}
                  >
                    <span
                      className="font-mono-label"
                      style={{
                        color: isActive ? 'var(--rose)' : 'inherit',
                      }}
                    >
                      {step.num}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: 'clamp(36px, 4.6vw, 66px)',
                        fontWeight: 600,
                        lineHeight: 0.96,
                        letterSpacing: '-0.03em',
                      }}
                    >
                      {step.title}
                    </span>
                  </div>
                  <p
                    style={{
                      margin: '10px 0 0',
                      fontSize: 15,
                      lineHeight: 1.5,
                      maxWidth: 460,
                      color: isActive
                        ? 'var(--ink-light-muted)'
                        : 'var(--ink-light-ghost)',
                      transition: 'color 0.3s ease',
                    }}
                  >
                    {step.desc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: sticky mockup inside CropFrame */}
          <div style={{ position: 'sticky', top: 108 }}>
            <CropFrame
              tone="light"
              label={`STEP ${STEPS[activeStep].num} · ${STEPS[activeStep].title}`}
              style={{
                padding: '28px 24px',
                backgroundColor: 'rgba(255, 255, 255, 0.46)',
                minHeight: 340,
              }}
            >
              {activeStep === 0 && (
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5, lineHeight: 1.85 }}>
                  <div style={{ marginBottom: 14, opacity: 0.65, fontSize: 10.5 }}>
                    LIVE PATTERN SCANNER · 7 DETERMINISTIC RULES
                  </div>
                  <div>
                    Applicant: Aarav Mehta (
                    <mark
                      style={{
                        backgroundColor: 'var(--rose-tint)',
                        borderBottom: '2px solid var(--rose)',
                        color: 'var(--graphite)',
                        padding: '1px 4px',
                      }}
                    >
                      aarav@example.com
                    </mark>
                    )
                  </div>
                  <div>
                    Phone:{' '}
                    <mark
                      style={{
                        backgroundColor: 'var(--rose-tint)',
                        borderBottom: '2px solid var(--rose)',
                        color: 'var(--graphite)',
                        padding: '1px 4px',
                      }}
                    >
                      +91 98765 43210
                    </mark>
                  </div>
                  <div>
                    Tax PAN:{' '}
                    <mark
                      style={{
                        backgroundColor: 'var(--rose-tint)',
                        borderBottom: '2px solid var(--rose)',
                        color: 'var(--graphite)',
                        padding: '1px 4px',
                      }}
                    >
                      ABCDE1234F
                    </mark>{' '}
                    · Card:{' '}
                    <mark
                      style={{
                        backgroundColor: 'var(--rose-tint)',
                        borderBottom: '2px solid var(--rose)',
                        color: 'var(--graphite)',
                        padding: '1px 4px',
                      }}
                    >
                      4111-1111-1111-1111
                    </mark>
                  </div>
                  <div style={{ marginTop: 18, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {['EMAIL · RFC', 'PHONE · IN', 'PAN · VALID', 'CARD · LUHN'].map((b) => (
                      <span
                        key={b}
                        style={{
                          fontSize: 10,
                          padding: '3px 8px',
                          border: '1px solid var(--rose-border)',
                        }}
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {activeStep === 1 && (
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                  <div style={{ marginBottom: 14, opacity: 0.65, fontSize: 10.5 }}>
                    HUMAN REVIEW & PURPOSE CHECKLIST
                  </div>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {[
                      { k: 'EMAIL', v: 'aarav@example.com', checked: true, note: 'Include in mask' },
                      { k: 'PHONE', v: '+91 98765 43210', checked: true, note: 'Partial last-4' },
                      { k: 'PAN', v: 'ABCDE1234F', checked: true, note: 'Holder: Individual' },
                      { k: 'AADHAAR', v: '2345 6789 0123', checked: false, note: 'Manual review' },
                    ].map((row) => (
                      <div
                        key={row.k}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '20px 76px 1fr auto',
                          alignItems: 'center',
                          gap: 10,
                          padding: '8px 10px',
                          border: '1px solid var(--hairline-light)',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: 14,
                            height: 14,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '1px solid var(--graphite)',
                            backgroundColor: row.checked ? 'var(--olive)' : 'transparent',
                            color: 'var(--champagne)',
                            fontSize: 10,
                          }}
                        >
                          {row.checked ? '✓' : ''}
                        </span>
                        <span style={{ fontWeight: 600 }}>{row.k}</span>
                        <span>{row.v}</span>
                        <span style={{ opacity: 0.68, fontSize: 10.5 }}>{row.note}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                <div style={{ position: 'relative', fontFamily: 'var(--font-mono)', fontSize: 12.5, lineHeight: 1.85 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: 16,
                    }}
                  >
                    <span style={{ opacity: 0.65, fontSize: 10.5 }}>
                      SANITIZED EXPORT · PARTIAL MASK
                    </span>
                    <Stamp text="SANITIZED" tone="rose" />
                  </div>
                  <div>Applicant: Aarav Mehta (a*****@example.com)</div>
                  <div>Phone: XXXXXX3210</div>
                  <div>Tax PAN: XXXXX1234X · Card: XXXX-XXXX-XXXX-1111</div>
                  <div
                    style={{
                      marginTop: 22,
                      paddingTop: 12,
                      borderTop: '1px dashed var(--hairline-light-strong)',
                      fontSize: 10.5,
                      color: 'var(--olive)',
                    }}
                  >
                    AUDIT RECEIPT GENERATED · 0 ORIGINAL PII VALUES STORED
                  </div>
                </div>
              )}
            </CropFrame>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .process-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};
