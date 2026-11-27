import React, { useState } from 'react';
import { Download, FileSpreadsheet, SlidersHorizontal } from 'lucide-react';
import { useHidexSession } from '../../context/HidexSessionContext';
import {
  DEFAULT_PURPOSE_RULES,
  formatPurposeReportJson,
  formatPurposeReportTxt,
  PURPOSE_DISCLAIMER,
} from '../../lib/purpose';
import type { PurposeClassification } from '../../lib/types';
import { Button } from '../ui/Button';

export const PurposeLensTab: React.FC = () => {
  const {
    purposeRules,
    setPurposeRules,
    purposeId,
    setPurposeId,
    customPurposeText,
    setCustomPurposeText,
    fieldInputText,
    setFieldInputText,
    overrideField,
    purposeAnalysis,
    purposeReport,
    parsedOriginalCsv,
    importCsvHeadersToPurpose,
    showToast,
    registerObjectUrl,
  } = useHidexSession();

  const [showRuleEditor, setShowRuleEditor] = useState(false);

  const activeRule =
    purposeRules.find((r) => r.id === purposeId) ?? purposeRules[0];

  const updateRuleKeywords = (
    key: 'essentialKeywords' | 'optionalKeywords' | 'sensitiveKeywords',
    rawCsv: string
  ) => {
    const arr = rawCsv
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setPurposeRules((prev) =>
      prev.map((r) => (r.id === activeRule.id ? { ...r, [key]: arr } : r))
    );
  };

  const downloadReport = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    registerObjectUrl(url);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast(`Exported ${filename}`);
  };

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      {/* Header */}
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
            PURPOSE LENS · DATA MINIMIZATION REVIEW
          </span>
          <h1 className="display-sub" style={{ marginTop: 8 }}>
            Before you collect it, ask why.
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--ink-light-muted)' }}>
            Evaluate every form field or CSV header against your stated collection purpose.
          </p>
        </div>

        <Button
          variant="graphite-outline"
          size="sm"
          onClick={() => setShowRuleEditor((v) => !v)}
        >
          <SlidersHorizontal size={14} />{' '}
          {showRuleEditor ? 'Hide Editable Rules' : 'Inspect / Edit Rules'}
        </Button>
      </div>

      {/* Inputs: Purpose Preset + Field List */}
      <div
        className="purpose-input-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
          gap: 18,
        }}
      >
        <div
          style={{
            border: '1px solid var(--hairline-light-strong)',
            backgroundColor: 'rgba(255, 255, 255, 0.45)',
            padding: 18,
            display: 'grid',
            gap: 12,
          }}
        >
          <span className="font-mono-label" style={{ fontSize: 10.5 }}>
            1 · STATED PURPOSE OF COLLECTION
          </span>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {purposeRules.map((rule) => {
              const selected = rule.id === purposeId;
              return (
                <button
                  key={rule.id}
                  type="button"
                  onClick={() => setPurposeId(rule.id)}
                  className="font-mono-label"
                  style={{
                    padding: '7px 11px',
                    fontSize: 10,
                    cursor: 'pointer',
                    border: '1px solid var(--hairline-light-strong)',
                    backgroundColor: selected ? 'var(--olive)' : 'transparent',
                    color: selected ? 'var(--champagne)' : 'var(--graphite)',
                  }}
                >
                  {rule.label}
                </button>
              );
            })}
          </div>

          <label
            htmlFor="purpose-custom-text"
            className="font-mono-label"
            style={{ fontSize: 10, color: 'var(--ink-light-muted)' }}
          >
            Purpose Context / Custom Description
          </label>
          <input
            id="purpose-custom-text"
            type="text"
            value={customPurposeText}
            onChange={(e) => setCustomPurposeText(e.target.value)}
            placeholder={`Optional context for ${activeRule.label}…`}
            style={{
              padding: '10px 12px',
              border: '1px solid var(--hairline-light-strong)',
              backgroundColor: 'rgba(255, 255, 255, 0.72)',
              fontFamily: 'var(--font-sans)',
              fontSize: 14,
              color: 'var(--graphite)',
            }}
          />
          <div style={{ fontSize: 13, color: 'var(--ink-light-muted)' }}>
            {activeRule.description}
          </div>
        </div>

        <div
          style={{
            border: '1px solid var(--hairline-light-strong)',
            backgroundColor: 'rgba(255, 255, 255, 0.45)',
            padding: 18,
            display: 'grid',
            gap: 10,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <label
              htmlFor="purpose-fields-textarea"
              className="font-mono-label"
              style={{ fontSize: 10.5 }}
            >
              2 · FORM FIELDS (ONE PER LINE OR COMMA-SEPARATED)
            </label>
            {parsedOriginalCsv && parsedOriginalCsv.headers.length > 0 && (
              <Button
                variant="graphite-outline"
                size="sm"
                onClick={importCsvHeadersToPurpose}
              >
                <FileSpreadsheet size={13} /> Use CSV Headers
              </Button>
            )}
          </div>

          <textarea
            id="purpose-fields-textarea"
            value={fieldInputText}
            onChange={(e) => setFieldInputText(e.target.value)}
            rows={5}
            style={{
              width: '100%',
              padding: 12,
              border: '1px solid var(--hairline-light-strong)',
              backgroundColor: 'rgba(255, 255, 255, 0.72)',
              fontFamily: 'var(--font-mono)',
              fontSize: 12.5,
              lineHeight: 1.6,
              color: 'var(--graphite)',
            }}
          />
        </div>
      </div>

      {/* Editable Transparent Rules Panel */}
      {showRuleEditor && (
        <section
          aria-label="Editable purpose rules"
          style={{
            border: '1px solid var(--graphite)',
            backgroundColor: 'var(--olive)',
            color: 'var(--champagne)',
            padding: 20,
            display: 'grid',
            gap: 14,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <span className="font-mono-label">
              TRANSPARENT RULE SET FOR: {activeRule.label}
            </span>
            <button
              type="button"
              onClick={() => {
                setPurposeRules(DEFAULT_PURPOSE_RULES);
                showToast('Purpose rules restored to defaults.');
              }}
              className="font-mono-label"
              style={{
                background: 'transparent',
                border: '1px solid var(--hairline-dark-strong)',
                color: 'var(--champagne)',
                padding: '6px 12px',
                fontSize: 10,
                cursor: 'pointer',
              }}
            >
              Reset Defaults
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 12,
            }}
          >
            {(
              [
                ['essentialKeywords', 'Essential Keywords'],
                ['optionalKeywords', 'Optional Keywords'],
                ['sensitiveKeywords', 'Sensitive / Needs Review Keywords'],
              ] as const
            ).map(([key, title]) => (
              <div key={key} style={{ display: 'grid', gap: 6 }}>
                <label className="font-mono-label" style={{ fontSize: 10, color: 'var(--stone)' }}>
                  {title}
                </label>
                <textarea
                  rows={3}
                  value={activeRule[key].join(', ')}
                  onChange={(e) => updateRuleKeywords(key, e.target.value)}
                  style={{
                    padding: 10,
                    backgroundColor: 'rgba(36, 39, 32, 0.72)',
                    color: 'var(--champagne)',
                    border: '1px solid var(--hairline-dark)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11.5,
                  }}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Summary & Minimization Score Bar */}
      <div
        style={{
          border: '1px solid var(--hairline-light-strong)',
          backgroundColor: 'rgba(255, 255, 255, 0.5)',
          padding: '18px 20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          <div className="font-mono-label" style={{ fontSize: 11 }}>
            {purposeReport.counts.essential} essential · {purposeReport.counts.optional}{' '}
            optional · {purposeReport.counts.needsReview} need review
          </div>
          <p
            style={{
              margin: '6px 0 0',
              fontSize: 13,
              color: 'var(--ink-light-muted)',
              maxWidth: 640,
            }}
          >
            {purposeReport.scoreExplanation}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ textAlign: 'right' }}>
            <div className="font-mono-label" style={{ fontSize: 10 }}>
              MINIMIZATION SCORE
            </div>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: 34,
                fontWeight: 600,
                lineHeight: 1,
                color:
                  purposeReport.minimizationScore >= 75
                    ? 'var(--olive)'
                    : 'var(--graphite)',
              }}
            >
              {purposeReport.minimizationScore}%
            </div>
          </div>
        </div>
      </div>

      {/* Classification Table with Manual Overrides & Notes */}
      <div
        style={{
          border: '1px solid var(--hairline-light-strong)',
          backgroundColor: 'rgba(255, 255, 255, 0.45)',
        }}
      >
        {purposeAnalysis.length === 0 ? (
          <div style={{ padding: 22, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
            Add form field names above to evaluate necessity.
          </div>
        ) : (
          purposeAnalysis.map((item) => (
            <div
              key={item.id}
              className="purpose-field-row"
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(150px, 0.9fr) 165px minmax(0, 1.5fr) minmax(160px, 0.8fr)',
                gap: 14,
                alignItems: 'center',
                padding: '14px 16px',
                borderBottom: '1px solid var(--hairline-light)',
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 14.5 }}>{item.fieldName}</div>
                <div
                  className="font-mono-label"
                  style={{ fontSize: 9.5, marginTop: 4, color: 'var(--ink-light-muted)' }}
                >
                  {item.matchedRule}
                  {item.userOverridden ? ' · OVERRIDDEN' : ''}
                </div>
              </div>

              <select
                aria-label={`Classification for ${item.fieldName}`}
                value={item.classification}
                onChange={(e) =>
                  overrideField(item.id, {
                    classification: e.target.value as PurposeClassification,
                  })
                }
                style={{
                  padding: '8px 10px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10.5,
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  backgroundColor:
                    item.classification === 'ESSENTIAL'
                      ? 'var(--graphite)'
                      : 'var(--ivory)',
                  color:
                    item.classification === 'ESSENTIAL'
                      ? 'var(--champagne)'
                      : 'var(--graphite)',
                  border:
                    item.classification === 'NEEDS_REVIEW'
                      ? '1.5px solid var(--rose)'
                      : '1px solid var(--hairline-light-strong)',
                  cursor: 'pointer',
                }}
              >
                <option value="ESSENTIAL">ESSENTIAL</option>
                <option value="OPTIONAL">OPTIONAL</option>
                <option value="NEEDS_REVIEW">NEEDS REVIEW</option>
              </select>

              <div style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--graphite)' }}>
                {item.explanation}
              </div>

              <input
                type="text"
                aria-label={`Reviewer note for ${item.fieldName}`}
                value={item.userNote}
                onChange={(e) => overrideField(item.id, { note: e.target.value })}
                placeholder="Add reviewer note…"
                style={{
                  padding: '7px 10px',
                  border: '1px solid var(--hairline-light)',
                  backgroundColor: 'rgba(255, 255, 255, 0.72)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                }}
              />
            </div>
          ))
        )}
      </div>

      {/* Footer disclaimer & export */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <p
          className="font-mono-label"
          style={{ margin: 0, fontSize: 10.5, color: 'var(--ink-light-muted)' }}
        >
          {PURPOSE_DISCLAIMER}
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Button
            variant="rose"
            size="sm"
            onClick={() =>
              downloadReport(
                formatPurposeReportTxt(purposeReport),
                `hidex-purpose-lens-${purposeId}.txt`,
                'text/plain;charset=utf-8'
              )
            }
          >
            <Download size={14} /> Export Purpose Report (TXT)
          </Button>
          <Button
            variant="graphite-outline"
            size="sm"
            onClick={() =>
              downloadReport(
                formatPurposeReportJson(purposeReport),
                `hidex-purpose-lens-${purposeId}.json`,
                'application/json;charset=utf-8'
              )
            }
          >
            <Download size={14} /> Export JSON
          </Button>
        </div>
      </div>

      <style>{`
        @media (max-width: 960px) {
          .purpose-input-grid {
            grid-template-columns: 1fr !important;
          }
          .purpose-field-row {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
