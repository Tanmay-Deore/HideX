import type {
  FieldAnalysis,
  PurposeClassification,
  PurposeReport,
  PurposeRule,
} from '../types';

export const PURPOSE_DISCLAIMER =
  'Guidance based on configurable rules — not a legal or regulatory determination.';

export const DEFAULT_PURPOSE_RULES: PurposeRule[] = [
  {
    id: 'scholarship',
    label: 'Scholarship application',
    description: 'Academic merit & financial-aid eligibility verification.',
    essentialKeywords: [
      'name',
      'full name',
      'email',
      'gpa',
      'marks',
      'grade',
      'school',
      'college',
      'university',
      'course',
      'student id',
      'enrollment',
      'income',
    ],
    optionalKeywords: [
      'phone',
      'mobile',
      'address',
      'guardian',
      'city',
      'state',
      'pin',
      'extracurricular',
      'essay',
    ],
    sensitiveKeywords: [
      'aadhaar',
      'aadhar',
      'pan',
      'bank',
      'account',
      'ifsc',
      'passport',
      'card',
      'religion',
      'caste',
      'biometric',
      'health',
      'medical',
    ],
  },
  {
    id: 'hospital',
    label: 'Hospital registration',
    description: 'Patient intake, triage, and clinical contact coordination.',
    essentialKeywords: [
      'name',
      'full name',
      'age',
      'dob',
      'date of birth',
      'gender',
      'phone',
      'mobile',
      'emergency contact',
      'blood group',
      'allergies',
      'symptoms',
    ],
    optionalKeywords: [
      'email',
      'address',
      'occupation',
      'marital',
      'preferred language',
    ],
    sensitiveKeywords: [
      'aadhaar',
      'aadhar',
      'pan',
      'card',
      'bank',
      'salary',
      'income',
      'caste',
      'religion',
      'employer',
      'social',
    ],
  },
  {
    id: 'library',
    label: 'Library membership',
    description: 'Issuing borrowing credentials and overdue notifications.',
    essentialKeywords: ['name', 'full name', 'email', 'member id', 'student id'],
    optionalKeywords: ['phone', 'mobile', 'department', 'reading interests'],
    sensitiveKeywords: [
      'aadhaar',
      'aadhar',
      'pan',
      'bank',
      'card',
      'income',
      'salary',
      'medical',
      'health',
      'caste',
      'religion',
      'dob',
      'passport',
    ],
  },
  {
    id: 'event',
    label: 'Event signup',
    description: 'Managing attendee check-in and event schedule notices.',
    essentialKeywords: ['name', 'full name', 'email'],
    optionalKeywords: ['organization', 'company', 'role', 'dietary', 'city', 'phone'],
    sensitiveKeywords: [
      'aadhaar',
      'aadhar',
      'pan',
      'bank',
      'card',
      'address',
      'dob',
      'income',
      'medical',
      'passport',
      'caste',
      'religion',
    ],
  },
  {
    id: 'job',
    label: 'Job application',
    description: 'Evaluating candidate qualifications and scheduling interviews.',
    essentialKeywords: [
      'name',
      'full name',
      'email',
      'phone',
      'mobile',
      'resume',
      'cv',
      'experience',
      'skills',
      'portfolio',
      'education',
    ],
    optionalKeywords: ['linkedin', 'github', 'location', 'city', 'notice period', 'cover letter'],
    sensitiveKeywords: [
      'aadhaar',
      'aadhar',
      'pan',
      'bank',
      'account',
      'card',
      'religion',
      'caste',
      'marital',
      'health',
      'medical',
      'age',
      'dob',
      'passport',
    ],
  },
  {
    id: 'custom',
    label: 'Custom purpose',
    description: 'General data-minimization review using stated purpose context.',
    essentialKeywords: ['name', 'full name', 'email', 'id', 'reference'],
    optionalKeywords: ['phone', 'mobile', 'city', 'notes', 'organization'],
    sensitiveKeywords: [
      'aadhaar',
      'aadhar',
      'pan',
      'bank',
      'account',
      'card',
      'password',
      'passport',
      'religion',
      'caste',
      'health',
      'medical',
      'biometric',
    ],
  },
];

const GLOBAL_SENSITIVE_FIELDS = [
  'aadhaar',
  'aadhar',
  'pan',
  'bank',
  'ifsc',
  'card',
  'cvv',
  'biometric',
  'religion',
  'caste',
  'medical',
  'health',
  'password',
  'otp',
  'pin',
];

function matchKeyword(normalizedField: string, keywords: string[]): string | null {
  for (const kw of keywords) {
    const clean = kw.trim().toLowerCase();
    if (!clean) continue;
    if (normalizedField === clean || normalizedField.includes(clean)) {
      return kw;
    }
  }
  return null;
}

export function analyzeFieldsForPurpose(
  purposeId: string,
  customPurposeText: string,
  fieldNames: string[],
  rules: PurposeRule[] = DEFAULT_PURPOSE_RULES
): FieldAnalysis[] {
  const rule = rules.find((r) => r.id === purposeId) ?? rules[rules.length - 1];
  const purposeDisplay =
    purposeId === 'custom' && customPurposeText.trim()
      ? customPurposeText.trim()
      : rule.label;

  return fieldNames
    .map((f) => f.trim())
    .filter(Boolean)
    .map((fieldName, idx) => {
      const normalized = fieldName.toLowerCase();
      const sensitiveMatch =
        matchKeyword(normalized, rule.sensitiveKeywords) ??
        matchKeyword(normalized, GLOBAL_SENSITIVE_FIELDS);
      const essentialMatch = matchKeyword(normalized, rule.essentialKeywords);
      const optionalMatch = matchKeyword(normalized, rule.optionalKeywords);

      // Context-aware nuance: if custom purpose explicitly asks for tax/banking/KYC, note why review is still warranted
      const customLower = customPurposeText.toLowerCase();
      const explicitlyMentionedInPurpose =
        sensitiveMatch && customLower.includes(sensitiveMatch.toLowerCase());

      let classification: PurposeClassification;
      let explanation: string;
      let matchedRule: string;

      if (sensitiveMatch) {
        classification = 'NEEDS_REVIEW';
        matchedRule = `Sensitive indicator "${sensitiveMatch}"`;
        explanation = explicitlyMentionedInPurpose
          ? `"${fieldName}" is sensitive (${sensitiveMatch}); although referenced in your stated purpose ("${purposeDisplay}"), confirm whether masked or later-stage collection works instead.`
          : `"${fieldName}" captures sensitive data (${sensitiveMatch}) and is typically unnecessary upfront for "${purposeDisplay}" — confirm before collecting.`;
      } else if (essentialMatch) {
        classification = 'ESSENTIAL';
        matchedRule = `Essential keyword "${essentialMatch}"`;
        explanation = `"${fieldName}" directly supports core delivery of "${purposeDisplay}".`;
      } else if (optionalMatch) {
        classification = 'OPTIONAL';
        matchedRule = `Optional keyword "${optionalMatch}"`;
        explanation = `"${fieldName}" can assist "${purposeDisplay}" but should be marked optional unless strictly required.`;
      } else {
        classification = 'NEEDS_REVIEW';
        matchedRule = 'Unmapped field';
        explanation = `No automatic justification matched "${fieldName}" for "${purposeDisplay}" — verify why it is being collected.`;
      }

      return {
        id: `field-${idx + 1}-${normalized.replace(/[^a-z0-9]+/g, '-')}`,
        fieldName,
        autoClassification: classification,
        classification,
        explanation,
        matchedRule,
        isSensitive: Boolean(sensitiveMatch),
        userOverridden: false,
        userNote: '',
      };
    });
}

export function buildPurposeReport(
  purposeId: string,
  purposeTitle: string,
  fields: FieldAnalysis[]
): PurposeReport {
  let essential = 0;
  let optional = 0;
  let needsReview = 0;

  for (const f of fields) {
    if (f.classification === 'ESSENTIAL') essential++;
    else if (f.classification === 'OPTIONAL') optional++;
    else needsReview++;
  }

  const total = fields.length;
  // Transparent score: Essential = 1.0 weight, Optional = 0.75 weight, Needs Review = 0.0 weight
  const weightedSum = essential * 1.0 + optional * 0.75;
  const minimizationScore =
    total === 0 ? 100 : Math.round((weightedSum / total) * 100);

  return {
    purposeId,
    purposeTitle,
    generatedAt: new Date().toISOString(),
    fields,
    counts: { essential, optional, needsReview },
    minimizationScore,
    scoreExplanation:
      total === 0
        ? 'Add form fields to compute minimization alignment.'
        : `Calculated transparently: (${essential} Essential × 1.0 + ${optional} Optional × 0.75) / ${total} fields = ${minimizationScore}%. Unreviewed fields lower the score until justified or removed.`,
    disclaimer: PURPOSE_DISCLAIMER,
  };
}

export function formatPurposeReportTxt(report: PurposeReport): string {
  const lines = [
    '============================================================',
    'HIDEX — PURPOSE LENS DATA MINIMIZATION REPORT',
    '============================================================',
    `Purpose:            ${report.purposeTitle}`,
    `Generated At:       ${report.generatedAt}`,
    `Minimization Score: ${report.minimizationScore}%`,
    `Score Formula:      ${report.scoreExplanation}`,
    `Summary:            ${report.counts.essential} essential · ${report.counts.optional} optional · ${report.counts.needsReview} need review`,
    '',
    'FIELD ASSESSMENT (NO PERSONAL VALUES STORED):',
    '------------------------------------------------------------',
    ...report.fields.map((f, i) => {
      const overrideTag = f.userOverridden ? ' [MANUALLY OVERRIDDEN]' : '';
      const noteLine = f.userNote ? `\n    Note: ${f.userNote}` : '';
      return `${String(i + 1).padStart(2, '0')}. ${f.fieldName} -> ${f.classification}${overrideTag}\n    Rule: ${f.matchedRule}\n    Reason: ${f.explanation}${noteLine}`;
    }),
    '',
    '------------------------------------------------------------',
    `NOTICE: ${report.disclaimer}`,
    'HIDEX — Collect less. Protect more.',
    '============================================================',
  ];
  return lines.join('\n');
}

export function formatPurposeReportJson(report: PurposeReport): string {
  return JSON.stringify(report, null, 2);
}
