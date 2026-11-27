import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useHidexSession } from '../../context/HidexSessionContext';
import { Button } from '../ui/Button';
import { HidexLogo } from '../ui/HidexLogo';

export const Navbar: React.FC = () => {
  const { view, navigate } = useHidexSession();
  const [scrolled, setScrolled] = useState(false);
  const [overLight, setOverLight] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);

      // Detect whether navbar center sits over an Ivory light band
      if (view === 'landing') {
        const bands = document.querySelectorAll<HTMLElement>('[data-nav-tone]');
        const probeY = 34;
        let currentTone: string = 'dark';
        bands.forEach((b) => {
          const rect = b.getBoundingClientRect();
          if (rect.top <= probeY && rect.bottom >= probeY) {
            currentTone = b.dataset.navTone || 'dark';
          }
        });
        setOverLight(currentTone === 'light');
      } else {
        setOverLight(false);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [view]);

  const handleAnchor = (anchorId: string) => {
    setMobileOpen(false);
    navigate('landing', undefined, anchorId);
  };

  const isLightMode = view === 'landing' && overLight;
  const fgColor = isLightMode ? 'var(--graphite)' : 'var(--champagne)';
  const bgStyle = scrolled
    ? isLightMode
      ? 'rgba(243, 240, 232, 0.88)'
      : 'rgba(48, 53, 43, 0.88)'
    : 'transparent';

  const borderStyle = scrolled
    ? isLightMode
      ? '1px solid var(--hairline-light)'
      : '1px solid var(--hairline-dark)'
    : '1px solid transparent';

  return (
    <>
      <header
        data-theme={isLightMode ? 'light' : 'dark'}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 'var(--nav-height)',
          zIndex: 500,
          backgroundColor: bgStyle,
          backdropFilter: scrolled ? 'blur(10px)' : 'none',
          borderBottom: borderStyle,
          color: fgColor,
          transition:
            'background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease',
        }}
      >
        <div
          className="container-editorial"
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setMobileOpen(false);
              navigate('landing');
            }}
            aria-label="HIDEX Home"
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <HidexLogo size={24} tone={isLightMode ? 'light' : 'dark'} />
          </a>

          {/* Desktop centered mono nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidex-desktop-nav"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 28,
            }}
          >
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'how-it-works', label: 'How It Works' },
              { id: 'privacy', label: 'Privacy' },
              { id: 'purpose-lens', label: 'Purpose Lens' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleAnchor(item.id);
                }}
                className="font-mono-label"
                style={{
                  color: fgColor,
                  textDecoration: 'none',
                  opacity: 0.85,
                  transition: 'opacity 0.15s ease',
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Button
              variant="rose"
              size="sm"
              magnetic
              onClick={() => {
                setMobileOpen(false);
                navigate('workspace', 'sanitizer');
              }}
              className="hidex-desktop-cta"
            >
              Open Workspace
            </Button>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="hidex-mobile-menu-btn"
              style={{
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                width: 44,
                height: 44,
                background: 'transparent',
                border: `1px solid ${
                  isLightMode ? 'var(--hairline-light)' : 'var(--hairline-dark)'
                }`,
                color: fgColor,
                cursor: 'pointer',
              }}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen olive navigation sheet */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 490,
            backgroundColor: 'var(--olive)',
            color: 'var(--champagne)',
            padding: '96px var(--gutter) 36px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'grid', gap: 18 }}>
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'how-it-works', label: 'How It Works' },
              { id: 'privacy', label: 'Privacy' },
              { id: 'purpose-lens', label: 'Purpose Lens' },
            ].map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleAnchor(item.id)}
                style={{
                  textAlign: 'left',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid var(--hairline-dark)',
                  paddingBottom: 16,
                  color: 'var(--champagne)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 32,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 14,
                }}
              >
                <span className="font-mono-label" style={{ opacity: 0.6 }}>
                  0{idx + 1}
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <Button
            variant="rose"
            size="lg"
            onClick={() => {
              setMobileOpen(false);
              navigate('workspace', 'sanitizer');
            }}
            style={{ width: '100%' }}
          >
            Open Workspace
          </Button>
        </div>
      )}

      <style>{`
        @media (max-width: 880px) {
          .hidex-desktop-nav {
            display: none !important;
          }
          .hidex-desktop-cta {
            display: none !important;
          }
          .hidex-mobile-menu-btn {
            display: inline-flex !important;
          }
        }
      `}</style>
    </>
  );
};
