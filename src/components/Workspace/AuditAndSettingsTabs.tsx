import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useHidexSession } from '../../context/HidexSessionContext';
import { DETECTION_RULES_META } from '../../lib/detection';
import { Button } from '../ui/Button';
import { Receipt } from '../ui/Receipt';

export const AuditHistoryTab: React.FC = () => {
  const {
    retainAuditMetadata,
    auditHistory,
    deleteAuditHistory,
    setWorkspaceTab,
  } = useHidexSession();

  return (
    <div style={{ display: 'grid', gap: 22 }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 16,
          paddingBottom: 18,
          borderBottom: '1px solid var(--hairline-light)',
        }}
      >
        <div>
          <span className="font-mono-label" style={{ color: 'var(--ink-light-muted)' }}>
            AUDIT HISTORY · OPT-IN METADATA ONLY
          </span>
          <h1 className="display-sub" style={{ marginTop: 8 }}>
            Local audit trail.
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--ink-light-muted)' }}>
            Audit history is <strong>off by default</strong>. When enabled, only zero-PII
            summary receipts are retained locally.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {auditHistory.length > 0 && (
            <Button
              variant="graphite-outline"
              size="sm"
              onClick={deleteAuditHistory}
            >
              <Trash2 size={14} /> Delete History
            </Button>
          )}
          <Button
            variant="graphite"
            size="sm"
            onClick={() => setWorkspaceTab('settings')}
          >
            Retention Settings
          </Button>
        </div>
      </div>

      {!retainAuditMetadata ? (
        <div
          style={{
            border: '1px solid var(--hairline-light-strong)',
            backgroundColor: 'rgba(255, 255, 255, 0.45)',
            padding: 28,
          }}
        >
          <div className="font-mono-label">RETENTION DISABLED (DEFAULT)</div>
          <p style={{ margin: '10px 0 18px', fontSize: 15, color: 'var(--ink-light-muted)' }}>
            HIDEX does not save audit history to browser storage unless you opt in
            inside Settings. Document text, sensitive values, and pseudonym maps are
            never written to local storage under any setting.
          </p>
          <Button
            variant="graphite-outline"
            size="sm"
            onClick={() => setWorkspaceTab('settings')}
          >
            Open Settings →
          </Button>
        </div>
      ) : auditHistory.length === 0 ? (
        <div
          style={{
            border: '1px solid var(--hairline-light-strong)',
            backgroundColor: 'rgba(255, 255, 255, 0.45)',
            padding: 28,
            fontFamily: 'var(--font-mono)',
            fontSize: 12.5,
          }}
        >
          No local audit metadata recorded yet. Sanitize a document or load a sample
          in the Sanitizer tab to record a zero-PII receipt.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: 18,
          }}
        >
          {auditHistory.map((r) => (
            <Receipt key={r.receiptId} receipt={r} compact />
          ))}
        </div>
      )}
    </div>
  );
};

export const SettingsTab: React.FC = () => {
  const {
    retainAuditMetadata,
    setRetainAuditMetadata,
    reduceMotionOverride,
    setReduceMotionOverride,
    compactDensity,
    setCompactDensity,
    clearSession,
  } = useHidexSession();

  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div
        style={{
          paddingBottom: 18,
          borderBottom: '1px solid var(--hairline-light)',
        }}
      >
        <span className="font-mono-label" style={{ color: 'var(--ink-light-muted)' }}>
          WORKSPACE PREFERENCES & SESSION HYGIENE
        </span>
        <h1 className="display-sub" style={{ marginTop: 8 }}>
          Settings & transparency.
        </h1>
      </div>

      {/* Preferences toggles */}
      <div
        style={{
          border: '1px solid var(--hairline-light-strong)',
          backgroundColor: 'rgba(255, 255, 255, 0.45)',
        }}
      >
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            padding: '18px 20px',
            borderBottom: '1px solid var(--hairline-light)',
            cursor: 'pointer',
          }}
        >
          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>
              Retain non-sensitive audit metadata on this device
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--ink-light-muted)', marginTop: 4 }}>
              Default OFF. Saves only counts, timestamps, and receipt IDs — never raw
              document text or pseudonym mappings.
            </div>
          </div>
          <input
            type="checkbox"
            checked={retainAuditMetadata}
            onChange={(e) => setRetainAuditMetadata(e.target.checked)}
            style={{ width: 20, height: 20, accentColor: 'var(--rose)' }}
          />
        </label>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            padding: '18px 20px',
            borderBottom: '1px solid var(--hairline-light)',
            cursor: 'pointer',
          }}
        >
          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>Reduce motion</div>
            <div style={{ fontSize: 13.5, color: 'var(--ink-light-muted)', marginTop: 4 }}>
              Disables parallax, scroll scrubs, scramble text, and 3D continuous motion
              in addition to OS preferences.
            </div>
          </div>
          <input
            type="checkbox"
            checked={reduceMotionOverride}
            onChange={(e) => setReduceMotionOverride(e.target.checked)}
            style={{ width: 20, height: 20, accentColor: 'var(--rose)' }}
          />
        </label>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            padding: '18px 20px',
            cursor: 'pointer',
          }}
        >
          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>
              Compact workspace density
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--ink-light-muted)', marginTop: 4 }}>
              Reduces diff pane heights and padding for smaller laptop displays.
            </div>
          </div>
          <input
            type="checkbox"
            checked={compactDensity}
            onChange={(e) => setCompactDensity(e.target.checked)}
            style={{ width: 20, height: 20, accentColor: 'var(--rose)' }}
          />
        </label>
      </div>

      {/* Rules Viewer & Keyboard Shortcuts */}
      <div
        className="settings-two-col"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 0.8fr)',
          gap: 18,
        }}
      >
        <section
          style={{
            border: '1px solid var(--hairline-light-strong)',
            backgroundColor: 'rgba(255, 255, 255, 0.45)',
            padding: 18,
          }}
        >
          <div className="font-mono-label" style={{ marginBottom: 12 }}>
            ACTIVE DETECTION RULES
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {DETECTION_RULES_META.map((rule) => (
              <div
                key={rule.category}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '8px 0',
                  borderBottom: '1px solid var(--hairline-light)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11.5,
                }}
              >
                <span>
                  <strong>{rule.category}</strong> — {rule.ruleName}
                </span>
                <span style={{ opacity: 0.68 }}>v{rule.version}</span>
              </div>
            ))}
          </div>
        </section>

        <section
          style={{
            border: '1px solid var(--hairline-light-strong)',
            backgroundColor: 'rgba(255, 255, 255, 0.45)',
            padding: 18,
          }}
        >
          <div className="font-mono-label" style={{ marginBottom: 12 }}>
            KEYBOARD SHORTCUTS
          </div>
          <div style={{ display: 'grid', gap: 10, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
            {[
              ['1 / 2 / 3', 'Switch Full / Partial / Pseudonym mode'],
              ['Ctrl/Cmd + K', 'Open Workspace Command Palette'],
              ['Ctrl/Cmd + Shift + X', 'Clear active session'],
              ['?', 'Show shortcuts reference'],
            ].map(([k, desc]) => (
              <div
                key={k}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  borderBottom: '1px solid var(--hairline-light)',
                  paddingBottom: 8,
                }}
              >
                <kbd
                  style={{
                    padding: '2px 6px',
                    backgroundColor: 'var(--olive)',
                    color: 'var(--champagne)',
                    fontSize: 11,
                  }}
                >
                  {k}
                </kbd>
                <span style={{ textAlign: 'right' }}>{desc}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Clear Session Zone */}
      <section
        style={{
          border: '1px solid var(--rose-border)',
          backgroundColor: 'rgba(243, 59, 145, 0.05)',
          padding: 20,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          <div className="font-mono-label" style={{ color: 'var(--graphite)' }}>
            WIPE ACTIVE SESSION MEMORY
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--ink-light-muted)' }}>
            Clears document text, parsed CSV rows, findings, in-memory pseudonym map,
            processing logs, and export blob URLs. This action cannot be undone.
          </p>
        </div>

        {!confirmClear ? (
          <Button variant="rose" size="sm" onClick={() => setConfirmClear(true)}>
            Clear Session
          </Button>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant="rose"
              size="sm"
              onClick={() => {
                clearSession();
                setConfirmClear(false);
              }}
            >
              Confirm Wipe
            </Button>
            <Button
              variant="graphite-outline"
              size="sm"
              onClick={() => setConfirmClear(false)}
            >
              Cancel
            </Button>
          </div>
        )}
      </section>

      <style>{`
        @media (max-width: 880px) {
          .settings-two-col {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
