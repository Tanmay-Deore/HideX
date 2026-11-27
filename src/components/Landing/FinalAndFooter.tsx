import React, { useState } from 'react';
import { useHidexSession } from '../../context/HidexSessionContext';
import { Button } from '../ui/Button';

export const FinalCtaSection: React.FC = () => {
  const { navigate } = useHidexSession();

  return (
    <section
      data-nav-tone="light"
      className="band-ivory"
      style={{
        paddingBlock: 'clamp(80px, 11vw, 152px)',
      }}
    >
      <div className="container-editorial">
        <h2
          className="display-section"
          style={{
            maxWidth: 820,
            color: 'var(--graphite)',
          }}
        >
          Make privacy part of every form.
        </h2>
        <p
          style={{
            marginTop: 20,
            fontSize: 'clamp(17px, 1.8vw, 22px)',
            color: 'var(--ink-light-muted)',
          }}
        >
          Start with a document. Finish with better protection.
        </p>
        <div style={{ marginTop: 30 }}>
          <Button
            variant="rose"
            size="lg"
            magnetic
            onClick={() => navigate('workspace', 'sanitizer')}
          >
            Open HIDEX Workspace
          </Button>
        </div>
      </div>
    </section>
  );
};

interface FooterProps {
  onReplayIntro: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onReplayIntro }) => {
  const { navigate, clearSession } = useHidexSession();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const letters = ['H', 'I', 'D', 'E', 'X'];

  return (
    <footer
      data-nav-tone="dark"
      className="band-olive"
      style={{
        paddingTop: 'clamp(56px, 8vw, 96px)',
        overflow: 'hidden',
      }}
    >
      <div className="container-editorial">
        <div
          className="footer-top-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)',
            gap: 'clamp(28px, 5vw, 64px)',
            paddingBottom: 56,
            borderBottom: '1px solid var(--hairline-dark)',
          }}
        >
          <div>
            <div className="font-mono-label" style={{ color: 'var(--stone)' }}>
              HIDEX
            </div>
            <p
              style={{
                margin: '14px 0 0',
                fontFamily: 'var(--font-sans)',
                fontSize: 'clamp(22px, 2.5vw, 32px)',
                fontWeight: 500,
                lineHeight: 1.2,
                color: 'var(--champagne)',
                maxWidth: 440,
              }}
            >
              Privacy, without the complexity.
            </p>
            <div
              className="font-mono-label"
              style={{
                marginTop: 22,
                color: 'var(--rose)',
              }}
            >
              COLLECT LESS. PROTECT MORE.
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 24,
            }}
          >
            <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
              <span className="font-mono-label" style={{ color: 'var(--stone)', fontSize: 10 }}>
                PLATFORM
              </span>
              {[
                { label: 'Overview', action: () => navigate('landing', undefined, 'overview') },
                { label: 'Workspace', action: () => navigate('workspace', 'sanitizer') },
                { label: 'Purpose Lens', action: () => navigate('workspace', 'purpose') },
                { label: 'Privacy', action: () => navigate('landing', undefined, 'privacy') },
                { label: 'How It Works', action: () => navigate('landing', undefined, 'how-it-works') },
              ].map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={link.action}
                  style={{
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    padding: '4px 0',
                    color: 'var(--champagne)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  {link.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
              <span className="font-mono-label" style={{ color: 'var(--stone)', fontSize: 10 }}>
                CONTROLS
              </span>
              <button
                type="button"
                onClick={onReplayIntro}
                style={{
                  textAlign: 'left',
                  background: 'transparent',
                  border: 'none',
                  padding: '4px 0',
                  color: 'var(--champagne)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  textUnderlineOffset: 4,
                }}
              >
                Replay intro
              </button>
              <button
                type="button"
                onClick={clearSession}
                style={{
                  textAlign: 'left',
                  background: 'transparent',
                  border: 'none',
                  padding: '4px 0',
                  color: 'var(--champagne)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  textUnderlineOffset: 4,
                }}
              >
                Clear session
              </button>
            </div>
          </div>
        </div>

        {/* Oversized full-width HIDEX wordmark slightly cropped at bottom */}
        <div
          aria-hidden="true"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginTop: 28,
            marginBottom: '-0.14em',
            lineHeight: 0.78,
            userSelect: 'none',
          }}
        >
          {letters.map((ch, idx) => {
            const dist = hoverIdx === null ? 99 : Math.abs(hoverIdx - idx);
            const yOffset = dist === 0 ? -10 : dist === 1 ? -4 : 0;
            return (
              <span
                key={idx}
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: 'clamp(78px, 21vw, 310px)',
                  fontWeight: dist === 0 ? 700 : 600,
                  letterSpacing: '-0.04em',
                  color: 'var(--champagne)',
                  opacity: dist === 0 ? 1 : 0.9,
                  transform: `translate3d(0, ${yOffset}px, 0)`,
                  transition: 'transform 0.35s var(--ease-signature), font-weight 0.2s ease',
                  display: 'inline-block',
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .footer-top-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
};
