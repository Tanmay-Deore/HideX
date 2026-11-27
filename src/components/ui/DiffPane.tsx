import React, { useEffect, useMemo, useRef } from 'react';
import type { DetectionFinding, RedactedSpan } from '../../lib/types';

interface DiffPaneProps {
  title: string;
  modeLabel?: string;
  text: string;
  variant: 'original' | 'sanitized';
  findings?: DetectionFinding[];
  spans?: RedactedSpan[];
  excludedIds?: ReadonlySet<string>;
  activeFindingId?: string | null;
  onSelectFinding?: (findingId: string) => void;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  onSyncScroll?: () => void;
  maxHeight?: number;
  holdRevealMask?: boolean;
  tone?: 'light' | 'dark';
}

export const DiffPane: React.FC<DiffPaneProps> = ({
  title,
  modeLabel,
  text,
  variant,
  findings = [],
  spans = [],
  excludedIds,
  activeFindingId,
  onSelectFinding,
  scrollRef,
  onSyncScroll,
  maxHeight = 420,
  holdRevealMask = false,
  tone = 'light',
}) => {
  const internalRef = useRef<HTMLDivElement>(null);
  const paneRef = scrollRef ?? internalRef;

  useEffect(() => {
    if (!activeFindingId || !paneRef.current) return;
    const target = paneRef.current.querySelector<HTMLElement>(
      `[data-finding-id="${CSS.escape(activeFindingId)}"]`
    );
    if (target) {
      target.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, [activeFindingId, paneRef]);

  const segments = useMemo(() => {
    const items: Array<{
      key: string;
      text: string;
      findingId?: string;
      category?: string;
      included?: boolean;
    }> = [];

    if (!text) return items;

    if (variant === 'original') {
      const sorted = [...findings].sort((a, b) => a.start - b.start);
      let cursor = 0;
      for (const f of sorted) {
        if (f.start < cursor || f.end > text.length) continue;
        if (f.start > cursor) {
          items.push({ key: `t-${cursor}`, text: text.slice(cursor, f.start) });
        }
        items.push({
          key: `f-${f.id}`,
          text: text.slice(f.start, f.end),
          findingId: f.id,
          category: f.category,
          included: !(excludedIds?.has(f.id) ?? false),
        });
        cursor = f.end;
      }
      if (cursor < text.length) {
        items.push({ key: `t-${cursor}`, text: text.slice(cursor) });
      }
      return items;
    }

    // Sanitized variant
    const sorted = [...spans].sort((a, b) => a.sanStart - b.sanStart);
    let cursor = 0;
    for (const s of sorted) {
      if (s.sanStart < cursor || s.sanEnd > text.length) continue;
      if (s.sanStart > cursor) {
        items.push({ key: `t-${cursor}`, text: text.slice(cursor, s.sanStart) });
      }
      const rawSlice = text.slice(s.sanStart, s.sanEnd);
      const maskedPreview = holdRevealMask && s.included
        ? `${s.category}:${'•'.repeat(Math.max(4, Math.min(12, s.origEnd - s.origStart)))}`
        : rawSlice;
      items.push({
        key: `s-${s.findingId}`,
        text: maskedPreview,
        findingId: s.findingId,
        category: s.category,
        included: s.included,
      });
      cursor = s.sanEnd;
    }
    if (cursor < text.length) {
      items.push({ key: `t-${cursor}`, text: text.slice(cursor) });
    }
    return items;
  }, [text, variant, findings, spans, excludedIds, holdRevealMask]);

  const borderColor =
    tone === 'dark' ? 'var(--hairline-dark)' : 'var(--hairline-light)';
  const headerBg =
    tone === 'dark' ? 'rgba(36, 39, 32, 0.7)' : 'rgba(216, 208, 189, 0.25)';

  return (
    <div
      style={{
        border: `1px solid ${borderColor}`,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px',
          borderBottom: `1px solid ${borderColor}`,
          backgroundColor: headerBg,
        }}
      >
        <span className="font-mono-label" style={{ fontSize: 10 }}>
          {title}
        </span>
        {modeLabel && (
          <span
            className="font-mono-label"
            style={{
              fontSize: 10,
              color: variant === 'sanitized' ? 'var(--sage)' : 'inherit',
              opacity: 0.9,
            }}
          >
            {modeLabel}
          </span>
        )}
      </div>

      <div
        ref={paneRef}
        onScroll={onSyncScroll}
        tabIndex={0}
        aria-label={`${title} document comparison pane`}
        style={{
          padding: 16,
          height: maxHeight,
          overflowY: 'auto',
          overflowX: 'auto',
          fontFamily: 'var(--font-mono)',
          fontSize: 12.5,
          lineHeight: 1.7,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          backgroundColor:
            tone === 'dark' ? 'rgba(36, 39, 32, 0.35)' : 'rgba(255, 255, 255, 0.35)',
        }}
      >
        {!text ? (
          <span style={{ opacity: 0.5 }}>
            {variant === 'original'
              ? 'Paste or upload a TXT/CSV document to scan locally.'
              : 'Sanitized output will appear here.'}
          </span>
        ) : (
          segments.map((seg) => {
            if (!seg.findingId) {
              return <React.Fragment key={seg.key}>{seg.text}</React.Fragment>;
            }

            const isActive = activeFindingId === seg.findingId;
            const isOriginal = variant === 'original';

            const highlightStyle: React.CSSProperties = !seg.included
              ? {
                  borderBottom: '1px dashed var(--stone)',
                  opacity: 0.72,
                  padding: '0 2px',
                }
              : isOriginal
              ? {
                  backgroundColor: isActive
                    ? 'rgba(243, 59, 145, 0.28)'
                    : 'var(--rose-tint)',
                  borderBottom: '2px solid var(--rose)',
                  padding: '1px 3px',
                }
              : {
                  backgroundColor: isActive
                    ? 'rgba(137, 145, 123, 0.35)'
                    : holdRevealMask
                    ? 'rgba(243, 59, 145, 0.16)'
                    : 'var(--sage-tint)',
                  borderBottom: holdRevealMask
                    ? '1.5px solid var(--rose)'
                    : '1.5px solid var(--sage)',
                  padding: '1px 3px',
                  fontWeight: 600,
                  filter: holdRevealMask ? 'blur(0.4px)' : undefined,
                };

            return (
              <mark
                key={seg.key}
                data-finding-id={seg.findingId}
                onClick={() => onSelectFinding?.(seg.findingId!)}
                title={`${seg.category}${seg.included ? '' : ' (excluded)'}`}
                style={{
                  color: 'inherit',
                  cursor: onSelectFinding ? 'pointer' : 'default',
                  ...highlightStyle,
                }}
              >
                {seg.text}
              </mark>
            );
          })
        )}
      </div>
    </div>
  );
};
