import { DETECTION_RULES_META } from '../detection';
import type {
  AuditReceipt,
  DetectionFinding,
  EntityCategory,
  ProcessingLog,
  RedactionMode,
} from '../types';

export const AUDIT_RETAIN_KEY = 'hidex_audit_retain';
export const AUDIT_HISTORY_KEY = 'hidex_audit_history';

export function emptyCategoryCounts(): Record<EntityCategory, number> {
  return {
    EMAIL: 0,
    PHONE: 0,
    IPV4: 0,
    IPV6: 0,
    PAN: 0,
    AADHAAR: 0,
    CARD: 0,
  };
}

export function createReceiptId(): string {
  const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
  const timePart = Date.now().toString(36).slice(-4).toUpperCase();
  return `HDX-${timePart}-${randomPart}`;
}

export function createAuditReceipt(params: {
  documentName: string;
  documentType: 'TXT' | 'CSV';
  redactionMode: RedactionMode;
  findings: DetectionFinding[];
  excludedIds: ReadonlySet<string>;
  replacementCount: number;
  timestamp?: string;
}): AuditReceipt {
  const categoryCounts = emptyCategoryCounts();
  let includedCount = 0;
  let excludedCount = 0;
  let lowConfidenceCount = 0;

  for (const f of params.findings) {
    categoryCounts[f.category]++;
    if (params.excludedIds.has(f.id)) {
      excludedCount++;
    } else {
      includedCount++;
    }
    if (f.confidence !== 'high') {
      lowConfidenceCount++;
    }
  }

  let status: AuditReceipt['status'] = 'SANITIZED';
  if (params.findings.length === 0) {
    status = 'NO_FINDINGS';
  } else if (excludedCount > 0 || lowConfidenceCount > 0) {
    status = 'PARTIAL_REVIEW';
  }

  return {
    receiptId: createReceiptId(),
    timestamp: params.timestamp ?? new Date().toISOString(),
    documentName: params.documentName || 'untitled-document.txt',
    documentType: params.documentType,
    redactionMode: params.redactionMode,
    totalDetected: params.findings.length,
    includedCount,
    excludedCount,
    lowConfidenceCount,
    replacementCount: params.replacementCount,
    categoryCounts,
    status,
  };
}

export function createProcessingLog(params: {
  purposeLabel: string;
  documentName: string;
  documentType: 'TXT' | 'CSV';
  redactionMode: RedactionMode;
  receipt: AuditReceipt;
  overlapResolvedCount: number;
  rowCount?: number;
}): ProcessingLog {
  const timestamp = params.receipt.timestamp;
  const docSummary =
    params.documentType === 'CSV' && params.rowCount !== undefined
      ? `Parsed 1 CSV document (${params.rowCount} data rows)`
      : 'Parsed 1 text document';

  const steps = [
    `[${timestamp}] ${docSummary} locally in browser memory`,
    `Applied ${DETECTION_RULES_META.length} deterministic detection rules`,
    `Detected ${params.receipt.totalDetected} candidate entities (${params.overlapResolvedCount} overlaps resolved)`,
    `Manual review exclusions active: ${params.receipt.excludedCount}`,
    `Applied ${params.redactionMode} across ${params.receipt.replacementCount} replacements`,
    `Generated zero-PII audit receipt ${params.receipt.receiptId}`,
  ];

  const summary =
    params.receipt.totalDetected === 0
      ? 'No supported sensitive patterns detected in the current document.'
      : `Protected ${params.receipt.replacementCount} of ${params.receipt.totalDetected} detected items using ${params.redactionMode}. Zero raw values logged.`;

  return {
    generatedAt: timestamp,
    purposeLabel: params.purposeLabel || 'General document sanitization',
    rulesApplied: DETECTION_RULES_META,
    redactionMode: params.redactionMode,
    steps,
    summary,
  };
}

export function formatAuditReportTxt(receipt: AuditReceipt, log: ProcessingLog): string {
  const catLines = Object.entries(receipt.categoryCounts)
    .map(([k, v]) => `  - ${k.padEnd(10, ' ')} : ${v}`)
    .join('\n');

  return [
    '============================================================',
    'HIDEX — LOCAL PRIVACY AUDIT RECEIPT',
    '============================================================',
    `Receipt ID:         ${receipt.receiptId}`,
    `Timestamp:          ${receipt.timestamp}`,
    `Document:           ${receipt.documentName} (${receipt.documentType})`,
    `Stated Purpose:     ${log.purposeLabel}`,
    `Redaction Mode:     ${receipt.redactionMode}`,
    `Status:             ${receipt.status}`,
    '',
    'ENTITY COUNTS (ZERO ORIGINAL PII RECORDED):',
    catLines,
    '',
    `Total Detected:     ${receipt.totalDetected}`,
    `Included/Redacted:  ${receipt.includedCount}`,
    `Excluded by User:   ${receipt.excludedCount}`,
    `Medium Confidence:  ${receipt.lowConfidenceCount}`,
    `Replacements Made:  ${receipt.replacementCount}`,
    '',
    'PROCESSING LOG:',
    ...log.steps.map((s) => `  * ${s}`),
    '',
    'RULES APPLIED:',
    ...log.rulesApplied.map((r) => `  * ${r.category} v${r.version} — ${r.ruleName}`),
    '',
    `SUMMARY: ${log.summary}`,
    'HIDEX — Collect less. Protect more.',
    '============================================================',
  ].join('\n');
}

export function formatAuditReportJson(receipt: AuditReceipt, log: ProcessingLog): string {
  return JSON.stringify(
    {
      platform: 'HIDEX',
      tagline: 'Privacy, without the complexity.',
      zeroPiiGuarantee: true,
      receipt,
      log,
    },
    null,
    2
  );
}

// Strict metadata-only storage helpers (OFF by default)
export function isAuditRetentionEnabled(): boolean {
  try {
    return window.localStorage.getItem(AUDIT_RETAIN_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAuditRetentionEnabled(enabled: boolean): void {
  try {
    if (enabled) {
      window.localStorage.setItem(AUDIT_RETAIN_KEY, '1');
    } else {
      window.localStorage.removeItem(AUDIT_RETAIN_KEY);
      window.localStorage.removeItem(AUDIT_HISTORY_KEY);
    }
  } catch {
    // Ignore storage restriction errors
  }
}

export function loadAuditHistory(): AuditReceipt[] {
  if (!isAuditRetentionEnabled()) return [];
  try {
    const raw = window.localStorage.getItem(AUDIT_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as AuditReceipt[];
  } catch {
    return [];
  }
}

export function saveAuditReceiptIfOptedIn(receipt: AuditReceipt): AuditReceipt[] {
  if (!isAuditRetentionEnabled()) return [];
  const cleanReceipt: AuditReceipt = {
    receiptId: receipt.receiptId,
    timestamp: receipt.timestamp,
    documentName: receipt.documentName,
    documentType: receipt.documentType,
    redactionMode: receipt.redactionMode,
    totalDetected: receipt.totalDetected,
    includedCount: receipt.includedCount,
    excludedCount: receipt.excludedCount,
    lowConfidenceCount: receipt.lowConfidenceCount,
    replacementCount: receipt.replacementCount,
    categoryCounts: { ...receipt.categoryCounts },
    status: receipt.status,
  };
  const existing = loadAuditHistory();
  const next = [cleanReceipt, ...existing].slice(0, 25);
  try {
    window.localStorage.setItem(AUDIT_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  return next;
}

export function clearAuditHistoryStorage(): void {
  try {
    window.localStorage.removeItem(AUDIT_HISTORY_KEY);
  } catch {
    // Ignore
  }
}
