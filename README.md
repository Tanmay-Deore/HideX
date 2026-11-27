<p align="center">
  <img src="assets/hidex-banner.svg" alt="HIDEX — Collect less. Protect more." width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Processing-100%25_In--Browser-89917B?style=flat-square&labelColor=30352B" alt="100% In-Browser" />
  <img src="https://img.shields.io/badge/Server_Uploads-0_Bytes-F33B91?style=flat-square&labelColor=30352B" alt="0 Bytes Sent" />
  <img src="https://img.shields.io/badge/Engine-Web_Worker_%2B_TypeScript-242720?style=flat-square&labelColor=30352B" alt="Web Worker and TypeScript" />
  <img src="https://img.shields.io/badge/CSP-connect--src_%27self%27-89917B?style=flat-square&labelColor=30352B" alt="Strict CSP" />
</p>

<p align="center">
  <strong>Browser-first data sanitization and minimization platform.</strong><br />
  Detect sensitive fields, question unnecessary collection, and export clean TXT/CSV documents — without sending a single byte to a server.
</p>

---

## Redaction Modes

<p align="center">
  <img src="assets/redaction-modes.svg" alt="HIDEX Redaction Modes: Full Mask, Partial Mask, Consistent Pseudonyms" width="100%" />
</p>

## What HIDEX Does

| Capability | Implementation |
|---|---|
| **7 Deterministic Detectors** | Email, Indian Mobile (`+91`/`91`/`0`), IPv4 (semver-guarded), IPv6 (full/compressed/mapped), Indian PAN (holder-code validated), Aadhaar-format (Verhoeff status), and Luhn-validated Cards |
| **Manual Review & Live Diff** | Synchronized `ORIGINAL \| SANITIZED` panes, per-finding include/exclude toggles, and click-to-scroll alignment |
| **RFC-4180 CSV Preservation** | Preserves BOM, CRLF/LF, headers, column order, quoted fields, embedded commas, and line breaks while maintaining cross-row pseudonym consistency |
| **Purpose Lens** | Evaluates form fields or CSV headers against a stated purpose (`ESSENTIAL`, `OPTIONAL`, `NEEDS REVIEW`) using transparent, editable rules |
| **Zero-PII Audit Receipt** | Generates printable receipts and processing logs containing counts and rule versions only — never raw values |

## Local-Only Architecture

- **Off-Thread Processing:** Chunked Web Worker (`src/workers/sanitizer.worker.ts`) keeps multi-megabyte CSV/TXT sanitization responsive.
- **Volatile Memory Only:** `PseudonymStore` holds active mappings strictly in an in-memory `Map`; `Clear Session` wipes document state, findings, maps, logs, and object URLs.
- **Self-Hosted Assets:** Fonts (`@fontsource/inter-tight`, `@fontsource/jetbrains-mono`) and visuals bundle locally — zero external font or API requests.
- **Technical Enforcement:** Strict `Content-Security-Policy` (`connect-src 'self'`) paired with runtime `fetch`/`XHR`/`sendBeacon` request monitoring.

## Run Locally

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm run test:run
npm run build
```

---

<p align="center">
  <sub><strong>HIDEX</strong> · COLLECT LESS. PROTECT MORE.</sub>
</p>
