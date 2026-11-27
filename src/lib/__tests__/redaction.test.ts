import { describe, expect, it } from 'vitest';
import { detectSensitiveEntities } from '../detection';
import { partialMaskValue, PseudonymStore, redactText } from '../redaction';

describe('HIDEX redaction engine', () => {
  it('supports Full Mask redaction', () => {
    const input = 'Email: citizen@example.com, Phone: 9876543210';
    const { findings } = detectSensitiveEntities(input);
    const res = redactText(input, findings, 'FULL_MASK');
    expect(res.sanitizedText).toBe('Email: [REDACTED], Phone: [REDACTED]');
    expect(res.replacementCount).toBe(2);
  });

  it('supports type-specific Partial Mask never exposing more than last 4 where applicable', () => {
    expect(partialMaskValue('EMAIL', 'citizen@example.com')).toBe('c*****@example.com');
    expect(partialMaskValue('PHONE', '9876543210')).toBe('XXXXXX3210');
    expect(partialMaskValue('PHONE', '+91 98765 43210')).toBe('XXXXXX3210');
    expect(partialMaskValue('CARD', '4111-1111-1111-1234')).toBe('XXXX-XXXX-XXXX-1234');
    expect(partialMaskValue('AADHAAR', '2345 6789 0123')).toBe('XXXX XXXX 0123');
    expect(partialMaskValue('PAN', 'ABCDE1234F')).toBe('XXXXX1234X');
    expect(partialMaskValue('IPV4', '192.168.1.45')).toBe('192.168.X.X');
  });

  it('produces consistent in-memory pseudonyms across normalized formats', () => {
    const input = [
      'Primary: Citizen@Example.com and +91 98765 43210',
      'Repeat: citizen@example.com and 09876543210',
      'Second user: other@example.com and 9123456789',
    ].join('\n');

    const { findings } = detectSensitiveEntities(input);
    const store = new PseudonymStore();
    const res = redactText(input, findings, 'PSEUDONYMIZE', { pseudonymStore: store });

    expect(res.sanitizedText).toContain('Primary: USER_01 and PHONE_01');
    expect(res.sanitizedText).toContain('Repeat: USER_01 and PHONE_01');
    expect(res.sanitizedText).toContain('Second user: USER_02 and PHONE_02');
    expect(store.size).toBe(4);

    store.clear();
    expect(store.size).toBe(0);
  });

  it('honors excluded finding IDs cleanly without altering other spans', () => {
    const input = 'Mail a@example.com and b@example.com';
    const { findings } = detectSensitiveEntities(input);
    const excluded = new Set([findings[0].id]);
    const res = redactText(input, findings, 'FULL_MASK', { excludedIds: excluded });
    expect(res.sanitizedText).toBe('Mail a@example.com and [REDACTED]');
    expect(res.replacementCount).toBe(1);
  });
});
