import type {
  DetectionFinding,
  EntityCategory,
  RedactedSpan,
  RedactionMode,
  RedactionResult,
} from '../types';

const PSEUDONYM_PREFIX: Record<EntityCategory, string> = {
  EMAIL: 'USER',
  PHONE: 'PHONE',
  IPV4: 'IP',
  IPV6: 'IP',
  PAN: 'PAN',
  AADHAAR: 'AADHAAR',
  CARD: 'CARD',
};

function expandIPv6(ip: string): string {
  const trimmed = ip.trim().toLowerCase();
  if (!trimmed.includes('::')) {
    return trimmed
      .split(':')
      .map((g) => g.padStart(4, '0'))
      .join(':');
  }
  const [leftRaw, rightRaw] = trimmed.split('::');
  const left = leftRaw ? leftRaw.split(':') : [];
  const right = rightRaw ? rightRaw.split(':') : [];
  // Count IPv4 tail if embedded (counts as 2 hextets)
  let embeddedUnits = 0;
  if (right.length > 0 && right[right.length - 1].includes('.')) {
    embeddedUnits = 1; // 1 extra hextet beyond 1 slot
  }
  const missing = Math.max(0, 8 - (left.length + right.length + embeddedUnits));
  const zeros = Array.from({ length: missing }, () => '0000');
  const paddedLeft = left.map((g) => g.padStart(4, '0'));
  const paddedRight = right.map((g) => (g.includes('.') ? g : g.padStart(4, '0')));
  return [...paddedLeft, ...zeros, ...paddedRight].join(':');
}

export function normalizeEntityValue(category: EntityCategory, raw: string): string {
  switch (category) {
    case 'EMAIL':
      return raw.trim().toLowerCase();
    case 'PHONE': {
      const digits = raw.replace(/\D/g, '');
      return digits.length >= 10 ? digits.slice(-10) : digits;
    }
    case 'PAN':
      return raw.trim().toUpperCase();
    case 'AADHAAR':
    case 'CARD':
      return raw.replace(/\D/g, '');
    case 'IPV4':
      return raw.trim();
    case 'IPV6':
      return expandIPv6(raw);
  }
}

export class PseudonymStore {
  private readonly mappings = new Map<string, string>();
  private readonly counters = new Map<string, number>();

  getOrCreate(category: EntityCategory, raw: string): string {
    const prefix = PSEUDONYM_PREFIX[category];
    const normalized = normalizeEntityValue(category, raw);
    const key = `${prefix}:${normalized}`;
    const existing = this.mappings.get(key);
    if (existing) return existing;

    const nextCount = (this.counters.get(prefix) ?? 0) + 1;
    this.counters.set(prefix, nextCount);
    const token = `${prefix}_${String(nextCount).padStart(2, '0')}`;
    this.mappings.set(key, token);
    return token;
  }

  get size(): number {
    return this.mappings.size;
  }

  clear(): void {
    this.mappings.clear();
    this.counters.clear();
  }
}

function maskDigitsKeepingLast4(raw: string, groupLength?: number): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length <= 4) return 'X'.repeat(digits.length);
  const last4 = digits.slice(-4);
  const hasSeparators = /[\s-]/.test(raw);

  if (!hasSeparators && groupLength && digits.length >= 12) {
    const sep = groupLength === 4 && digits.length === 12 ? ' ' : '-';
    const maskedPrefixLen = digits.length - 4;
    const chunks: string[] = [];
    for (let i = 0; i < maskedPrefixLen; i += groupLength) {
      chunks.push('X'.repeat(Math.min(groupLength, maskedPrefixLen - i)));
    }
    chunks.push(last4);
    return chunks.join(sep);
  }

  if (!hasSeparators) {
    return `${'X'.repeat(digits.length - 4)}${last4}`;
  }

  let digitsSeen = 0;
  const totalDigits = digits.length;
  let out = '';
  for (const ch of raw) {
    if (/\d/.test(ch)) {
      out += digitsSeen < totalDigits - 4 ? 'X' : ch;
      digitsSeen++;
    } else if (ch === '+') {
      out += 'X';
    } else {
      out += ch;
    }
  }
  return out;
}

export function partialMaskValue(category: EntityCategory, raw: string): string {
  switch (category) {
    case 'EMAIL': {
      const atIdx = raw.indexOf('@');
      if (atIdx <= 0) return '[REDACTED]';
      const local = raw.slice(0, atIdx);
      const domain = raw.slice(atIdx + 1);
      const starCount = local.length <= 1 ? 3 : 5;
      return `${local[0]}${'*'.repeat(starCount)}@${domain}`;
    }
    case 'PHONE': {
      const digits = raw.replace(/\D/g, '');
      const last4 = digits.slice(-4);
      if (digits.length <= 4) return 'XXXX';
      return `${'X'.repeat(6)}${last4}`;
    }
    case 'CARD':
      return maskDigitsKeepingLast4(raw, 4);
    case 'AADHAAR':
      return maskDigitsKeepingLast4(raw, 4);
    case 'PAN': {
      const clean = raw.trim();
      if (clean.length !== 10) return 'XXXXX0000X';
      return `XXXXX${clean.slice(5, 9)}X`;
    }
    case 'IPV4': {
      const octets = raw.trim().split('.');
      if (octets.length !== 4) return 'X.X.X.X';
      return `${octets[0]}.${octets[1]}.X.X`;
    }
    case 'IPV6': {
      const expanded = expandIPv6(raw).split(':');
      return `${expanded[0]}:${expanded[1]}:XXXX:XXXX:XXXX:XXXX:XXXX:XXXX`;
    }
  }
}

export function formatReplacement(
  category: EntityCategory,
  raw: string,
  mode: RedactionMode,
  store?: PseudonymStore
): string {
  if (mode === 'FULL_MASK') {
    return '[REDACTED]';
  }
  if (mode === 'PARTIAL_MASK') {
    return partialMaskValue(category, raw);
  }
  const activeStore = store ?? new PseudonymStore();
  return activeStore.getOrCreate(category, raw);
}

export interface RedactOptions {
  excludedIds?: ReadonlySet<string>;
  pseudonymStore?: PseudonymStore;
}

export function redactText(
  text: string,
  findings: DetectionFinding[],
  mode: RedactionMode,
  options: RedactOptions = {}
): RedactionResult {
  if (!text || findings.length === 0) {
    return {
      sanitizedText: text,
      spans: [],
      replacementCount: 0,
    };
  }

  const store = options.pseudonymStore ?? new PseudonymStore();
  const excluded = options.excludedIds ?? new Set<string>();
  const sorted = [...findings].sort((a, b) => a.start - b.start);

  let cursor = 0;
  let output = '';
  let replacementCount = 0;
  const spans: RedactedSpan[] = [];

  for (const f of sorted) {
    if (f.start < cursor) continue;
    output += text.slice(cursor, f.start);
    const isIncluded = !excluded.has(f.id);
    const replacement = isIncluded
      ? formatReplacement(f.category, f.raw, mode, store)
      : f.raw;

    const sanStart = output.length;
    output += replacement;
    const sanEnd = output.length;

    if (isIncluded) replacementCount++;

    spans.push({
      findingId: f.id,
      category: f.category,
      origStart: f.start,
      origEnd: f.end,
      sanStart,
      sanEnd,
      replacement,
      included: isIncluded,
    });

    cursor = f.end;
  }

  output += text.slice(cursor);

  return {
    sanitizedText: output,
    spans,
    replacementCount,
  };
}
