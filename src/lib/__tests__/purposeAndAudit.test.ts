import { describe, expect, it } from 'vitest';
import { createAuditReceipt, createProcessingLog, formatAuditReportTxt } from '../audit';
import { detectSensitiveEntities } from '../detection';
import { analyzeFieldsForPurpose, buildPurposeReport, PURPOSE_DISCLAIMER } from '../purpose';

describe('HIDEX Purpose Lens and Audit Engine', () => {
  it('classifies scholarship fields transparently and flags sensitive fields for review', () => {
    const analyzed = analyzeFieldsForPurpose('scholarship', '', [
      'Full Name',
      'Email',
      'Mobile Number',
      'Aadhaar Number',
      'Bank Information',
    ]);

    const byName = Object.fromEntries(analyzed.map((f) => [f.fieldName, f]));
    expect(byName['Full Name'].classification).toBe('ESSENTIAL');
    expect(byName['Email'].classification).toBe('ESSENTIAL');
    expect(byName['Mobile Number'].classification).toBe('OPTIONAL');
    expect(byName['Aadhaar Number'].classification).toBe('NEEDS_REVIEW');
    expect(byName['Bank Information'].classification).toBe('NEEDS_REVIEW');

    const report = buildPurposeReport('scholarship', 'Scholarship application', analyzed);
    expect(report.counts).toEqual({ essential: 2, optional: 1, needsReview: 2 });
    expect(report.disclaimer).toBe(PURPOSE_DISCLAIMER);
  });

  it('generates zero-PII audit receipts and processing logs', () => {
    const secretEmail = 'hidden.citizen@example.com';
    const secretPan = 'ABCDE1234F';
    const input = `Email: ${secretEmail}, PAN: ${secretPan}`;
    const { findings, overlapResolvedCount } = detectSensitiveEntities(input);
    const excluded = new Set<string>();

    const receipt = createAuditReceipt({
      documentName: 'test-intake.txt',
      documentType: 'TXT',
      redactionMode: 'PARTIAL_MASK',
      findings,
      excludedIds: excluded,
      replacementCount: 2,
    });
    const log = createProcessingLog({
      purposeLabel: 'Scholarship application',
      documentName: 'test-intake.txt',
      documentType: 'TXT',
      redactionMode: 'PARTIAL_MASK',
      receipt,
      overlapResolvedCount,
    });

    const txtReport = formatAuditReportTxt(receipt, log);
    expect(txtReport).not.toContain(secretEmail);
    expect(txtReport).not.toContain(secretPan);
    expect(txtReport).toContain('TOTAL DETECTED'.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).replace('Total Detected', 'Total Detected'));
    expect(receipt.categoryCounts.EMAIL).toBe(1);
    expect(receipt.categoryCounts.PAN).toBe(1);
  });
});
