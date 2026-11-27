import React, { useState } from 'react';
import { useHidexSession } from '../../context/HidexSessionContext';
import type { PurposeClassification } from '../../lib/types';
import { Button } from '../ui/Button';
import { CropFrame } from '../ui/CropFrame';

interface PreviewField {
  name: string;
  status: PurposeClassification;
  explanations: Record<PurposeClassification, string>;
}

const INITIAL_FIELDS: PreviewField[] = [
  {
    name: 'Full Name',
    status: 'ESSENTIAL',
    explanations: {
      ESSENTIAL: 'Full Name identifies the applicant for scholarship verification.',
      OPTIONAL: 'Marked optional — keep only if anonymized review is preferred initially.',
      NEEDS_REVIEW: 'Flagged for manual confirmation against scholarship intake rules.',
    },
  },
  {
    name: 'Email',
    status: 'ESSENTIAL',
    explanations: {
      ESSENTIAL: 'Email is required to deliver scholarship award updates.',
      OPTIONAL: 'Optional if physical or portal-only notices are used.',
      NEEDS_REVIEW: 'Verify whether secondary contact addresses are necessary.',
    },
  },
  {
    name: 'Mobile Number',
    status: 'OPTIONAL',
    explanations: {
      ESSENTIAL: 'Treated as essential for urgent SMS verification.',
      OPTIONAL: 'Helpful as fallback contact, but not strictly required when email exists.',
      NEEDS_REVIEW: 'Confirm phone numbers are masked or purged after selection.',
    },
  },
  {
    name: 'Aadhaar Number',
    status: 'NEEDS_REVIEW',
    explanations: {
      ESSENTIAL: 'Overridden to essential — document clear statutory or grant policy basis.',
      OPTIONAL: 'Overridden to optional — collect only at final disbursement if needed.',
      NEEDS_REVIEW:
        'Aadhaar is sensitive and is not usually required to receive a scholarship notification — confirm it is needed.',
    },
  },
  {
    name: 'Bank Information',
    status: 'NEEDS_REVIEW',
    explanations: {
      ESSENTIAL: 'Overridden — ensure bank details are encrypted and restricted.',
      OPTIONAL: 'Collect bank account details only after award approval, not on initial forms.',
      NEEDS_REVIEW:
        'Bank details are sensitive financial records — avoid collecting upfront before selection.',
    },
  },
];

const ORDER: PurposeClassification[] = ['ESSENTIAL', 'OPTIONAL', 'NEEDS_REVIEW'];

export const PurposePreviewSection: React.FC = () => {
  const { navigate } = useHidexSession();
  const [fields, setFields] = useState<PreviewField[]>(INITIAL_FIELDS);
  const [selectedName, setSelectedName] = useState<string>('Aadhaar Number');

  const cycleField = (name: string) => {
    setSelectedName(name);
    setFields((prev) =>
      prev.map((f) => {
        if (f.name !== name) return f;
        const nextIdx = (ORDER.indexOf(f.status) + 1) % ORDER.length;
        return { ...f, status: ORDER[nextIdx] };
      })
    );
  };

  const activeField = fields.find((f) => f.name === selectedName) ?? fields[3];

  const chipStyle = (status: PurposeClassification): React.CSSProperties => {
    if (status === 'ESSENTIAL') {
      return {
        backgroundColor: 'var(--graphite)',
        color: 'var(--champagne)',
        border: '1px solid var(--graphite)',
      };
    }
    if (status === 'OPTIONAL') {
      return {
        backgroundColor: 'transparent',
        color: 'var(--graphite)',
        border: '1px solid var(--hairline-light-strong)',
      };
    }
    return {
      backgroundColor: 'transparent',
      color: 'var(--graphite)',
      border: '1.5px solid var(--rose)',
    };
  };

  const formatLabel = (status: PurposeClassification) =>
    status === 'NEEDS_REVIEW' ? 'NEEDS REVIEW' : status;

  return (
    <section
      id="purpose-lens"
      data-nav-tone="light"
      className="band-ivory"
      style={{
        paddingBlock: 'clamp(72px, 10vw, 136px)',
      }}
    >
      <div className="container-editorial">
        <div
          className="purpose-preview-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 0.9fr) minmax(0, 1.1fr)',
            gap: 'clamp(32px, 5vw, 72px)',
            alignItems: 'center',
          }}
        >
          <div>
            <span className="font-mono-label" style={{ color: 'var(--ink-light-muted)' }}>
              PURPOSE LENS
            </span>
            <h2
              className="display-section"
              style={{
                marginTop: 14,
                color: 'var(--graphite)',
              }}
            >
              Before you collect it, ask why.
            </h2>
            <p
              style={{
                marginTop: 22,
                fontSize: 16.5,
                lineHeight: 1.6,
                color: 'var(--ink-light-muted)',
                maxWidth: 460,
              }}
            >
              HIDEX helps organizations review the fields they collect against
              their <em>stated purpose</em> — flagging high-risk fields before a
              form goes live.
            </p>

            <div style={{ marginTop: 28 }}>
              <Button
                variant="graphite"
                size="md"
                onClick={() => navigate('workspace', 'purpose')}
              >
                Explore Purpose Lens
              </Button>
            </div>
          </div>

          <CropFrame
            tone="light"
            label="FORM PURPOSE: SCHOLARSHIP APPLICATION"
            style={{
              padding: '28px 24px 22px',
              backgroundColor: 'rgba(255, 255, 255, 0.45)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
                fontFamily: 'var(--font-mono)',
                fontSize: 10.5,
                color: 'var(--ink-light-muted)',
              }}
            >
              <span>FIELD AUDIT (CLICK ANY STATUS TO CYCLE)</span>
              <span>{fields.length} FIELDS</span>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              {fields.map((field) => (
                <div
                  key={field.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 12px',
                    border:
                      selectedName === field.name
                        ? '1px solid var(--graphite)'
                        : '1px solid var(--hairline-light)',
                    backgroundColor:
                      selectedName === field.name
                        ? 'rgba(216, 208, 189, 0.28)'
                        : 'transparent',
                  }}
                >
                  <span style={{ fontWeight: 500, fontSize: 15 }}>{field.name}</span>
                  <button
                    type="button"
                    onClick={() => cycleField(field.name)}
                    className="font-mono-label"
                    style={{
                      padding: '5px 10px',
                      fontSize: 10,
                      cursor: 'pointer',
                      minHeight: 32,
                      ...chipStyle(field.status),
                    }}
                  >
                    {formatLabel(field.status)}
                  </button>
                </div>
              ))}
            </div>

            <div
              aria-live="polite"
              style={{
                marginTop: 16,
                padding: '12px 14px',
                borderLeft: `2px solid ${
                  activeField.status === 'NEEDS_REVIEW'
                    ? 'var(--rose)'
                    : 'var(--olive)'
                }`,
                backgroundColor: 'rgba(216, 208, 189, 0.25)',
                fontSize: 13.5,
                lineHeight: 1.5,
              }}
            >
              <strong style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                {activeField.name.toUpperCase()}:{' '}
              </strong>
              {activeField.explanations[activeField.status]}
            </div>

            <p
              className="font-mono-label"
              style={{
                margin: '14px 0 0',
                fontSize: 10,
                color: 'var(--ink-light-muted)',
              }}
            >
              Guidance based on editable rules — not a legal determination.
            </p>
          </CropFrame>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .purpose-preview-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
};
