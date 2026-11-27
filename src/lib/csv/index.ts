import { detectSensitiveEntities } from '../detection';
import { PseudonymStore, redactText } from '../redaction';
import type { CsvDocument, DetectionFinding, RedactedSpan, RedactionMode } from '../types';

function detectLineEnding(input: string): '\r\n' | '\n' {
  const crlfIdx = input.indexOf('\r\n');
  if (crlfIdx !== -1) return '\r\n';
  return '\n';
}

function detectDelimiter(sampleLine: string): ',' | ';' | '\t' {
  let commas = 0;
  let semis = 0;
  let tabs = 0;
  let inQuotes = false;
  for (let i = 0; i < sampleLine.length; i++) {
    const ch = sampleLine[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes) {
      if (ch === ',') commas++;
      else if (ch === ';') semis++;
      else if (ch === '\t') tabs++;
    }
  }
  if (tabs > commas && tabs >= semis) return '\t';
  if (semis > commas && semis > tabs) return ';';
  return ',';
}

export function parseCsv(rawInput: string): CsvDocument {
  const hasBom = rawInput.startsWith('\uFEFF');
  const input = hasBom ? rawInput.slice(1) : rawInput;
  const lineEnding = detectLineEnding(input);
  const firstNewline = input.indexOf('\n');
  const firstLine = firstNewline === -1 ? input : input.slice(0, firstNewline);
  const delimiter = detectDelimiter(firstLine);

  const records: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          currentField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      if (currentField.length === 0) {
        inQuotes = true;
      } else {
        currentField += ch;
      }
    } else if (ch === delimiter) {
      currentRow.push(currentField);
      currentField = '';
    } else if (ch === '\r') {
      if (input[i + 1] === '\n') i++;
      currentRow.push(currentField);
      records.push(currentRow);
      currentRow = [];
      currentField = '';
    } else if (ch === '\n') {
      currentRow.push(currentField);
      records.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    records.push(currentRow);
  }

  // Drop trailing single empty row caused by final trailing newline if rows exist
  if (
    records.length > 1 &&
    records[records.length - 1].length === 1 &&
    records[records.length - 1][0] === ''
  ) {
    records.pop();
  }

  const headers = records[0] ?? [];
  const rows = records.slice(1);

  return {
    headers,
    rows,
    hasBom,
    delimiter,
    lineEnding,
  };
}

function escapeCsvCell(value: string, delimiter: ',' | ';' | '\t'): string {
  const mustQuote =
    value.includes(delimiter) ||
    value.includes('"') ||
    value.includes('\n') ||
    value.includes('\r');
  if (!mustQuote) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

export function serializeCsv(doc: CsvDocument): string {
  const allRows = doc.headers.length > 0 ? [doc.headers, ...doc.rows] : doc.rows;
  const serializedLines = allRows.map((row) =>
    row.map((cell) => escapeCsvCell(cell, doc.delimiter)).join(doc.delimiter)
  );
  const body = serializedLines.join(doc.lineEnding);
  return doc.hasBom ? `\uFEFF${body}` : body;
}

export interface CsvCellFinding {
  rowIndex: number;
  colIndex: number;
  headerName: string;
  finding: DetectionFinding;
}

export interface CsvSanitizeResult {
  sanitizedDoc: CsvDocument;
  sanitizedText: string;
  normalizedOriginalText: string;
  findings: DetectionFinding[];
  cellFindings: CsvCellFinding[];
  spans: RedactedSpan[];
  replacementCount: number;
  overlapResolvedCount: number;
}

export function sanitizeCsvDocument(
  rawInput: string,
  mode: RedactionMode,
  options: {
    excludedIds?: ReadonlySet<string>;
    pseudonymStore?: PseudonymStore;
  } = {}
): CsvSanitizeResult {
  const parsed = parseCsv(rawInput);
  const store = options.pseudonymStore ?? new PseudonymStore();
  const excluded = options.excludedIds ?? new Set<string>();

  const sanitizedRows: string[][] = [];
  const findings: DetectionFinding[] = [];
  const cellFindings: CsvCellFinding[] = [];
  let overlapResolvedCount = 0;
  let replacementCount = 0;

  // Build canonical serialized original alongside serialized sanitized so diffs align cleanly
  const normalizedOriginalText = serializeCsv(parsed);

  // Track cumulative line/offset inside normalized CSV cell outputs
  let origHeaderSerialized = parsed.headers
    .map((h) => escapeCsvCell(h, parsed.delimiter))
    .join(parsed.delimiter);
  if (parsed.hasBom) {
    origHeaderSerialized = `\uFEFF${origHeaderSerialized}`;
  }

  let origOffsetCursor = origHeaderSerialized.length + (parsed.rows.length > 0 ? parsed.lineEnding.length : 0);
  let sanOffsetCursor = origOffsetCursor;
  const spans: RedactedSpan[] = [];

  for (let rIdx = 0; rIdx < parsed.rows.length; rIdx++) {
    const row = parsed.rows[rIdx];
    const sanRow: string[] = [];

    for (let cIdx = 0; cIdx < row.length; cIdx++) {
      const cell = row[cIdx];
      const headerName = parsed.headers[cIdx] ?? `column_${cIdx + 1}`;
      const det = detectSensitiveEntities(cell, { extraContext: headerName });
      overlapResolvedCount += det.overlapResolvedCount;

      const cellScopedFindings: DetectionFinding[] = det.findings.map((f) => ({
        ...f,
        id: `csv-r${rIdx}-c${cIdx}-${f.category}-${f.start}`,
        line: rIdx + 2,
        column: cIdx + 1,
      }));

      const red = redactText(cell, cellScopedFindings, mode, {
        excludedIds: excluded,
        pseudonymStore: store,
      });

      replacementCount += red.replacementCount;
      sanRow.push(red.sanitizedText);

      const escapedOrig = escapeCsvCell(cell, parsed.delimiter);
      const escapedSan = escapeCsvCell(red.sanitizedText, parsed.delimiter);
      const origQuotePad = escapedOrig.startsWith('"') ? 1 : 0;
      const sanQuotePad = escapedSan.startsWith('"') ? 1 : 0;

      for (let k = 0; k < cellScopedFindings.length; k++) {
        const cf = cellScopedFindings[k];
        const span = red.spans[k];
        // Map raw cell offset inside escaped cell for accurate normalized text diff highlighting
        const adjustedOrigStart = origOffsetCursor + origQuotePad + cf.start;
        const adjustedOrigEnd = origOffsetCursor + origQuotePad + cf.end;
        const globalFinding: DetectionFinding = {
          ...cf,
          start: adjustedOrigStart,
          end: adjustedOrigEnd,
        };
        findings.push(globalFinding);
        cellFindings.push({
          rowIndex: rIdx,
          colIndex: cIdx,
          headerName,
          finding: globalFinding,
        });

        if (span) {
          spans.push({
            ...span,
            origStart: adjustedOrigStart,
            origEnd: adjustedOrigEnd,
            sanStart: sanOffsetCursor + sanQuotePad + span.sanStart,
            sanEnd: sanOffsetCursor + sanQuotePad + span.sanEnd,
          });
        }
      }

      origOffsetCursor += escapedOrig.length + (cIdx < row.length - 1 ? 1 : 0);
      sanOffsetCursor += escapedSan.length + (cIdx < row.length - 1 ? 1 : 0);
    }

    sanitizedRows.push(sanRow);
    if (rIdx < parsed.rows.length - 1) {
      origOffsetCursor += parsed.lineEnding.length;
      sanOffsetCursor += parsed.lineEnding.length;
    }
  }

  const sanitizedDoc: CsvDocument = {
    ...parsed,
    rows: sanitizedRows,
  };
  const sanitizedText = serializeCsv(sanitizedDoc);

  return {
    sanitizedDoc,
    sanitizedText,
    normalizedOriginalText,
    findings,
    cellFindings,
    spans,
    replacementCount,
    overlapResolvedCount,
  };
}
