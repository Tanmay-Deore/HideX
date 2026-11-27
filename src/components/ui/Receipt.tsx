import React from 'react';
import type { AuditReceipt } from '../../lib/types';
import { Stamp } from './Stamp';

interface ReceiptProps {
  receipt: AuditReceipt;
  compact?: boolean;
}

const BAR_PATTERN = [3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4, 2, 1, 2, 3, 1, 2];

export const Receipt: React.FC<ReceiptProps> = ({ receipt, compact = false }) => {
  const categories = Object.entries(receipt.categoryCounts);

  return (
    <article
      className="print-receipt"
      aria-label={`Privacy audit receipt ${receipt.receiptId}`}
      style={{
        position: 'relative',
        backgroundColor: 'var(--ivory)',
        color: 'var(--graphite)',
        border: '1px solid var(--hairline-light-strong)',
        fontFamily: 'var(--font-mono)',
        padding: compact ? '16px 18px' : '22px 24px',
      }}
    >
      {/* Perforated top strip */}
      <div
        aria-hidden="true"
        style={{
          height: 6,
          marginBottom: 14,
          borderBottom: '1px dashed rgba(36, 39, 32, 0.35)',
          backgroundImage:
            'radial-gradient(circle at 6px 0, var(--graphite) 1.5px, transparent 1.6px)',
          backgroundSize: '12px 6px',
          opacity: 0.45,
        }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 12,
          borderBottom: '1px solid var(--hairline-light)',
          paddingBottom: 12,
          marginBottom: 14,
        }}
      >
        <div>
          <div style={{ fontSize: 10, letterSpacing: '0.14em', opacity: 0.72 }}>
            HIDEX · PRIVACY AUDIT RECEIPT
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>
            {receipt.receiptId}
          </div>
        </div>
        <Stamp
          text={receipt.status === 'NO_FINDINGS' ? 'CLEAN' : 'SANITIZED'}
          tone={receipt.status === 'NO_FINDINGS' ? 'sage' : 'rose'}
        />
      </div>

      <dl
        style={{
          margin: 0,
          display: 'grid',
          gridTemplateColumns: 'auto 1fr',
          gap: '6px 16px',
          fontSize: 11,
          lineHeight: 1.5,
        }}
      >
        <dt style={{ opacity: 0.68 }}>TIMESTAMP</dt>
        <dd style={{ margin: 0, textAlign: 'right', wordBreak: 'break-word' }}>
          {new Date(receipt.timestamp).toLocaleString()}
        </dd>

        <dt style={{ opacity: 0.68 }}>DOCUMENT</dt>
        <dd style={{ margin: 0, textAlign: 'right', wordBreak: 'break-word' }}>
          {receipt.documentName} ({receipt.documentType})
        </dd>

        <dt style={{ opacity: 0.68 }}>MODE</dt>
        <dd style={{ margin: 0, textAlign: 'right', fontWeight: 600 }}>
          {receipt.redactionMode}
        </dd>

        <dt style={{ opacity: 0.68 }}>TOTAL DETECTED</dt>
        <dd style={{ margin: 0, textAlign: 'right', fontWeight: 600 }}>
          {receipt.totalDetected}
        </dd>

        <dt style={{ opacity: 0.68 }}>REPLACEMENTS</dt>
        <dd style={{ margin: 0, textAlign: 'right', fontWeight: 600 }}>
          {receipt.replacementCount}
        </dd>

        <dt style={{ opacity: 0.68 }}>EXCLUDED / LOW CONF</dt>
        <dd style={{ margin: 0, textAlign: 'right' }}>
          {receipt.excludedCount} / {receipt.lowConfidenceCount}
        </dd>
      </dl>

      <div
        style={{
          marginTop: 14,
          paddingTop: 12,
          borderTop: '1px dashed var(--hairline-light-strong)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(92px, 1fr))',
          gap: 8,
          fontSize: 10,
        }}
      >
        {categories.map(([cat, count]) => (
          <div
            key={cat}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '4px 6px',
              border: '1px solid var(--hairline-light)',
              backgroundColor:
                count > 0 ? 'rgba(216, 208, 189, 0.35)' : 'transparent',
            }}
          >
            <span>{cat}</span>
            <strong>{count}</strong>
          </div>
        ))}
      </div>

      {/* Tiny geometric barcode rule + zero-PII verification line */}
      <div
        style={{
          marginTop: 16,
          paddingTop: 12,
          borderTop: '1px dashed rgba(36, 39, 32, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div
          aria-hidden="true"
          style={{
            display: 'flex',
            alignItems: 'stretch',
            gap: 2,
            height: 20,
          }}
        >
          {BAR_PATTERN.map((w, idx) => (
            <span
              key={idx}
              style={{
                width: w,
                backgroundColor: 'var(--graphite)',
                opacity: idx % 3 === 0 ? 0.85 : 0.45,
              }}
            />
          ))}
        </div>
        <span style={{ fontSize: 10, letterSpacing: '0.08em', opacity: 0.78 }}>
          ZERO ORIGINAL PII STORED
        </span>
      </div>
    </article>
  );
};
