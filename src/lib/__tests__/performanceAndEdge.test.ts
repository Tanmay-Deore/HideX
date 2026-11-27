import { describe, expect, it } from 'vitest';
import { sanitizeCsvDocument } from '../csv';
import { detectSensitiveEntities } from '../detection';
import { processDocumentSync } from '../engine';
import { PseudonymStore, redactText } from '../redaction';

describe('HIDEX scale, overlap, and edge-case guarantees', () => {
  it('handles overlapping card vs Aadhaar vs phone with strict priority', () => {
    // 16-digit valid Luhn Visa card (contains 12 digits and 10 digits substrings inside it)
    const input = 'Payment card 4532015112830366 confirmed.';
    const { findings, overlapResolvedCount } = detectSensitiveEntities(input);
    expect(findings).toHaveLength(1);
    expect(findings[0].category).toBe('CARD');
    expect(findings[0].raw).toBe('4532015112830366');
    expect(overlapResolvedCount).toBeGreaterThanOrEqual(0);
  });

  it('normalizes phone variations (+91, 0, raw) to a single pseudonym', () => {
    const input = 'Calls: +91 98765 43210, 09876543210, 98765-43210';
    const { findings } = detectSensitiveEntities(input);
    const store = new PseudonymStore();
    const res = redactText(input, findings, 'PSEUDONYMIZE', { pseudonymStore: store });
    expect(res.sanitizedText).toBe('Calls: PHONE_01, PHONE_01, PHONE_01');
  });

  it('processes a multi-megabyte CSV payload swiftly while keeping structure intact', () => {
    const header = 'Name,Email,Mobile,Aadhaar,Notes\n';
    const sampleRow =
      '"Mehta, Aarav",aarav.mehta@example.com,+91 98765 43210,2345 6789 0123,"Verified record"\n';
    // ~1.5MB+ deterministic CSV stress fixture (~18,000 rows)
    const rows = sampleRow.repeat(18000);
    const payload = header + rows;
    expect(payload.length).toBeGreaterThan(1_400_000);

    const t0 = performance.now();
    const res = sanitizeCsvDocument(payload, 'PARTIAL_MASK');
    const elapsedMs = performance.now() - t0;

    expect(res.sanitizedDoc.rows).toHaveLength(18000);
    expect(res.replacementCount).toBe(54000);
    expect(res.sanitizedDoc.rows[0][1]).toBe('a*****@example.com');
    expect(res.sanitizedDoc.rows[0][2]).toBe('XXXXXX3210');
    expect(res.sanitizedDoc.rows[0][3]).toBe('XXXX XXXX 0123');
    // Should finish comfortably under a few seconds even on single thread
    expect(elapsedMs).toBeLessThan(8000);
  });

  it('produces zero PII inside engine receipt and processing log', () => {
    const secretEmail = 'vip.citizen@example.org';
    const secretCard = '4532-0151-1283-0366';
    const res = processDocumentSync({
      text: `Owner ${secretEmail} used ${secretCard}`,
      documentName: 'audit-check.txt',
      documentType: 'TXT',
      mode: 'FULL_MASK',
    });

    const serialized = JSON.stringify({ receipt: res.receipt, log: res.log });
    expect(serialized).not.toContain(secretEmail);
    expect(serialized).not.toContain(secretCard);
    expect(res.sanitizedText).toBe('Owner [REDACTED] used [REDACTED]');
  });
});
