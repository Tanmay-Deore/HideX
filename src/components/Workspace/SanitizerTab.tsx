import React, { useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  Trash2,
  Upload,
} from 'lucide-react';
import { useHidexSession } from '../../context/HidexSessionContext';
import { formatAuditReportJson, formatAuditReportTxt } from '../../lib/audit';
import { SAMPLE_DATASETS } from '../../lib/samples';
import type { EntityCategory, RedactionMode } from '../../lib/types';
import { Button } from '../ui/Button';
import { DiffPane } from '../ui/DiffPane';
import { FindingRow } from '../ui/FindingRow';
import { Receipt } from '../ui/Receipt';
import { Stamp } from '../ui/Stamp';
import { Tabs } from '../ui/Tabs';

const ALL_CATEGORIES: EntityCategory[] = [
  'EMAIL',
  'PHONE',
  'IPV4',
  'IPV6',
  'PAN',
  'AADHAAR',
  'CARD',
];

function stripExtension(name: string): string {
  return name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').toLowerCase() || 'document';
}

export const SanitizerTab: React.FC = () => {
  const {
    documentName,
    documentType,
    rawText,
    redactionMode,
    excludedIds,
    sanitizeResult,
    parsedOriginalCsv,
    isProcessing,
    progressPercent,
    progressPhase,
    setRawTextAndProcess,
    setRedactionMode,
    toggleFindingIncluded,
    loadSampleById,
    clearDocumentOnly,
    showToast,
    registerObjectUrl,
    compactDensity,
  } = useHidexSession();

  const [categoryFilter, setCategoryFilter] = useState<EntityCategory | 'ALL'>('ALL');
  const [activeFindingId, setActiveFindingId] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<'original' | 'sanitized'>('original');
  const [viewMode, setViewMode] = useState<'diff' | 'csv-table'>('diff');
  const [dragOver, setDragOver] = useState(false);

  const origPaneRef = useRef<HTMLDivElement>(null);
  const sanPaneRef = useRef<HTMLDivElement>(null);
  const syncingRef = useRef<'orig' | 'san' | null>(null);
  const txtInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const findings = sanitizeResult?.findings ?? [];
  const filteredFindings = useMemo(() => {
    if (categoryFilter === 'ALL') return findings;
    return findings.filter((f) => f.category === categoryFilter);
  }, [findings, categoryFilter]);

  const categoryCounts = useMemo(() => {
    const counts: Record<EntityCategory, number> = {
      EMAIL: 0,
      PHONE: 0,
      IPV4: 0,
      IPV6: 0,
      PAN: 0,
      AADHAAR: 0,
      CARD: 0,
    };
    for (const f of findings) counts[f.category]++;
    return counts;
  }, [findings]);

  const syncScroll = (source: 'orig' | 'san') => {
    if (syncingRef.current && syncingRef.current !== source) return;
    const srcEl = source === 'orig' ? origPaneRef.current : sanPaneRef.current;
    const dstEl = source === 'orig' ? sanPaneRef.current : origPaneRef.current;
    if (!srcEl || !dstEl) return;

    syncingRef.current = source;
    const maxSrc = srcEl.scrollHeight - srcEl.clientHeight;
    const maxDst = dstEl.scrollHeight - dstEl.clientHeight;
    if (maxSrc > 0 && maxDst > 0) {
      dstEl.scrollTop = (srcEl.scrollTop / maxSrc) * maxDst;
    }
    requestAnimationFrame(() => {
      syncingRef.current = null;
    });
  };

  const handleFileLoad = async (file: File, forcedType?: 'TXT' | 'CSV') => {
    const inferredType: 'TXT' | 'CSV' =
      forcedType ?? (file.name.toLowerCase().endsWith('.csv') ? 'CSV' : 'TXT');
    const text = await file.text();
    setRawTextAndProcess(text, {
      name: file.name,
      type: inferredType,
      resetExcluded: true,
    });
    if (inferredType === 'CSV') setViewMode('csv-table');
    else setViewMode('diff');
    showToast(`Loaded ${file.name} (${(file.size / 1024).toFixed(1)} KB) locally.`);
  };

  const triggerDownload = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    registerObjectUrl(url);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(8);
    }
    showToast(`Downloaded ${filename}`);
  };

  const modeSlug = redactionMode.toLowerCase().replace(/_/g, '-');
  const baseName = stripExtension(documentName);
  const sanitizedOutput = sanitizeResult?.sanitizedText ?? '';

  const handleCopySafeSnippet = async () => {
    if (!sanitizedOutput) return;
    try {
      await navigator.clipboard.writeText(sanitizedOutput);
      showToast('Copied sanitized output snippet to clipboard.');
    } catch {
      showToast('Clipboard copy blocked by browser permissions.', 'rose');
    }
  };

  const handleCopyLog = async () => {
    if (!sanitizeResult) return;
    const logText = [
      `PURPOSE: ${sanitizeResult.log.purposeLabel}`,
      `MODE: ${sanitizeResult.log.redactionMode}`,
      ...sanitizeResult.log.steps,
      `SUMMARY: ${sanitizeResult.log.summary}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(logText);
      showToast('Copied zero-PII processing log.');
    } catch {
      showToast('Clipboard copy failed.', 'rose');
    }
  };

  const diffHeight = compactDensity ? 310 : 390;

  return (
    <div style={{ display: 'grid', gap: compactDensity ? 18 : 26 }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 16,
          paddingBottom: 18,
          borderBottom: '1px solid var(--hairline-light)',
        }}
      >
        <div>
          <span className="font-mono-label" style={{ color: 'var(--ink-light-muted)' }}>
            LOCAL SANITIZER · WEB WORKER ENGINE
          </span>
          <h1
            className="display-sub"
            style={{ marginTop: 8, color: 'var(--graphite)' }}
          >
            Protect your document.
          </h1>
          <p
            style={{
              margin: '6px 0 0',
              fontSize: 15,
              color: 'var(--ink-light-muted)',
            }}
          >
            Paste text or upload a TXT/CSV file to identify and sanitize sensitive
            information in your browser.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {sanitizeResult && (
            <Stamp
              text={
                sanitizeResult.receipt.status === 'NO_FINDINGS'
                  ? 'NO PII FOUND'
                  : 'SANITIZED'
              }
              tone={
                sanitizeResult.receipt.status === 'NO_FINDINGS' ? 'sage' : 'rose'
              }
            />
          )}
        </div>
      </div>

      {/* Upload Dropzone & Controls */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void handleFileLoad(file);
        }}
        style={{
          border: dragOver
            ? '1.5px solid var(--rose)'
            : '1px dashed var(--hairline-light-strong)',
          backgroundColor: dragOver
            ? 'rgba(243, 59, 145, 0.06)'
            : 'rgba(255, 255, 255, 0.42)',
          padding: compactDensity ? '14px 16px' : '18px 20px',
          display: 'grid',
          gap: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <input
              ref={txtInputRef}
              type="file"
              accept=".txt,.log,.md,.json,text/plain"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFileLoad(f, 'TXT');
                e.target.value = '';
              }}
            />
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,text/csv"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFileLoad(f, 'CSV');
                e.target.value = '';
              }}
            />
            <Button
              variant="graphite"
              size="sm"
              onClick={() => txtInputRef.current?.click()}
            >
              <Upload size={14} /> Upload TXT
            </Button>
            <Button
              variant="graphite-outline"
              size="sm"
              onClick={() => csvInputRef.current?.click()}
            >
              <FileSpreadsheet size={14} /> Upload CSV
            </Button>

            <select
              aria-label="Load fictional sample dataset"
              value=""
              onChange={(e) => {
                if (e.target.value) loadSampleById(e.target.value);
              }}
              style={{
                minHeight: 40,
                padding: '0 12px',
                border: '1px solid var(--hairline-light-strong)',
                backgroundColor: 'var(--ivory)',
                color: 'var(--graphite)',
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                cursor: 'pointer',
              }}
            >
              <option value="" disabled>
                Load Sample Data…
              </option>
              {SAMPLE_DATASETS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} ({s.type})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              className="font-mono-label"
              style={{ fontSize: 10.5, color: 'var(--ink-light-muted)' }}
            >
              FILE: {documentName} ({documentType})
            </span>
            <Button
              variant="graphite-outline"
              size="sm"
              onClick={clearDocumentOnly}
            >
              <Trash2 size={14} /> Clear Document
            </Button>
          </div>
        </div>

        {/* Editable Source Textarea */}
        <textarea
          aria-label="Source document text input"
          value={rawText}
          onChange={(e) =>
            setRawTextAndProcess(e.target.value, { resetExcluded: true })
          }
          placeholder="Paste text, logs, form exports, or drop a .txt / .csv file here…"
          rows={compactDensity ? 4 : 5}
          spellCheck={false}
          style={{
            width: '100%',
            padding: 12,
            border: '1px solid var(--hairline-light)',
            backgroundColor: 'rgba(255, 255, 255, 0.72)',
            color: 'var(--graphite)',
            fontFamily: 'var(--font-mono)',
            fontSize: 12.5,
            lineHeight: 1.55,
            resize: 'vertical',
          }}
        />

        {/* Determinate progress bar during Web Worker processing */}
        {isProcessing && (
          <div aria-live="polite" style={{ display: 'grid', gap: 6 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: 'var(--font-mono)',
                fontSize: 10.5,
              }}
            >
              <span>{progressPhase}</span>
              <span>{progressPercent}%</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              style={{
                height: 4,
                backgroundColor: 'var(--hairline-light)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${progressPercent}%`,
                  height: '100%',
                  backgroundColor: 'var(--rose)',
                  transition: 'width 0.15s linear',
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Mode Switcher & Category Filter Chips */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
        }}
      >
        <div style={{ display: 'grid', gap: 6 }}>
          <Tabs<RedactionMode>
            tone="light"
            ariaLabel="Redaction mode"
            value={redactionMode}
            onChange={setRedactionMode}
            items={[
              { id: 'FULL_MASK', label: '1 · Full Mask' },
              { id: 'PARTIAL_MASK', label: '2 · Partial Mask' },
              { id: 'PSEUDONYMIZE', label: '3 · Pseudonymize' },
            ]}
          />
          {redactionMode === 'PSEUDONYMIZE' && (
            <span
              className="font-mono-label"
              style={{ fontSize: 10, color: 'var(--ink-light-muted)' }}
            >
              In-memory mapping only · Pseudonymization is not irreversible anonymization.
            </span>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            className="font-mono-label"
            style={{
              padding: '6px 10px',
              fontSize: 10,
              cursor: 'pointer',
              border: '1px solid var(--hairline-light-strong)',
              backgroundColor:
                categoryFilter === 'ALL' ? 'var(--olive)' : 'transparent',
              color:
                categoryFilter === 'ALL' ? 'var(--champagne)' : 'var(--graphite)',
            }}
          >
            ALL ({findings.length})
          </button>
          {ALL_CATEGORIES.map((cat) => {
            const cnt = categoryCounts[cat];
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(active ? 'ALL' : cat)}
                className="font-mono-label"
                style={{
                  padding: '6px 10px',
                  fontSize: 10,
                  cursor: 'pointer',
                  border: `1px solid ${
                    cnt > 0
                      ? 'var(--hairline-light-strong)'
                      : 'var(--hairline-light)'
                  }`,
                  backgroundColor: active ? 'var(--olive)' : 'transparent',
                  color: active ? 'var(--champagne)' : 'var(--graphite)',
                  opacity: cnt === 0 && !active ? 0.48 : 1,
                }}
              >
                {cat}: {cnt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Diff / CSV Table Preview + Findings Sidebar */}
      <div
        className="workspace-split-layout"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.55fr) minmax(300px, 0.85fr)',
          gap: 18,
          alignItems: 'start',
        }}
      >
        <div style={{ display: 'grid', gap: 12, minWidth: 0 }}>
          {/* View controls (CSV toggle & Mobile pane toggle) */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', gap: 8 }}>
              {documentType === 'CSV' && parsedOriginalCsv && (
                <>
                  <button
                    type="button"
                    onClick={() => setViewMode('diff')}
                    className="font-mono-label"
                    style={{
                      padding: '6px 10px',
                      fontSize: 10,
                      border: '1px solid var(--hairline-light-strong)',
                      backgroundColor:
                        viewMode === 'diff' ? 'var(--graphite)' : 'transparent',
                      color:
                        viewMode === 'diff' ? 'var(--champagne)' : 'var(--graphite)',
                      cursor: 'pointer',
                    }}
                  >
                    TEXT DIFF
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('csv-table')}
                    className="font-mono-label"
                    style={{
                      padding: '6px 10px',
                      fontSize: 10,
                      border: '1px solid var(--hairline-light-strong)',
                      backgroundColor:
                        viewMode === 'csv-table' ? 'var(--graphite)' : 'transparent',
                      color:
                        viewMode === 'csv-table'
                          ? 'var(--champagne)'
                          : 'var(--graphite)',
                      cursor: 'pointer',
                    }}
                  >
                    CSV TABLE PREVIEW ({parsedOriginalCsv.rows.length} ROWS)
                  </button>
                </>
              )}
            </div>

            <div className="mobile-diff-switch" style={{ display: 'none', gap: 6 }}>
              <button
                type="button"
                onClick={() => setMobilePane('original')}
                className="font-mono-label"
                style={{
                  padding: '6px 12px',
                  fontSize: 10.5,
                  border: '1px solid var(--graphite)',
                  backgroundColor:
                    mobilePane === 'original' ? 'var(--graphite)' : 'transparent',
                  color:
                    mobilePane === 'original' ? 'var(--champagne)' : 'var(--graphite)',
                }}
              >
                Original
              </button>
              <button
                type="button"
                onClick={() => setMobilePane('sanitized')}
                className="font-mono-label"
                style={{
                  padding: '6px 12px',
                  fontSize: 10.5,
                  border: '1px solid var(--graphite)',
                  backgroundColor:
                    mobilePane === 'sanitized' ? 'var(--graphite)' : 'transparent',
                  color:
                    mobilePane === 'sanitized' ? 'var(--champagne)' : 'var(--graphite)',
                }}
              >
                Sanitized
              </button>
            </div>
          </div>

          {/* Side-by-side Diff OR CSV Table Preview */}
          {viewMode === 'csv-table' &&
          documentType === 'CSV' &&
          parsedOriginalCsv &&
          sanitizeResult?.csvSanitized ? (
            <div
              style={{
                border: '1px solid var(--hairline-light-strong)',
                overflowX: 'auto',
                maxHeight: diffHeight + 44,
                backgroundColor: 'rgba(255, 255, 255, 0.5)',
              }}
            >
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11.5,
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: 'var(--olive)', color: 'var(--champagne)' }}>
                    <th style={{ padding: '8px 10px', textAlign: 'left', borderRight: '1px solid var(--hairline-dark)' }}>
                      #
                    </th>
                    {sanitizeResult.csvSanitized.headers.map((h, i) => (
                      <th
                        key={i}
                        style={{
                          padding: '8px 10px',
                          textAlign: 'left',
                          borderRight: '1px solid var(--hairline-dark)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sanitizeResult.csvSanitized.rows.slice(0, 120).map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      style={{ borderBottom: '1px solid var(--hairline-light)' }}
                    >
                      <td
                        style={{
                          padding: '8px 10px',
                          opacity: 0.6,
                          borderRight: '1px solid var(--hairline-light)',
                        }}
                      >
                        {rIdx + 1}
                      </td>
                      {row.map((cell, cIdx) => {
                        const origCell = parsedOriginalCsv.rows[rIdx]?.[cIdx] ?? '';
                        const changed = origCell !== cell;
                        return (
                          <td
                            key={cIdx}
                            style={{
                              padding: '8px 10px',
                              borderRight: '1px solid var(--hairline-light)',
                              backgroundColor: changed
                                ? 'var(--sage-tint)'
                                : 'transparent',
                              whiteSpace: 'pre-wrap',
                            }}
                          >
                            {changed && (
                              <div
                                style={{
                                  fontSize: 10,
                                  opacity: 0.62,
                                  textDecoration: 'line-through',
                                  marginBottom: 2,
                                }}
                              >
                                {origCell}
                              </div>
                            )}
                            <div style={{ fontWeight: changed ? 600 : 400 }}>{cell}</div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              {sanitizeResult.csvSanitized.rows.length > 120 && (
                <div
                  className="font-mono-label"
                  style={{ padding: 10, fontSize: 10, opacity: 0.7 }}
                >
                  Showing first 120 rows in table preview. All{' '}
                  {sanitizeResult.csvSanitized.rows.length} rows are included in export.
                </div>
              )}
            </div>
          ) : (
            <div
              className="workspace-diff-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 12,
              }}
            >
              <div className={mobilePane === 'original' ? 'pane-active' : 'pane-hidden-mobile'}>
                <DiffPane
                  title="ORIGINAL"
                  modeLabel={`${findings.length} FINDINGS`}
                  text={rawText}
                  variant="original"
                  findings={findings}
                  excludedIds={excludedIds}
                  activeFindingId={activeFindingId}
                  onSelectFinding={setActiveFindingId}
                  scrollRef={origPaneRef}
                  onSyncScroll={() => syncScroll('orig')}
                  maxHeight={diffHeight}
                />
              </div>

              <div className={mobilePane === 'sanitized' ? 'pane-active' : 'pane-hidden-mobile'}>
                <DiffPane
                  title="SANITIZED"
                  modeLabel={redactionMode}
                  text={sanitizedOutput}
                  variant="sanitized"
                  spans={sanitizeResult?.spans ?? []}
                  activeFindingId={activeFindingId}
                  onSelectFinding={setActiveFindingId}
                  scrollRef={sanPaneRef}
                  onSyncScroll={() => syncScroll('san')}
                  maxHeight={diffHeight}
                />
              </div>
            </div>
          )}

          {/* Export action bar */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              paddingTop: 8,
            }}
          >
            <Button
              variant="rose"
              size="sm"
              disabled={!sanitizedOutput}
              onClick={() =>
                triggerDownload(
                  sanitizedOutput,
                  `hidex-sanitized-${baseName}-${modeSlug}.txt`,
                  'text/plain;charset=utf-8'
                )
              }
            >
              <Download size={14} /> Download Sanitized TXT
            </Button>

            <Button
              variant="graphite"
              size="sm"
              disabled={!sanitizedOutput}
              onClick={() =>
                triggerDownload(
                  sanitizedOutput,
                  `hidex-sanitized-${baseName}-${modeSlug}.csv`,
                  'text/csv;charset=utf-8'
                )
              }
            >
              <FileSpreadsheet size={14} /> Download Sanitized CSV
            </Button>

            <Button
              variant="graphite-outline"
              size="sm"
              disabled={!sanitizedOutput}
              onClick={handleCopySafeSnippet}
            >
              <Copy size={14} /> Copy Safe Snippet
            </Button>

            {sanitizeResult && (
              <>
                <Button
                  variant="graphite-outline"
                  size="sm"
                  onClick={() =>
                    triggerDownload(
                      formatAuditReportTxt(
                        sanitizeResult.receipt,
                        sanitizeResult.log
                      ),
                      `hidex-audit-${baseName}.txt`,
                      'text/plain;charset=utf-8'
                    )
                  }
                >
                  <FileText size={14} /> Download Audit Report (TXT)
                </Button>
                <Button
                  variant="graphite-outline"
                  size="sm"
                  onClick={() =>
                    triggerDownload(
                      formatAuditReportJson(
                        sanitizeResult.receipt,
                        sanitizeResult.log
                      ),
                      `hidex-audit-${baseName}.json`,
                      'application/json;charset=utf-8'
                    )
                  }
                >
                  <Download size={14} /> Audit JSON
                </Button>
                <Button
                  variant="graphite-outline"
                  size="sm"
                  onClick={() => window.print()}
                >
                  <Printer size={14} /> Print Receipt
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Findings Panel */}
        <aside
          aria-label="Detected findings review panel"
          style={{
            border: '1px solid var(--hairline-light-strong)',
            backgroundColor: 'rgba(255, 255, 255, 0.45)',
          }}
        >
          <div
            style={{
              padding: '12px 14px',
              borderBottom: '1px solid var(--hairline-light)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span className="font-mono-label" style={{ fontSize: 10.5 }}>
              <CheckSquare size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              FINDINGS REVIEW ({filteredFindings.length})
            </span>
            <span className="font-mono-label" style={{ fontSize: 10, opacity: 0.72 }}>
              {findings.length - excludedIds.size} INCLUDED
            </span>
          </div>

          <div style={{ maxHeight: diffHeight + 48, overflowY: 'auto' }}>
            {filteredFindings.length === 0 ? (
              <div
                style={{
                  padding: 20,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  color: 'var(--ink-light-muted)',
                }}
              >
                No matches for the current filter.
              </div>
            ) : (
              filteredFindings.map((f) => (
                <FindingRow
                  key={f.id}
                  finding={f}
                  included={!excludedIds.has(f.id)}
                  active={activeFindingId === f.id}
                  onToggleInclude={toggleFindingIncluded}
                  onSelect={(id) => {
                    setActiveFindingId(id);
                    setViewMode('diff');
                  }}
                />
              ))
            )}
          </div>
        </aside>
      </div>

      {/* Privacy Audit Receipt & Processing Log */}
      {sanitizeResult && (
        <div
          className="receipt-log-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
            gap: 18,
            alignItems: 'stretch',
          }}
        >
          <Receipt receipt={sanitizeResult.receipt} />

          <section
            aria-label="Local processing log"
            style={{
              border: '1px solid var(--hairline-light-strong)',
              backgroundColor: 'var(--olive)',
              color: 'var(--champagne)',
              padding: '20px 22px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px solid var(--hairline-dark)',
                  paddingBottom: 10,
                  marginBottom: 14,
                }}
              >
                <span className="font-mono-label" style={{ fontSize: 10.5 }}>
                  PROCESSING LOG (NO RAW PII LOGGED)
                </span>
                <button
                  type="button"
                  onClick={handleCopyLog}
                  className="font-mono-label"
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--hairline-dark)',
                    color: 'var(--champagne)',
                    padding: '4px 10px',
                    fontSize: 10,
                    cursor: 'pointer',
                  }}
                >
                  COPY LOG
                </button>
              </div>

              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11.5,
                  lineHeight: 1.65,
                  display: 'grid',
                  gap: 6,
                }}
              >
                <div>
                  <span style={{ color: 'var(--stone)' }}>PURPOSE:</span>{' '}
                  {sanitizeResult.log.purposeLabel}
                </div>
                {sanitizeResult.log.steps.map((step, i) => (
                  <div key={i} style={{ color: 'var(--champagne)', opacity: 0.92 }}>
                    <span style={{ color: 'var(--sage)', marginRight: 6 }}>›</span>
                    {step}
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                paddingTop: 12,
                borderTop: '1px solid var(--hairline-dark)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10.5,
                color: 'var(--stone)',
              }}
            >
              RULES:{' '}
              {sanitizeResult.log.rulesApplied
                .map((r) => `${r.category}@${r.version}`)
                .join(' · ')}
            </div>
          </section>
        </div>
      )}

      <style>{`
        @media (max-width: 1040px) {
          .workspace-split-layout,
          .receipt-log-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 780px) {
          .workspace-diff-grid {
            grid-template-columns: 1fr !important;
          }
          .mobile-diff-switch {
            display: inline-flex !important;
          }
          .pane-hidden-mobile {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};
