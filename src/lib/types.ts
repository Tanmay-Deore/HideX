export type EntityCategory =
  | 'EMAIL'
  | 'PHONE'
  | 'IPV4'
  | 'IPV6'
  | 'PAN'
  | 'AADHAAR'
  | 'CARD';

export type RedactionMode = 'FULL_MASK' | 'PARTIAL_MASK' | 'PSEUDONYMIZE';

export type ConfidenceLevel = 'high' | 'medium';

export interface DetectionFinding {
  id: string;
  category: EntityCategory;
  raw: string;
  start: number;
  end: number;
  confidence: ConfidenceLevel;
  validation: string;
  contextHint?: string;
  line: number;
  column: number;
}

export interface RedactedSpan {
  findingId: string;
  category: EntityCategory;
  origStart: number;
  origEnd: number;
  sanStart: number;
  sanEnd: number;
  replacement: string;
  included: boolean;
}

export interface RedactionResult {
  sanitizedText: string;
  spans: RedactedSpan[];
  replacementCount: number;
}

export interface CsvDocument {
  headers: string[];
  rows: string[][];
  hasBom: boolean;
  delimiter: ',' | ';' | '\t';
  lineEnding: '\r\n' | '\n';
}

export type PurposeClassification = 'ESSENTIAL' | 'OPTIONAL' | 'NEEDS_REVIEW';

export interface PurposeRule {
  id: string;
  label: string;
  description: string;
  essentialKeywords: string[];
  optionalKeywords: string[];
  sensitiveKeywords: string[];
}

export interface FieldAnalysis {
  id: string;
  fieldName: string;
  autoClassification: PurposeClassification;
  classification: PurposeClassification;
  explanation: string;
  matchedRule: string;
  isSensitive: boolean;
  userOverridden: boolean;
  userNote: string;
}

export interface PurposeReport {
  purposeId: string;
  purposeTitle: string;
  generatedAt: string;
  fields: FieldAnalysis[];
  counts: {
    essential: number;
    optional: number;
    needsReview: number;
  };
  minimizationScore: number;
  scoreExplanation: string;
  disclaimer: string;
}

export interface AuditReceipt {
  receiptId: string;
  timestamp: string;
  documentName: string;
  documentType: 'TXT' | 'CSV';
  redactionMode: RedactionMode;
  totalDetected: number;
  includedCount: number;
  excludedCount: number;
  lowConfidenceCount: number;
  replacementCount: number;
  categoryCounts: Record<EntityCategory, number>;
  status: 'SANITIZED' | 'NO_FINDINGS' | 'PARTIAL_REVIEW';
}

export interface ProcessingLog {
  generatedAt: string;
  purposeLabel: string;
  rulesApplied: Array<{ category: EntityCategory; version: string; ruleName: string }>;
  redactionMode: RedactionMode;
  steps: string[];
  summary: string;
}

export interface SanitizeDocumentResult {
  findings: DetectionFinding[];
  sanitizedText: string;
  spans: RedactedSpan[];
  replacementCount: number;
  overlapResolvedCount: number;
  csvSanitized?: CsvDocument;
  receipt: AuditReceipt;
  log: ProcessingLog;
}
