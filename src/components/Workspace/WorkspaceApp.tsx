import React, { useEffect, useState } from 'react';
import { Command, HelpCircle, Trash2, X } from 'lucide-react';
import { useHidexSession, type WorkspaceTab } from '../../context/HidexSessionContext';
import { HidexLogo } from '../ui/HidexLogo';
import { AuditHistoryTab, SettingsTab } from './AuditAndSettingsTabs';
import { PurposeLensTab } from './PurposeLensTab';
import { SanitizerTab } from './SanitizerTab';

const TABS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'sanitizer', label: 'Sanitizer' },
  { id: 'purpose', label: 'Purpose Lens' },
  { id: 'history', label: 'Audit History' },
  { id: 'settings', label: 'Settings' },
];

export const WorkspaceApp: React.FC = () => {
  const {
    workspaceTab,
    setWorkspaceTab,
    navigate,
    setRedactionMode,
    loadSampleById,
    clearSession,
  } = useHidexSession();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [confirmClearModal, setConfirmClearModal] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'x') {
        e.preventDefault();
        setConfirmClearModal(true);
        return;
      }

      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setShortcutsOpen(false);
        setConfirmClearModal(false);
        return;
      }

      if (isEditing) return;

      if (e.key === '1') {
        setRedactionMode('FULL_MASK');
      } else if (e.key === '2') {
        setRedactionMode('PARTIAL_MASK');
      } else if (e.key === '3') {
        setRedactionMode('PSEUDONYMIZE');
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setRedactionMode]);

  const commands = [
    { label: 'Go to Sanitizer', action: () => setWorkspaceTab('sanitizer') },
    { label: 'Go to Purpose Lens', action: () => setWorkspaceTab('purpose') },
    { label: 'Go to Audit History', action: () => setWorkspaceTab('history') },
    { label: 'Go to Settings', action: () => setWorkspaceTab('settings') },
    { label: 'Mode: Full Mask (1)', action: () => setRedactionMode('FULL_MASK') },
    { label: 'Mode: Partial Mask (2)', action: () => setRedactionMode('PARTIAL_MASK') },
    { label: 'Mode: Pseudonymize (3)', action: () => setRedactionMode('PSEUDONYMIZE') },
    { label: 'Load Student Sample', action: () => loadSampleById('student') },
    { label: 'Load Hospital Sample', action: () => loadSampleById('hospital') },
    { label: 'Load Municipal CSV Sample', action: () => loadSampleById('csv-sample') },
    { label: 'Clear Active Session', action: () => setConfirmClearModal(true) },
    { label: 'Return to HIDEX Overview', action: () => navigate('landing') },
  ].filter((c) => c.label.toLowerCase().includes(paletteQuery.toLowerCase()));

  return (
    <div
      className="workspace-shell theme-ivory"
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--ivory)',
        color: 'var(--graphite)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Smoked Olive Workspace Bar */}
      <header
        className="no-print"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 400,
          backgroundColor: 'var(--olive)',
          color: 'var(--champagne)',
          borderBottom: '1px solid var(--hairline-dark)',
        }}
      >
        <div
          className="container-editorial"
          style={{
            minHeight: 62,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            paddingBlock: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('landing');
              }}
              aria-label="Return to HIDEX homepage"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <HidexLogo size={22} tone="dark" />
            </a>

            <nav
              aria-label="Workspace views"
              className="workspace-top-tabs"
              style={{ display: 'flex', gap: 4 }}
            >
              {TABS.map((t) => {
                const active = workspaceTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setWorkspaceTab(t.id)}
                    className="font-mono-label"
                    style={{
                      padding: '8px 12px',
                      minHeight: 38,
                      fontSize: 10.5,
                      backgroundColor: active ? 'var(--champagne)' : 'transparent',
                      color: active ? 'var(--graphite)' : 'var(--champagne)',
                      border: active
                        ? '1px solid var(--champagne)'
                        : '1px solid transparent',
                      cursor: 'pointer',
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              className="font-mono-label workspace-local-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '6px 10px',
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
              LOCAL ONLY
            </span>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              title="Command Palette (Ctrl/Cmd+K)"
              aria-label="Open Command Palette"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 10px',
                minHeight: 38,
                background: 'transparent',
                border: '1px solid var(--hairline-dark)',
                color: 'var(--champagne)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10.5,
                cursor: 'pointer',
              }}
            >
              <Command size={13} /> <span className="hide-xs">⌘K</span>
            </button>

            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              title="Keyboard Shortcuts (?)"
              aria-label="Show keyboard shortcuts"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 38,
                height: 38,
                background: 'transparent',
                border: '1px solid var(--hairline-dark)',
                color: 'var(--champagne)',
                cursor: 'pointer',
              }}
            >
              <HelpCircle size={15} />
            </button>

            <button
              type="button"
              onClick={() => setConfirmClearModal(true)}
              className="font-mono-label"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 12px',
                minHeight: 38,
                backgroundColor: 'var(--rose)',
                color: 'var(--graphite)',
                border: '1px solid var(--rose)',
                fontSize: 10.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Trash2 size={13} /> Clear Session
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Content */}
      <main
        id="main-content"
        className="container-editorial"
        style={{
          flex: 1,
          paddingTop: 28,
          paddingBottom: 76,
        }}
      >
        {workspaceTab === 'sanitizer' && <SanitizerTab />}
        {workspaceTab === 'purpose' && <PurposeLensTab />}
        {workspaceTab === 'history' && <AuditHistoryTab />}
        {workspaceTab === 'settings' && <SettingsTab />}
      </main>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile workspace tabs"
        className="workspace-mobile-bar no-print"
        style={{
          display: 'none',
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 420,
          backgroundColor: 'var(--olive)',
          borderTop: '1px solid var(--hairline-dark)',
        }}
      >
        {TABS.map((t) => {
          const active = workspaceTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setWorkspaceTab(t.id)}
              className="font-mono-label"
              style={{
                flex: 1,
                minHeight: 48,
                fontSize: 9.5,
                border: 'none',
                borderTop: active ? '2px solid var(--rose)' : '2px solid transparent',
                backgroundColor: active ? 'rgba(216, 208, 189, 0.12)' : 'transparent',
                color: 'var(--champagne)',
                cursor: 'pointer',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </nav>

      {/* Command Palette Modal */}
      {paletteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          onClick={() => setPaletteOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9200,
            backgroundColor: 'rgba(36, 39, 32, 0.72)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            paddingTop: '14vh',
            paddingInline: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(540px, 100%)',
              backgroundColor: 'var(--olive)',
              color: 'var(--champagne)',
              border: '1px solid var(--champagne)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 14px',
                borderBottom: '1px solid var(--hairline-dark)',
              }}
            >
              <Command size={15} />
              <input
                type="text"
                autoFocus
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                placeholder="Type a command…"
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--champagne)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 13,
                  outline: 'none',
                }}
              />
              <button
                type="button"
                aria-label="Close command palette"
                onClick={() => setPaletteOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--stone)',
                  cursor: 'pointer',
                }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ maxHeight: 320, overflowY: 'auto' }}>
              {commands.map((cmd) => (
                <button
                  key={cmd.label}
                  type="button"
                  onClick={() => {
                    cmd.action();
                    setPaletteOpen(false);
                    setPaletteQuery('');
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '11px 16px',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: '1px solid var(--hairline-dark)',
                    color: 'var(--champagne)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  {cmd.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Shortcuts Reference Modal */}
      {shortcutsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Keyboard shortcuts"
          onClick={() => setShortcutsOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9200,
            backgroundColor: 'rgba(36, 39, 32, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(440px, 100%)',
              backgroundColor: 'var(--olive)',
              color: 'var(--champagne)',
              border: '1px solid var(--champagne)',
              padding: 22,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <span className="font-mono-label">KEYBOARD SHORTCUTS</span>
              <button
                type="button"
                aria-label="Close shortcuts"
                onClick={() => setShortcutsOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--champagne)',
                  cursor: 'pointer',
                }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'grid', gap: 10, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
              <div><strong>1 / 2 / 3</strong> — Switch redaction mode</div>
              <div><strong>Ctrl/Cmd + K</strong> — Open command palette</div>
              <div><strong>Ctrl/Cmd + Shift + X</strong> — Clear session</div>
              <div><strong>?</strong> — Toggle shortcuts panel</div>
            </div>
          </div>
        </div>
      )}

      {/* Clear Session Confirmation Modal */}
      {confirmClearModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm clear session"
          onClick={() => setConfirmClearModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9300,
            backgroundColor: 'rgba(36, 39, 32, 0.72)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(440px, 100%)',
              backgroundColor: 'var(--ivory)',
              color: 'var(--graphite)',
              border: '1px solid var(--graphite)',
              padding: 24,
            }}
          >
            <div className="font-mono-label" style={{ color: 'var(--rose)' }}>
              CONFIRM SESSION WIPE
            </div>
            <p style={{ margin: '10px 0 20px', fontSize: 14.5, lineHeight: 1.55 }}>
              This will wipe your active document text, detected findings, in-memory
              pseudonym map, logs, and export URLs. This action cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                onClick={() => setConfirmClearModal(false)}
                className="font-mono-label"
                style={{
                  padding: '9px 14px',
                  border: '1px solid var(--hairline-light-strong)',
                  background: 'transparent',
                  color: 'var(--graphite)',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  clearSession();
                  setConfirmClearModal(false);
                }}
                className="font-mono-label"
                style={{
                  padding: '9px 14px',
                  border: '1px solid var(--rose)',
                  backgroundColor: 'var(--rose)',
                  color: 'var(--graphite)',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Clear Session
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 820px) {
          .workspace-top-tabs,
          .workspace-local-pill,
          .hide-xs {
            display: none !important;
          }
          .workspace-mobile-bar {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
};
