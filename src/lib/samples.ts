export interface SampleDataset {
  id: string;
  label: string;
  type: 'TXT' | 'CSV';
  filename: string;
  purposeId: string;
  content: string;
}

export const HERO_TRY_PLACEHOLDER = 'Try: type your email → aarav@example.com';

// All sample values below are strictly fictional documentation/test values.
// Note: 2345 6789 0123 is intentionally fictional; 4111-1111-1111-1111 is a standard Luhn test card number;
// 192.0.2.x / 198.51.100.x / 2001:db8::/32 are RFC 5737 & RFC 3849 documentation-only IP ranges.
export const SAMPLE_DATASETS: SampleDataset[] = [
  {
    id: 'student',
    label: 'Load student sample',
    type: 'TXT',
    filename: 'scholarship-intake-sample.txt',
    purposeId: 'scholarship',
    content: [
      'SCHOLARSHIP APPLICATION EXPORT (FICTIONAL SAMPLE)',
      'Applicant: Aarav Mehta',
      'Email: aarav.mehta@campus.example.edu',
      'Mobile: +91 98765 43210',
      'Alt Contact: aarav.mehta@campus.example.edu',
      'PAN Number: ABCDE1234F',
      'Aadhaar Reference: 2345 6789 0123',
      'Fee Refund Card: 4111-1111-1111-1111',
      'Submission IP: 192.0.2.44 (Order Ref: ORD-2026112701)',
    ].join('\n'),
  },
  {
    id: 'hospital',
    label: 'Load hospital sample',
    type: 'TXT',
    filename: 'clinic-triage-sample.txt',
    purposeId: 'hospital',
    content: [
      'CLINIC REGISTRATION NOTE (FICTIONAL SAMPLE)',
      'Patient Name: Kavya Nair',
      'Primary Contact: 91234 56789',
      'Email: kavya.nair@clinic.example.org',
      'ID Reference (Aadhaar): 4567 8912 3456',
      'Insurance Card: 5500-0000-0000-0004',
      'Portal IPv6: 2001:db8:85a3::8a2e:370:7334',
      'App Build: v2.4.1.8 · Ticket: INV-9876543210',
    ].join('\n'),
  },
  {
    id: 'server-log',
    label: 'Load server-log sample',
    type: 'TXT',
    filename: 'gateway-audit-sample.log.txt',
    purposeId: 'custom',
    content: [
      '2026-11-27T08:14:22Z AUTH_POST src=198.51.100.12 user=ops.lead@dept.example.gov status=200',
      '2026-11-27T08:14:49Z PROFILE_SYNC phone=9811122233 pan=ABCPD4321K',
      '2026-11-27T08:15:02Z EDGE_PROXY ipv6=2001:db8::19 client_mail=ops.lead@dept.example.gov',
      '2026-11-27T08:15:18Z VERSION_CHECK runtime=v1.2.3.4 non_luhn_ref=4111111111111112',
    ].join('\n'),
  },
  {
    id: 'csv-sample',
    label: 'Load municipal CSV sample',
    type: 'CSV',
    filename: 'grant-applicants-sample.csv',
    purposeId: 'scholarship',
    content: [
      'Applicant Name,Email,Mobile Number,Aadhaar Number,PAN,Notes',
      '"Mehta, Aarav",aarav@example.com,+91 98765 43210,2345 6789 0123,ABCDE1234F,"Verified portal IP 192.0.2.15"',
      '"Nair, Kavya",kavya@example.org,9123456789,4567 8912 3456,BCDEA5678G,"Secondary contact kavya@example.org"',
      '"Rao, Rohan",rohan.rao@example.net,98111-22233,7890 1234 5678,CDEFA9012H,"Card 4111 1111 1111 1111, waived"',
    ].join('\n'),
  },
];
