import { describe, expect, it } from 'vitest';
import {
  detectSensitiveEntities,
  isLuhnValid,
  isValidIPv4,
  isValidIPv6,
  isVerhoeffValid,
} from '../detection';

describe('HIDEX detection engine', () => {
  it('detects RFC-pragmatic emails with accurate offsets', () => {
    const input = 'Contact aarav.mehta@campus.example.edu or ops+alerts@dept.gov.in today.';
    const { findings } = detectSensitiveEntities(input);
    expect(findings.map((f) => f.category)).toEqual(['EMAIL', 'EMAIL']);
    expect(findings.map((f) => f.raw)).toEqual([
      'aarav.mehta@campus.example.edu',
      'ops+alerts@dept.gov.in',
    ]);
    for (const f of findings) {
      expect(input.slice(f.start, f.end)).toBe(f.raw);
    }
  });

  it('detects Indian phone formats (+91, 91, 0, spaces, hyphens)', () => {
    const input = 'Mobile: +91 98765 43210, alt 91234-56789, desk 09811122233, raw 7012345678';
    const { findings } = detectSensitiveEntities(input);
    expect(findings.filter((f) => f.category === 'PHONE')).toHaveLength(4);
    expect(findings[0].raw).toBe('+91 98765 43210');
    expect(findings[0].confidence).toBe('high');
  });

  it('detects IPv4 addresses while rejecting software versions and invalid octets', () => {
    const input =
      'Gateway 192.0.2.44 routed request; ignore v1.2.3.4, version 2.4.1.8, 999.1.1.1, and 1.2.3.4.5.';
    const { findings } = detectSensitiveEntities(input);
    const ips = findings.filter((f) => f.category === 'IPV4');
    expect(ips).toHaveLength(1);
    expect(ips[0].raw).toBe('192.0.2.44');
    expect(isValidIPv4('192.0.2.44')).toBe(true);
    expect(isValidIPv4('256.1.1.1')).toBe(false);
    expect(isValidIPv4('01.2.3.4')).toBe(false);
  });

  it('detects full, compressed, and mixed IPv6 while ignoring timestamps and MACs', () => {
    const input =
      'Nodes 2001:0db8:85a3:0000:0000:8a2e:0370:7334 and 2001:db8::1 and ::ffff:192.0.2.128 at 12:34:56 mac aa:bb:cc:dd:ee:ff';
    const { findings } = detectSensitiveEntities(input);
    const v6 = findings.filter((f) => f.category === 'IPV6');
    expect(v6.map((f) => f.raw)).toEqual([
      '2001:0db8:85a3:0000:0000:8a2e:0370:7334',
      '2001:db8::1',
      '::ffff:192.0.2.128',
    ]);
    expect(isValidIPv6('12:34:56')).toBe(false);
    expect(isValidIPv6('aa:bb:cc:dd:ee:ff')).toBe(false);
  });

  it('detects Indian PAN with 4th-char entity validation', () => {
    const input = 'PAN: ABCDE1234F and firm PAN ABCFD5678K';
    const { findings } = detectSensitiveEntities(input);
    const pans = findings.filter((f) => f.category === 'PAN');
    expect(pans).toHaveLength(2);
    expect(pans[1].validation).toContain('Firm');
  });

  it('detects Aadhaar format and distinguishes Verhoeff checksum status', () => {
    // 2345 6789 0123 is fictional (invalid Verhoeff); construct one Verhoeff-valid 12-digit sample too
    const base11 = '23456789012';
    let validCheck = '';
    for (let d = 0; d <= 9; d++) {
      if (isVerhoeffValid(base11 + String(d))) {
        validCheck = base11 + String(d);
        break;
      }
    }
    expect(validCheck).toHaveLength(12);

    const input = `Aadhaar fictional: 2345 6789 0123 and checksummed: ${validCheck.slice(0, 4)} ${validCheck.slice(4, 8)} ${validCheck.slice(8, 12)}`;
    const { findings } = detectSensitiveEntities(input);
    const aadhaars = findings.filter((f) => f.category === 'AADHAAR');
    expect(aadhaars).toHaveLength(2);
    expect(aadhaars[0].validation).toContain('checksum unverified');
    expect(aadhaars[1].validation).toBe('Verhoeff checksum valid');
  });

  it('validates card numbers strictly via Luhn and rejects non-Luhn 16-digit numbers', () => {
    const input = 'Card: 4111-1111-1111-1111; invalid 16-digit: 4111-1111-1111-1112; zeroes: 0000-0000-0000-0000';
    const { findings } = detectSensitiveEntities(input);
    const cards = findings.filter((f) => f.category === 'CARD');
    expect(cards).toHaveLength(1);
    expect(cards[0].raw).toBe('4111-1111-1111-1111');
    expect(cards[0].validation).toContain('Luhn valid');
    expect(isLuhnValid('4111111111111112')).toBe(false);
    expect(isLuhnValid('0000000000000000')).toBe(false);
  });

  it('avoids false positives on order IDs, timestamps, and resolves overlaps cleanly', () => {
    const input = 'Order ORD-9876543210 created 202611271138 for card 4111-1111-1111-1111';
    const { findings } = detectSensitiveEntities(input);
    expect(findings).toHaveLength(1);
    expect(findings[0].category).toBe('CARD');
  });
});
