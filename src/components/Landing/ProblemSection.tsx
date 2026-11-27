import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DotMatrixField } from '../DotMatrixField/DotMatrixField';
import { Odometer } from '../ui/Odometer';
import { Reveal } from '../ui/Reveal';

gsap.registerPlugin(ScrollTrigger);

const STATEMENT_WORDS = ['Most', 'forms', 'still', 'ask', 'for', 'everything.'];

const DOC_FIELDS = [
  { label: 'FULL NAME', exposed: 'Aarav Mehta', masked: 'Aarav Mehta', sensitive: false },
  { label: 'EMAIL', exposed: 'aarav.mehta@example.com', masked: 'a*****@example.com', sensitive: true },
  { label: 'MOBILE', exposed: '+91 98765 43210', masked: 'XXXXXX3210', sensitive: true },
  { label: 'PAN ID', exposed: 'ABCDE1234F', masked: 'XXXXX1234X', sensitive: true },
  { label: 'AADHAAR', exposed: '2345 6789 0123', masked: 'XXXX XXXX 0123', sensitive: true },
];

export const ProblemSection: React.FC = () => {
  const statementRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<HTMLDivElement>(null);
  const [lensPos, setLensPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 160,
    y: 120,
    active: false,
  });

  useEffect(() => {
    const reduce =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.reduceMotion === 'true';
    if (reduce || !statementRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.problem-scrub-word',
        { opacity: 0.16, y: 12 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: statementRef.current,
            start: 'top 78%',
            end: 'center 42%',
            scrub: 0.6,
          },
        }
      );

      gsap.fromTo(
        '.problem-bracket-row',
        { opacity: 0.55 },
        {
          opacity: 1,
          stagger: 0.15,
          scrollTrigger: {
            trigger: docRef.current,
            start: 'top 75%',
            end: 'bottom 55%',
            scrub: 0.4,
          },
        }
      );
    }, statementRef);

    return () => ctx.revert();
  }, []);

  const handleDocPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setLensPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <>
      {/* Dark beat: centered word-scrubbed sentence */}
      <section
        ref={statementRef}
        data-nav-tone="dark"
        className="band-olive"
        style={{
          position: 'relative',
          minHeight: '62vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingBlock: 'clamp(80px, 14vh, 160px)',
          overflow: 'hidden',
        }}
      >
        <DotMatrixField variant="statement" />
        <div
          className="container-editorial"
          style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}
        >
          <p
            className="display-section"
            style={{
              maxWidth: 920,
              margin: '0 auto',
              color: 'var(--champagne)',
              lineHeight: 1.02,
            }}
          >
            {STATEMENT_WORDS.map((word, idx) => (
              <span
                key={idx}
                className="problem-scrub-word"
                style={{ display: 'inline-block', marginRight: '0.26em' }}
              >
                {word}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* Hard cut to Warm Ivory */}
      <section
        data-nav-tone="light"
        className="band-ivory"
        style={{
          paddingBlock: 'clamp(72px, 10vw, 136px)',
        }}
      >
        <div className="container-editorial">
          <Reveal>
            <h2
              className="display-section"
              style={{
                maxWidth: 960,
                color: 'var(--graphite)',
              }}
            >
              Your data should not reveal{' '}
              <span
                style={{
                  position: 'relative',
                  display: 'inline-block',
                }}
              >
                more
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 2,
                    height: 4,
                    backgroundColor: 'var(--rose)',
                  }}
                />
              </span>{' '}
              than it needs to.
            </h2>
          </Reveal>

          <div
            className="problem-two-col"
            style={{
              marginTop: 'clamp(42px, 6vw, 76px)',
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 0.9fr) minmax(0, 1.1fr)',
              gap: 'clamp(28px, 5vw, 72px)',
              alignItems: 'center',
            }}
          >
            <div>
              <p
                style={{
                  fontSize: 'clamp(17px, 1.5vw, 21px)',
                  lineHeight: 1.55,
                  color: 'var(--graphite)',
                  maxWidth: 460,
                  margin: 0,
                }}
              >
                Organizations collect personal information every day. But not
                every field needs to be exposed, shared or retained.
              </p>

              <p
                className="font-mono-label"
                style={{
                  marginTop: 22,
                  fontSize: 10.5,
                  color: 'var(--ink-light-muted)',
                }}
              >
                HOVER DOCUMENT TO INSPECT REDACTION LENS
              </p>
            </div>

            {/* Interactive Document Illustration with Hover Redaction Lens */}
            <div
              ref={docRef}
              onPointerMove={handleDocPointerMove}
              onPointerLeave={() => setLensPos((p) => ({ ...p, active: false }))}
              style={{
                position: 'relative',
                border: '1px solid var(--hairline-light-strong)',
                backgroundColor: 'rgba(255, 255, 255, 0.45)',
                padding: '26px 24px',
                overflow: 'hidden',
                cursor: 'crosshair',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid var(--hairline-light)',
                  paddingBottom: 12,
                  marginBottom: 16,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10.5,
                }}
              >
                <span>INTAKE_RECORD_04.TXT</span>
                <span style={{ color: 'var(--rose)' }}>4 SENSITIVE FIELDS</span>
              </div>

              <div style={{ display: 'grid', gap: 12 }}>
                {DOC_FIELDS.map((field) => (
                  <div
                    key={field.label}
                    className="problem-bracket-row"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '94px 1fr auto',
                      alignItems: 'center',
                      gap: 12,
                      padding: '8px 10px',
                      border: field.sensitive
                        ? '1px solid var(--rose-border)'
                        : '1px solid var(--hairline-light)',
                      backgroundColor: field.sensitive
                        ? 'rgba(243, 59, 145, 0.04)'
                        : 'transparent',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 12,
                    }}
                  >
                    <span style={{ opacity: 0.65, fontSize: 10.5 }}>{field.label}</span>
                    <span>{field.exposed}</span>
                    {field.sensitive && (
                      <span
                        style={{
                          fontSize: 9.5,
                          color: 'var(--rose)',
                          letterSpacing: '0.1em',
                        }}
                      >
                        EXPOSED
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Hover Redaction Lens circular overlay showing masked values inside lens */}
              {lensPos.active && (
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'var(--olive)',
                    color: 'var(--champagne)',
                    padding: '26px 24px',
                    pointerEvents: 'none',
                    clipPath: `circle(78px at ${lensPos.x}px ${lensPos.y}px)`,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderBottom: '1px solid var(--hairline-dark)',
                      paddingBottom: 12,
                      marginBottom: 16,
                      fontFamily: 'var(--font-mono)',
                      fontSize: 10.5,
                    }}
                  >
                    <span>HIDEX REDACTION LENS</span>
                    <span style={{ color: 'var(--sage)' }}>PROTECTED</span>
                  </div>
                  <div style={{ display: 'grid', gap: 12 }}>
                    {DOC_FIELDS.map((field) => (
                      <div
                        key={field.label}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '94px 1fr auto',
                          alignItems: 'center',
                          gap: 12,
                          padding: '8px 10px',
                          border: field.sensitive
                            ? '1px solid var(--champagne)'
                            : '1px solid var(--hairline-dark)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: 12,
                        }}
                      >
                        <span style={{ opacity: 0.65, fontSize: 10.5 }}>
                          {field.label}
                        </span>
                        <span
                          style={{
                            backgroundColor: field.sensitive
                              ? 'var(--champagne)'
                              : 'transparent',
                            color: field.sensitive
                              ? 'var(--graphite)'
                              : 'var(--champagne)',
                            padding: field.sensitive ? '1px 6px' : 0,
                            fontWeight: field.sensitive ? 600 : 400,
                          }}
                        >
                          {field.masked}
                        </span>
                        {field.sensitive && (
                          <span style={{ fontSize: 9.5, color: 'var(--sage)' }}>
                            SAFE
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Three hairline-separated mono pillars */}
          <div
            className="problem-three-col"
            style={{
              marginTop: 'clamp(52px, 7vw, 88px)',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              borderTop: '1px solid var(--hairline-light)',
              borderBottom: '1px solid var(--hairline-light)',
            }}
          >
            {[
              {
                title: 'TOO MUCH DATA',
                copy: 'Forms routinely gather tax IDs and phone numbers even for simple event or library access.',
              },
              {
                title: 'SENSITIVE EXPOSURE',
                copy: 'Unmasked CSV exports and support logs carry raw PAN, Aadhaar, and card numbers across folders.',
              },
              {
                title: 'UNNECESSARY COLLECTION',
                copy: 'Once excess personal records are stored, every downstream spreadsheet inherits the risk.',
              },
            ].map((item, idx) => (
              <div
                key={item.title}
                style={{
                  padding: '28px 24px 28px 0',
                  paddingLeft: idx > 0 ? 24 : 0,
                  borderLeft: idx > 0 ? '1px solid var(--hairline-light)' : 'none',
                }}
              >
                <div className="font-mono-label" style={{ fontSize: 11 }}>
                  {item.title}
                </div>
                <p
                  style={{
                    margin: '10px 0 0',
                    fontSize: 14.5,
                    color: 'var(--ink-light-muted)',
                    lineHeight: 1.55,
                  }}
                >
                  {item.copy}
                </p>
              </div>
            ))}
          </div>

          {/* Three computed Odometer stat columns */}
          <div
            className="problem-three-col"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              borderBottom: '1px solid var(--hairline-light)',
            }}
          >
            {[
              {
                val: 7,
                label: 'DETECTION CATEGORIES',
                note: 'Email, Indian Phone, IPv4, IPv6, PAN, Aadhaar-format, Luhn Cards',
              },
              {
                val: 3,
                label: 'REDACTION MODES',
                note: 'Full Mask, Type-Specific Partial Mask, Consistent Pseudonyms',
              },
              {
                val: 0,
                label: 'BYTES SENT TO A SERVER',
                note: 'All parsing, detection, and sanitization runs locally in browser memory',
              },
            ].map((stat, idx) => (
              <div
                key={stat.label}
                style={{
                  padding: '36px 24px 36px 0',
                  paddingLeft: idx > 0 ? 24 : 0,
                  borderLeft: idx > 0 ? '1px solid var(--hairline-light)' : 'none',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 'clamp(48px, 6vw, 84px)',
                    fontWeight: 600,
                    lineHeight: 0.95,
                    letterSpacing: '-0.04em',
                  }}
                >
                  <Odometer value={stat.val} />
                </div>
                <div className="font-mono-label" style={{ marginTop: 12 }}>
                  {stat.label}
                </div>
                <p
                  style={{
                    margin: '6px 0 0',
                    fontSize: 13.5,
                    color: 'var(--ink-light-muted)',
                  }}
                >
                  {stat.note}
                </p>
              </div>
            ))}
          </div>
        </div>

        <style>{`
          @media (max-width: 900px) {
            .problem-two-col,
            .problem-three-col {
              grid-template-columns: 1fr !important;
            }
            .problem-three-col > div {
              border-left: none !important;
              border-top: 1px solid var(--hairline-light);
              padding-left: 0 !important;
            }
            .problem-three-col > div:first-child {
              border-top: none;
            }
          }
        `}</style>
      </section>
    </>
  );
};
