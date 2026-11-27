import { createAuditReceipt, createProcessingLog } from '../lib/audit';
import { sanitizeCsvDocument } from '../lib/csv';
import { detectSensitiveEntities } from '../lib/detection';
import { PseudonymStore, redactText } from '../lib/redaction';
import type {
  DetectionFinding,
  RedactedSpan,
  RedactionMode,
  SanitizeDocumentResult,
} from '../lib/types';

export interface WorkerRequest {
  requestId: number;
  text: string;
  documentName: string;
  documentType: 'TXT' | 'CSV';
  mode: RedactionMode;
  purposeLabel: string;
  excludedIds: string[];
}

export type WorkerMessage =
  | { type: 'progress'; requestId: number; percent: number; phase: string }
  | { type: 'result'; requestId: number; result: SanitizeDocumentResult }
  | { type: 'error'; requestId: number; error: string };

function processTxtChunked(
  requestId: number,
  text: string,
  documentName: string,
  mode: RedactionMode,
  purposeLabel: string,
  excludedSet: Set<string>
): SanitizeDocumentResult {
  const CHUNK_THRESHOLD = 120_000;
  const store = new PseudonymStore();

  if (text.length <= CHUNK_THRESHOLD) {
    self.postMessage({
      type: 'progress',
      requestId,
      percent: 45,
      phase: 'Scanning sensitive patterns',
    } satisfies WorkerMessage);
    const det = detectSensitiveEntities(text);
    self.postMessage({
      type: 'progress',
      requestId,
      percent: 82,
      phase: 'Applying redaction mode',
    } satisfies WorkerMessage);
    const red = redactText(text, det.findings, mode, {
      excludedIds: excludedSet,
      pseudonymStore: store,
    });
    const receipt = createAuditReceipt({
      documentName,
      documentType: 'TXT',
      redactionMode: mode,
      findings: det.findings,
      excludedIds: excludedSet,
      replacementCount: red.replacementCount,
    });
    const log = createProcessingLog({
      purposeLabel,
      documentName,
      documentType: 'TXT',
      redactionMode: mode,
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

  // Split safely on newline boundaries so entities spanning normal lines aren't torn mid-token
  const lines = text.split('\n');
  const TARGET_CHUNK_CHARS = 80_000;
  const chunks: Array<{ text: string; startOffset: number; startLine: number }> = [];
  let buf: string[] = [];
  let bufChars = 0;
  let startOffset = 0;
  let startLine = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    buf.push(line);
    bufChars += line.length + 1;
    if (bufChars >= TARGET_CHUNK_CHARS || i === lines.length - 1) {
      const joined = buf.join('\n');
      chunks.push({ text: joined, startOffset, startLine });
      startOffset += joined.length + 1;
      startLine = i + 1;
      buf = [];
      bufChars = 0;
    }
  }

  const allFindings: DetectionFinding[] = [];
  let overlapResolvedCount = 0;

  for (let c = 0; c < chunks.length; c++) {
    const chunk = chunks[c];
    const det = detectSensitiveEntities(chunk.text);
    overlapResolvedCount += det.overlapResolvedCount;
    for (const f of det.findings) {
      allFindings.push({
        ...f,
        id: `f-${allFindings.length + 1}-${f.category}-${chunk.startOffset + f.start}`,
        start: chunk.startOffset + f.start,
        end: chunk.startOffset + f.end,
        line: chunk.startLine + f.line,
      });
    }
    const pct = Math.min(80, Math.round(((c + 1) / chunks.length) * 75) + 5);
    self.postMessage({
      type: 'progress',
      requestId,
      percent: pct,
      phase: `Scanning chunk ${c + 1} of ${chunks.length}`,
    } satisfies WorkerMessage);
  }

  const red = redactText(text, allFindings, mode, {
    excludedIds: excludedSet,
    pseudonymStore: store,
  });

  const receipt = createAuditReceipt({
    documentName,
    documentType: 'TXT',
    redactionMode: mode,
    findings: allFindings,
    excludedIds: excludedSet,
    replacementCount: red.replacementCount,
  });

  const log = createProcessingLog({
    purposeLabel,
    documentName,
    documentType: 'TXT',
    redactionMode: mode,
    receipt,
    overlapResolvedCount,
  });

  return {
    findings: allFindings,
    sanitizedText: red.sanitizedText,
    spans: red.spans as RedactedSpan[],
    replacementCount: red.replacementCount,
    overlapResolvedCount,
    receipt,
    log,
  };
}

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { requestId, text, documentName, documentType, mode, purposeLabel, excludedIds } =
    event.data;

  try {
    self.postMessage({
      type: 'progress',
      requestId,
      percent: 10,
      phase: 'Parsing local document',
    } satisfies WorkerMessage);

    const excludedSet = new Set(excludedIds);
    let result: SanitizeDocumentResult;

    if (documentType === 'CSV') {
      self.postMessage({
        type: 'progress',
        requestId,
        percent: 45,
        phase: 'Scanning CSV cells & preserving structure',
      } satisfies WorkerMessage);
      const store = new PseudonymStore();
      const csvRes = sanitizeCsvDocument(text, mode, {
        excludedIds: excludedSet,
        pseudonymStore: store,
      });
      self.postMessage({
        type: 'progress',
        requestId,
        percent: 85,
        phase: 'Generating zero-PII audit receipt',
      } satisfies WorkerMessage);

      const receipt = createAuditReceipt({
        documentName,
        documentType: 'CSV',
        redactionMode: mode,
        findings: csvRes.findings,
        excludedIds: excludedSet,
        replacementCount: csvRes.replacementCount,
      });
      const log = createProcessingLog({
        purposeLabel,
        documentName,
        documentType: 'CSV',
        redactionMode: mode,
        receipt,
        overlapResolvedCount: csvRes.overlapResolvedCount,
        rowCount: csvRes.sanitizedDoc.rows.length,
      });

      result = {
        findings: csvRes.findings,
        sanitizedText: csvRes.sanitizedText,
        spans: csvRes.spans,
        replacementCount: csvRes.replacementCount,
        overlapResolvedCount: csvRes.overlapResolvedCount,
        csvSanitized: csvRes.sanitizedDoc,
        receipt,
        log,
      };
    } else {
      result = processTxtChunked(
        requestId,
        text,
        documentName,
        mode,
        purposeLabel,
        excludedSet
      );
    }

    self.postMessage({
      type: 'progress',
      requestId,
      percent: 100,
      phase: 'Complete',
    } satisfies WorkerMessage);

    self.postMessage({
      type: 'result',
      requestId,
      result,
    } satisfies WorkerMessage);
  } catch (err) {
    self.postMessage({
      type: 'error',
      requestId,
      error: err instanceof Error ? err.message : 'Sanitization worker failed',
    } satisfies WorkerMessage);
  }
};
