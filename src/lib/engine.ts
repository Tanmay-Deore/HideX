import { createAuditReceipt, createProcessingLog } from './audit';
import { sanitizeCsvDocument } from './csv';
import { detectSensitiveEntities } from './detection';
import { PseudonymStore, redactText } from './redaction';
import type { RedactionMode, SanitizeDocumentResult } from './types';

export function processDocumentSync(params: {
  text: string;
  documentName: string;
  documentType: 'TXT' | 'CSV';
  mode: RedactionMode;
  purposeLabel?: string;
  excludedIds?: ReadonlySet<string>;
  pseudonymStore?: PseudonymStore;
}): SanitizeDocumentResult {
  const store = params.pseudonymStore ?? new PseudonymStore();
  store.clear();
  const excluded = params.excludedIds ?? new Set<string>();

  if (params.documentType === 'CSV') {
    const csvRes = sanitizeCsvDocument(params.text, params.mode, {
      excludedIds: excluded,
      pseudonymStore: store,
    });
    const receipt = createAuditReceipt({
      documentName: params.documentName,
      documentType: 'CSV',
      redactionMode: params.mode,
      findings: csvRes.findings,
      excludedIds: excluded,
      replacementCount: csvRes.replacementCount,
    });
    const log = createProcessingLog({
      purposeLabel: params.purposeLabel || 'CSV table sanitization',
      documentName: params.documentName,
      documentType: 'CSV',
      redactionMode: params.mode,
      receipt,
      overlapResolvedCount: csvRes.overlapResolvedCount,
      rowCount: csvRes.sanitizedDoc.rows.length,
    });
    return {
      findings: csvRes.findings,
      sanitizedText: csvRes.sanitizedText,
      spans: csvRes.spans,
      replacementCount: csvRes.replacementCount,
      overlapResolvedCount: csvRes.overlapResolvedCount,
      csvSanitized: csvRes.sanitizedDoc,
      receipt,
      log,
    };
  }

  const det = detectSensitiveEntities(params.text);
  const red = redactText(params.text, det.findings, params.mode, {
    excludedIds: excluded,
    pseudonymStore: store,
  });

  const receipt = createAuditReceipt({
    documentName: params.documentName,
    documentType: 'TXT',
    redactionMode: params.mode,
    findings: det.findings,
    excludedIds: excluded,
    replacementCount: red.replacementCount,
  });

  const log = createProcessingLog({
    purposeLabel: params.purposeLabel || 'Document sanitization',
    documentName: params.documentName,
    documentType: 'TXT',
    redactionMode: params.mode,
    receipt,
    overlapResolvedCount: det.overlapResolvedCount,
  });

  return {
    findings: det.findings,
    sanitizedText: red.sanitizedText,
    spans: red.spans,
    replacementCount: red.replacementCount,
    overlapResolvedCount: det.overlapResolvedCount,
    receipt,
    log,
  };
}
