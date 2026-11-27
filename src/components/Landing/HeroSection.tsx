import React, { useMemo, useState } from 'react';
import { useHidexSession } from '../../context/HidexSessionContext';
import { detectSensitiveEntities } from '../../lib/detection';
import { redactText } from '../../lib/redaction';
import { DotMatrixField } from '../DotMatrixField/DotMatrixField';
import { PrivacyRibbon } from '../Ribbon/PrivacyRibbon';
import { Button } from '../ui/Button';

export const HeroSection: React.FC = () => {
  const { navigate, openWorkspaceWithText } = useHidexSession();
  const [tryInput, setTryInput] = useState('');

  const liveTryPreview = useMemo(() => {
    if (!tryInput.trim()) return null;
    const { findings } = detectSensitiveEntities(tryInput);
    const red = redactText(tryInput, findings, 'PARTIAL_MASK');
    return {
      sanitized: red.sanitizedText,
      count: findings.length,
      categories: Array.from(new Set(findings.map((f) => f.category))),
    };
  }, [tryInput]);

  const handleTryKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tryInput.trim()) {
      e.preventDefault();
      openWorkspaceWithText(tryInput, 'hero-redact-me.txt');
    }
  };

  return (
    <section
      id="overview"
      data-nav-tone="dark"
      style={{
        position: 'relative',
        minHeight: '100svh',
        backgroundColor: 'var(--olive)',
        backgroundImage:
          'radial-gradient(circle at 72% 38%, rgba(137, 145, 123, 0.14), rgba(36, 39, 32, 0.45) 68%)',
        color: 'var(--champagne)',
        overflow: 'hidden',
        paddingTop: 'calc(var(--nav-height) + 28px)',
        paddingBottom: 32,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Interactive dot-matrix field */}
      <DotMatrixField variant="hero" />

      {/* 3D Privacy Ribbon fanned diagonally from top-right */}
      <div
        className="hero-ribbon-slot"
        style={{
          position: 'absolute',
          top: '4%',
          right: '-3%',
          width: 'min(54vw, 680px)',
          height: 'min(84vh, 720px)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      >
        <PrivacyRibbon />
      </div>

      {/* Top metadata & floating annotations */}
      <div
        className="container-editorial"
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          paddingTop: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <span className="font-mono-label" style={{ opacity: 0.85 }}>
            PRIVACY-FIRST DATA INTELLIGENCE
          </span>
          <span
            className="font-mono-label"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 10px',
              border: '1px solid var(--sage-border)',
              fontSize: 10,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 6,
                height: 6,
                borderRadius: '999px',
                backgroundColor: 'var(--sage)',
              }}
            />
            LOCAL PROCESSING
          </span>
        </div>

        <div
          className="hero-step-markers font-mono-label"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            opacity: 0.72,
            fontSize: 10.5,
          }}
        >
          <span>01 / DETECT</span>
          <span style={{ width: 18, height: 1, backgroundColor: 'var(--champagne)', opacity: 0.35 }} />
          <span>02 / REVIEW</span>
          <span style={{ width: 18, height: 1, backgroundColor: 'var(--champagne)', opacity: 0.35 }} />
          <span>03 / PROTECT</span>
        </div>
      </div>

      {/* Main asymmetric hero grid: giant headline bottom-left, copy & Redact-me toy bottom-right */}
      <div
        className="container-editorial hero-main-grid"
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 0.85fr)',
          alignItems: 'end',
          gap: 'clamp(28px, 4vw, 64px)',
          marginTop: 'auto',
          paddingTop: 'clamp(48px, 12vh, 140px)',
        }}
      >
        {/* Bottom-left giant headline */}
        <div>
          <h1
            className="display-giant"
            style={{
              color: 'var(--champagne)',
              maxWidth: 880,
            }}
          >
            <span style={{ display: 'block' }}>COLLECT LESS.</span>
            <span style={{ display: 'block' }}>
              PROTECT{' '}
              <span
                style={{
                  position: 'relative',
                  display: 'inline-block',
                }}
              >
                MORE.
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: -2,
                    height: 3,
                    backgroundColor: 'var(--rose)',
                  }}
                />
              </span>
            </span>
          </h1>

          <p
            style={{
              margin: '20px 0 0',
              fontSize: 'clamp(17px, 1.7vw, 22px)',
              color: 'var(--stone)',
              fontWeight: 400,
              letterSpacing: '-0.01em',
            }}
          >
            Privacy, without the complexity.
          </p>
        </div>

        {/* Bottom-right offset editorial paragraph, CTAs & live "Redact me" toy */}
        <div
          style={{
            backgroundColor: 'rgba(48, 53, 43, 0.72)',
            borderTop: '1px solid var(--hairline-dark-strong)',
            paddingTop: 22,
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 15.5,
              lineHeight: 1.55,
              color: 'var(--champagne)',
              opacity: 0.92,
              maxWidth: 440,
            }}
          >
            Identify sensitive information, question unnecessary data collection
            and protect personal records — entirely in your browser.
          </p>

          <div
            style={{
              marginTop: 22,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <Button
              variant="rose"
              size="md"
              magnetic
              onClick={() => navigate('workspace', 'sanitizer')}
            >
              Open Workspace
            </Button>
            <Button
              variant="champagne-outline"
              size="md"
              onClick={() => navigate('landing', undefined, 'how-it-works')}
            >
              Explore HIDEX
            </Button>
          </div>

          {/* Interactive "Redact me" hero toy */}
          <div
            style={{
              marginTop: 24,
              paddingTop: 16,
              borderTop: '1px solid var(--hairline-dark)',
            }}
          >
            <label
              htmlFor="hero-redact-me-input"
              className="font-mono-label"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 10.5,
                color: 'var(--stone)',
                marginBottom: 8,
              }}
            >
              <span>Try: type your email or phone →</span>
              <span>ENTER TO OPEN WORKSPACE</span>
            </label>

            <div style={{ position: 'relative' }}>
              <input
                id="hero-redact-me-input"
                type="text"
                value={tryInput}
                onChange={(e) => setTryInput(e.target.value)}
                onKeyDown={handleTryKeyDown}
                placeholder="e.g. meera@example.com or 9876543210"
                autoComplete="off"
                spellCheck={false}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  backgroundColor: 'rgba(36, 39, 32, 0.78)',
                  border: `1px solid ${
                    liveTryPreview && liveTryPreview.count > 0
                      ? 'var(--rose)'
                      : 'var(--hairline-dark-strong)'
                  }`,
                  color: 'var(--champagne)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12.5,
                }}
              />
            </div>

            {liveTryPreview && (
              <div
                aria-live="polite"
                style={{
                  marginTop: 8,
                  padding: '8px 10px',
                  borderLeft: `2px solid ${
                    liveTryPreview.count > 0 ? 'var(--rose)' : 'var(--stone)'
                  }`,
                  backgroundColor: 'rgba(36, 39, 32, 0.65)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11.5,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <span>
                  <span style={{ color: 'var(--stone)', marginRight: 8 }}>LIVE:</span>
                  <span
                    style={{
                      backgroundColor:
                        liveTryPreview.count > 0
                          ? 'rgba(216, 208, 189, 0.18)'
                          : 'transparent',
                      padding: '1px 4px',
                    }}
                  >
                    {liveTryPreview.sanitized}
                  </span>
                </span>
                <span style={{ fontSize: 10, color: 'var(--rose)' }}>
                  {liveTryPreview.count > 0
                    ? `${liveTryPreview.count} DETECTED (${liveTryPreview.categories.join(', ')})`
                    : 'NO PII MATCH'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom scroll hairline cue */}
      <div
        className="container-editorial"
        style={{
          position: 'relative',
          zIndex: 2,
          marginTop: 28,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <span className="font-mono-label" style={{ fontSize: 10, opacity: 0.7 }}>
          SCROLL
        </span>
        <span
          aria-hidden="true"
          style={{
            width: 56,
            height: 1,
            backgroundColor: 'var(--champagne)',
            opacity: 0.45,
          }}
        />
      </div>

      <style>{`
        @media (max-width: 960px) {
          .hero-main-grid {
            grid-template-columns: 1fr !important;
            padding-top: 195px !important;
          }
          .hero-ribbon-slot {
            width: 280px !important;
            height: 280px !important;
            right: -12px !important;
            top: 64px !important;
            opacity: 0.78;
          }
          .hero-step-markers {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
};
