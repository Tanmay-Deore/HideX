import React from 'react';
import type { DetectionFinding } from '../../lib/types';

interface FindingRowProps {
  finding: DetectionFinding;
  included: boolean;
  active: boolean;
  onToggleInclude: (id: string) => void;
  onSelect: (id: string) => void;
}

export const FindingRow: React.FC<FindingRowProps> = ({
  finding,
  included,
  active,
  onToggleInclude,
  onSelect,
}) => {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'auto 1fr auto',
        alignItems: 'center',
        gap: 12,
        padding: '10px 12px',
        borderBottom: '1px solid var(--hairline-light)',
        backgroundColor: active
          ? 'rgba(243, 59, 145, 0.08)'
          : included
          ? 'transparent'
          : 'rgba(169, 165, 150, 0.12)',
        transition: 'background-color 0.15s ease',
      }}
    >
      <label
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          cursor: 'pointer',
          minWidth: 24,
          minHeight: 24,
        }}
        title={included ? 'Exclude from redaction' : 'Include in redaction'}
      >
        <input
          type="checkbox"
          checked={included}
          onChange={() => onToggleInclude(finding.id)}
          aria-label={`Include ${finding.category} at line ${finding.line} in redaction`}
          style={{
            accentColor: 'var(--rose)',
            width: 16,
            height: 16,
            cursor: 'pointer',
          }}
        />
      </label>

      <button
        type="button"
        onClick={() => onSelect(finding.id)}
        style={{
          textAlign: 'left',
          background: 'transparent',
          border: 'none',
          padding: 0,
          color: 'inherit',
          cursor: 'pointer',
          minWidth: 0,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span
            className="font-mono-label"
            style={{
              fontSize: 10,
              padding: '2px 6px',
              backgroundColor: included ? 'var(--olive)' : 'var(--titanium)',
              color: included ? 'var(--champagne)' : 'var(--graphite)',
            }}
          >
            {finding.category}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              fontWeight: 600,
              textDecoration: included ? 'none' : 'line-through',
              opacity: included ? 1 : 0.6,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: 240,
            }}
          >
            {finding.raw}
          </span>
        </div>
        <div
          style={{
            marginTop: 4,
            fontFamily: 'var(--font-mono)',
            fontSize: 10.5,
            color: 'var(--ink-light-muted)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '4px 10px',
          }}
        >
          <span>
            L{finding.line}:C{finding.column}
          </span>
          <span>·</span>
          <span>{finding.validation}</span>
          {finding.contextHint && (
            <>
              <span>·</span>
              <span>ctx: {finding.contextHint}</span>
            </>
          )}
        </div>
      </button>

      <span
        className="font-mono-label"
        style={{
          fontSize: 9.5,
          padding: '2px 6px',
          border: `1px solid ${
            finding.confidence === 'high'
              ? 'var(--sage-border)'
              : 'var(--rose-border)'
          }`,
          color:
            finding.confidence === 'high' ? 'var(--olive)' : 'var(--graphite)',
        }}
      >
        {finding.confidence}
      </span>
    </div>
  );
};
