import type { ConfidenceLevel, DetectionFinding, EntityCategory } from '../types';

export const DETECTION_RULES_META: Array<{
  category: EntityCategory;
  version: string;
  ruleName: string;
}> = [
  { category: 'EMAIL', version: '1.2.0', ruleName: 'RFC-pragmatic Email Boundary Matcher' },
  { category: 'PHONE', version: '1.3.0', ruleName: 'Indian 10-Digit Mobile Matcher (+91/91/0)' },
  { category: 'IPV4', version: '1.2.0', ruleName: 'IPv4 Octet Range (0–255) & Semver Guard' },
  { category: 'IPV6', version: '1.1.0', ruleName: 'IPv6 Full/Compressed/Mapped Hextet Validator' },
  { category: 'PAN', version: '1.1.0', ruleName: 'Indian PAN Structure & 4th-Char Holder Check' },
  { category: 'AADHAAR', version: '1.2.0', ruleName: '12-Digit Aadhaar Format & Verhoeff Checksum' },
  { category: 'CARD', version: '1.3.0', ruleName: '13–19 Digit Card Issuer & Luhn Mod-10 Check' },
];

const CATEGORY_PRIORITY: Record<EntityCategory, number> = {
  CARD: 7,
  AADHAAR: 6,
  PAN: 5,
  IPV6: 4,
  IPV4: 3,
  EMAIL: 2,
  PHONE: 1,
};

const PAN_HOLDER_TYPES: Record<string, string> = {
  P: 'Individual',
  C: 'Company',
  H: 'HUF',
  F: 'Firm',
  A: 'AOP',
  T: 'Trust',
  B: 'BOI',
  L: 'Local Authority',
  J: 'Artificial Juridical Person',
  G: 'Government',
};

// Official Verhoeff dihedral multiplication, permutation, and inverse tables
const VERHOEFF_D: number[][] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const VERHOEFF_P: number[][] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export function isVerhoeffValid(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false;
  let c = 0;
  for (let i = 0; i < digits.length; i++) {
    const digit = Number(digits[digits.length - 1 - i]);
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][digit]];
  }
  return c === 0;
}

export function isLuhnValid(digits: string): boolean {
  if (!/^\d{13,19}$/.test(digits)) return false;
  // Reject degenerate all-same-digit sequences such as 0000000000000000
  if (/^(\d)\1+$/.test(digits)) return false;

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (shouldDouble) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function identifyCardIssuer(digits: string): string | null {
  const len = digits.length;
  if (/^4/.test(digits) && (len === 13 || len === 16 || len === 19)) {
    return 'Visa';
  }
  if (
    len === 16 &&
    (/^(5[1-5])/.test(digits) ||
      /^(222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits))
  ) {
    return 'Mastercard';
  }
  if (len === 15 && /^3[47]/.test(digits)) {
    return 'Amex';
  }
  if (
    (len === 16 || len === 19) &&
    /^(60|65|81|82|508)/.test(digits)
  ) {
    return 'RuPay / Discover';
  }
  if ((len === 14 || len === 16 || len === 19) && /^(30[0-5]|36|38|39)/.test(digits)) {
    return 'Diners';
  }
  if ((len === 16 || len === 19) && /^35(2[89]|[3-8]\d)/.test(digits)) {
    return 'JCB';
  }
  if (len >= 13 && len <= 19 && /^(50|5[6-8]|6)/.test(digits)) {
    return 'Maestro';
  }
  return null;
}

export function isValidIPv4(candidate: string): boolean {
  const parts = candidate.split('.');
  if (parts.length !== 4) return false;
  for (const part of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(part)) return false;
    const num = Number(part);
    if (num < 0 || num > 255) return false;
  }
  return true;
}

export function isValidIPv6(candidate: string): boolean {
  if (!candidate.includes(':')) return false;
  const doubleColons = candidate.split('::');
  if (doubleColons.length > 2) return false;

  const hasCompression = doubleColons.length === 2;
  const leftGroups = doubleColons[0] ? doubleColons[0].split(':') : [];
  const rightRaw = hasCompression && doubleColons[1] ? doubleColons[1] : '';
  const rightGroups = rightRaw ? rightRaw.split(':') : [];

  // Handle IPv4-mapped suffix in last group
  let ipv4Embedded = false;
  const checkTrailing = hasCompression ? rightGroups : leftGroups;
  if (checkTrailing.length > 0 && checkTrailing[checkTrailing.length - 1].includes('.')) {
    const last = checkTrailing[checkTrailing.length - 1];
    if (!isValidIPv4(last)) return false;
    ipv4Embedded = true;
    checkTrailing.pop();
  }

  const allHextets = [...leftGroups, ...rightGroups];
  if (allHextets.some((g) => !/^[0-9a-fA-F]{1,4}$/.test(g))) {
    return false;
  }

  const totalUnits = allHextets.length + (ipv4Embedded ? 2 : 0);
  if (hasCompression) {
    return totalUnits < 8 && totalUnits >= 0;
  }
  return totalUnits === 8;
}

interface RawCandidate {
  category: EntityCategory;
  raw: string;
  start: number;
  end: number;
  confidence: ConfidenceLevel;
  validation: string;
  contextHint?: string;
}

const CONTEXT_PATTERNS: Record<EntityCategory, RegExp> = {
  EMAIL: /\b(e-?mail|mail|contact|inbox|user|account)\b/i,
  PHONE: /\b(phone|mobile|mob|tel|telephone|contact|whatsapp|cell|call|sms)\b/i,
  IPV4: /\b(ip|ipv4|addr|address|host|server|client|remote|src|dst|source|gateway)\b/i,
  IPV6: /\b(ip|ipv6|addr|address|host|server|client|remote|src|dst)\b/i,
  PAN: /\b(pan|tax|income|itr|permanent\s+account)\b/i,
  AADHAAR: /\b(aadhaar|aadhar|uid|uidai|ekyc|kyc)\b/i,
  CARD: /\b(card|visa|mastercard|rupay|amex|debit|credit|cc|pan\s+card|payment)\b/i,
};

function findContextHint(text: string, start: number, end: number, category: EntityCategory, extraContext?: string): string | undefined {
  const windowStart = Math.max(0, start - 36);
  const windowEnd = Math.min(text.length, end + 28);
  const surrounding = `${extraContext ?? ''} ${text.slice(windowStart, windowEnd)}`;
  const match = surrounding.match(CONTEXT_PATTERNS[category]);
  return match ? match[1].toLowerCase() : undefined;
}

function isOrderOrIdPrefixed(text: string, start: number): boolean {
  const before = text.slice(Math.max(0, start - 14), start);
  return /(?:ORD|INV|TXN|REF|PO|TICKET|ORDER|BUILD|VER|VERSION|V)[-_:#\s]*$/i.test(before);
}

function computeLineOffsets(text: string): number[] {
  const starts: number[] = [0];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\n') starts.push(i + 1);
  }
  return starts;
}

function getLineAndColumn(lineStarts: number[], index: number): { line: number; column: number } {
  let lo = 0;
  let hi = lineStarts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lineStarts[mid] <= index) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  const lineIdx = Math.max(0, hi);
  return {
    line: lineIdx + 1,
    column: index - lineStarts[lineIdx] + 1,
  };
}

export interface DetectOptions {
  extraContext?: string;
}

export interface DetectResult {
  findings: DetectionFinding[];
  overlapResolvedCount: number;
}

export function detectSensitiveEntities(text: string, options: DetectOptions = {}): DetectResult {
  if (!text) return { findings: [], overlapResolvedCount: 0 };

  const candidates: RawCandidate[] = [];
  const extraCtx = options.extraContext;

  // 1. Emails
  const emailRe = /(?<![A-Za-z0-9._%+-])([A-Za-z0-9](?:[A-Za-z0-9._%+-]{0,62}[A-Za-z0-9])?@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,24})(?![A-Za-z0-9._%+-])/g;
  for (const m of text.matchAll(emailRe)) {
    const raw = m[1];
    const start = m.index ?? 0;
    const end = start + raw.length;
    if (raw.includes('..')) continue;
    const contextHint = findContextHint(text, start, end, 'EMAIL', extraCtx);
    candidates.push({
      category: 'EMAIL',
      raw,
      start,
      end,
      confidence: 'high',
      validation: 'RFC format valid',
      contextHint,
    });
  }

  // 2. Credit Cards (13-19 digits with optional uniform or grouped separators, Luhn + issuer sanity)
  const cardRe = /(?<![A-Za-z0-9])(\d(?:[\s-]?\d){12,18})(?![A-Za-z0-9])/g;
  for (const m of text.matchAll(cardRe)) {
    const raw = m[1];
    const start = m.index ?? 0;
    const end = start + raw.length;
    const digits = raw.replace(/[\s-]/g, '');
    if (digits.length < 13 || digits.length > 19) continue;
    // Reject mixed whitespace/newline separators or leading/trailing non-card prefixes like ORD-
    if (/[\r\n]/.test(raw)) continue;
    const contextHint = findContextHint(text, start, end, 'CARD', extraCtx);
    if (isOrderOrIdPrefixed(text, start) && !contextHint) continue;
    if (!isLuhnValid(digits)) continue;
    const issuer = identifyCardIssuer(digits);
    if (!issuer && !contextHint) continue;

    candidates.push({
      category: 'CARD',
      raw,
      start,
      end,
      confidence: issuer ? 'high' : 'medium',
      validation: issuer ? `Luhn valid · ${issuer}` : 'Luhn valid',
      contextHint,
    });
  }

  // 3. Aadhaar-format numbers (12 digits, first digit 2-9, continuous or 4-4-4)
  const aadhaarRe = /(?<![A-Za-z0-9])([2-9]\d{3}(?:([ -])\d{4}\2\d{4}|\d{8}))(?![A-Za-z0-9])/g;
  for (const m of text.matchAll(aadhaarRe)) {
    const raw = m[1];
    const start = m.index ?? 0;
    const end = start + raw.length;
    const digits = raw.replace(/[ -]/g, '');
    if (/^(\d)\1+$/.test(digits)) continue;

    const contextHint = findContextHint(text, start, end, 'AADHAAR', extraCtx);
    const phoneCtx = findContextHint(text, start, end, 'PHONE', extraCtx);

    // Avoid mistaking unspaced YYYYMMDDHHMM timestamps or order IDs for Aadhaar unless Aadhaar context exists
    const isUnspaced = digits.length === raw.length;
    const looksLikeTimestamp = isUnspaced && /^20[2-3]\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])/.test(digits);
    if (looksLikeTimestamp && !contextHint) continue;
    if (isOrderOrIdPrefixed(text, start) && !contextHint) continue;
    if (isUnspaced && /^91[6-9]\d{9}$/.test(digits) && phoneCtx && !contextHint) continue;

    const verhoeffOk = isVerhoeffValid(digits);
    candidates.push({
      category: 'AADHAAR',
      raw,
      start,
      end,
      confidence: verhoeffOk || contextHint ? 'high' : 'medium',
      validation: verhoeffOk
        ? 'Verhoeff checksum valid'
        : '12-digit format valid (checksum unverified)',
      contextHint,
    });
  }

  // 4. Indian PAN ([A-Z]{5}[0-9]{4}[A-Z])
  const panRe = /(?<![A-Za-z0-9])([A-Z]{5}[0-9]{4}[A-Z])(?![A-Za-z0-9])/g;
  for (const m of text.matchAll(panRe)) {
    const raw = m[1];
    const start = m.index ?? 0;
    const end = start + raw.length;
    const holderType = PAN_HOLDER_TYPES[raw[3]];
    const contextHint = findContextHint(text, start, end, 'PAN', extraCtx);
    if (!holderType && !contextHint) continue;

    candidates.push({
      category: 'PAN',
      raw,
      start,
      end,
      confidence: holderType && contextHint ? 'high' : holderType ? 'high' : 'medium',
      validation: holderType
        ? `PAN format valid (${holderType})`
        : 'PAN pattern match (uncommon holder code)',
      contextHint,
    });
  }

  // 5. Indian Phone numbers (10 digits 6-9, optional +91 / 91 / 0)
  const phoneRe = /(?<![A-Za-z0-9.])((?:\+91[\s-]?|91[\s-]?|0[\s-]?)?[6-9]\d{4}[\s-]?\d{5}|(?:\+91[\s-]?|0[\s-]?)?[6-9]\d{2}[\s-]\d{3}[\s-]\d{4})(?![A-Za-z0-9])/g;
  for (const m of text.matchAll(phoneRe)) {
    const raw = m[1];
    const start = m.index ?? 0;
    const end = start + raw.length;
    const beforeChar = start > 0 ? text[start - 1] : '';
    const contextHint = findContextHint(text, start, end, 'PHONE', extraCtx);
    if ((beforeChar === '-' || beforeChar === '_') && isOrderOrIdPrefixed(text, start) && !contextHint) {
      continue;
    }
    if (isOrderOrIdPrefixed(text, start) && !contextHint) continue;
    // Reject if immediately after decimal/version dot or currency sign
    if (/[$₹€£]/.test(beforeChar) && !contextHint) continue;

    const digitsOnly = raw.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 12) continue;

    candidates.push({
      category: 'PHONE',
      raw,
      start,
      end,
      confidence: raw.includes('+91') || contextHint ? 'high' : 'medium',
      validation: 'IN mobile format valid',
      contextHint,
    });
  }

  // 6. IPv6
  const ipv6Re = /(?<![A-Za-z0-9:])((?:[0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}(?:\.\d{1,3}){0,3})(?![A-Za-z0-9:])/g;
  for (const m of text.matchAll(ipv6Re)) {
    const raw = m[1];
    const start = m.index ?? 0;
    const end = start + raw.length;
    if (!isValidIPv6(raw)) continue;
    const contextHint = findContextHint(text, start, end, 'IPV6', extraCtx);
    // Single compressed loopback ::1 requires surrounding whitespace/brackets or IP context
    if (raw === '::1' || raw === '::') {
      const prev = start > 0 ? text[start - 1] : ' ';
      const next = end < text.length ? text[end] : ' ';
      if (!(/[\s[\]("'=,]/.test(prev) && /[\s[\])"',;.]/.test(next)) && !contextHint) {
        continue;
      }
    }
    candidates.push({
      category: 'IPV6',
      raw,
      start,
      end,
      confidence: raw.includes('::') || raw.split(':').length === 8 ? 'high' : 'medium',
      validation: 'IPv6 syntax valid',
      contextHint,
    });
  }

  // 7. IPv4
  const ipv4Re = /(?<![\d.])((?:\d{1,3}\.){3}\d{1,3})(?![\d.])/g;
  for (const m of text.matchAll(ipv4Re)) {
    const raw = m[1];
    const start = m.index ?? 0;
    const end = start + raw.length;
    if (!isValidIPv4(raw)) continue;

    const contextHint = findContextHint(text, start, end, 'IPV4', extraCtx);
    // Guard against software version strings like v1.2.3.4 or "version 1.0.2.3"
    const beforeShort = text.slice(Math.max(0, start - 16), start);
    if (/(?:^|[\s(])v$/i.test(beforeShort) || /\b(?:version|ver|release|sdk|build|v\.)\s*$/i.test(beforeShort)) {
      if (!contextHint) continue;
    }

    candidates.push({
      category: 'IPV4',
      raw,
      start,
      end,
      confidence: contextHint ? 'high' : 'medium',
      validation: 'Octets 0–255 valid',
      contextHint,
    });
  }

  // Resolve duplicates and overlaps by priority, then longest match, then earlier offset
  candidates.sort((a, b) => {
    const prioDiff = CATEGORY_PRIORITY[b.category] - CATEGORY_PRIORITY[a.category];
    if (prioDiff !== 0) return prioDiff;
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  const accepted: RawCandidate[] = [];
  let overlapResolvedCount = 0;

  for (const cand of candidates) {
    const overlaps = accepted.some(
      (existing) => !(cand.end <= existing.start || cand.start >= existing.end)
    );
    if (overlaps) {
      overlapResolvedCount++;
      continue;
    }
    accepted.push(cand);
  }

  accepted.sort((a, b) => a.start - b.start);

  const lineStarts = computeLineOffsets(text);
  const findings: DetectionFinding[] = accepted.map((c, idx) => {
    const pos = getLineAndColumn(lineStarts, c.start);
    return {
      id: `f-${idx + 1}-${c.category}-${c.start}`,
      category: c.category,
      raw: c.raw,
      start: c.start,
      end: c.end,
      confidence: c.confidence,
      validation: c.validation,
      contextHint: c.contextHint,
      line: pos.line,
      column: pos.column,
    };
  });

  return { findings, overlapResolvedCount };
}
