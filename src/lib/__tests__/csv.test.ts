import { describe, expect, it } from 'vitest';
import { parseCsv, sanitizeCsvDocument, serializeCsv } from '../csv';

describe('HIDEX RFC-4180 CSV parser and sanitizer', () => {
  it('preserves BOM, CRLF, quoted fields, embedded commas, line breaks, and unicode', () => {
    const raw =
      '\uFEFFName,Email,Notes\r\n' +
      '"Mehta, Aarav",aarav@example.com,"Line one\r\nLine two with ""quotes"" and ₹100"\r\n' +
      '"Nair, Kavya",kavya@example.org,"Clean, value"';

    const doc = parseCsv(raw);
    expect(doc.hasBom).toBe(true);
    expect(doc.lineEnding).toBe('\r\n');
    expect(doc.headers).toEqual(['Name', 'Email', 'Notes']);
    expect(doc.rows[0][2]).toBe('Line one\r\nLine two with "quotes" and ₹100');

    const roundTrip = serializeCsv(doc);
    expect(roundTrip).toBe(raw);
  });

  it('sanitizes cells consistently across rows without breaking CSV structure', () => {
    const raw = [
      'Applicant,Email,Mobile,Notes',
      '"Mehta, Aarav",aarav@example.com,+91 98765 43210,"Uses aarav@example.com, primary"',
      '"Mehta, Aarav",AARAV@EXAMPLE.COM,9876543210,"Second line\nPAN ABCDE1234F"',
    ].join('\n');

    const res = sanitizeCsvDocument(raw, 'PSEUDONYMIZE');
    expect(res.sanitizedDoc.headers).toEqual(['Applicant', 'Email', 'Mobile', 'Notes']);
    expect(res.sanitizedDoc.rows[0][1]).toBe('USER_01');
    expect(res.sanitizedDoc.rows[1][1]).toBe('USER_01');
    expect(res.sanitizedDoc.rows[0][2]).toBe('PHONE_01');
    expect(res.sanitizedDoc.rows[1][2]).toBe('PHONE_01');
    expect(res.sanitizedDoc.rows[1][3]).toContain('PAN_01');

    // Reparsing serialized sanitized CSV keeps exact row & column count
    const reparsed = parseCsv(res.sanitizedText);
    expect(reparsed.rows).toHaveLength(2);
    expect(reparsed.rows[0]).toHaveLength(4);
    expect(reparsed.rows[1]).toHaveLength(4);
  });
});
