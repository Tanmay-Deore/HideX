import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  clearAuditHistoryStorage,
  isAuditRetentionEnabled,
  loadAuditHistory,
  saveAuditReceiptIfOptedIn,
  setAuditRetentionEnabled,
} from '../lib/audit';
import { parseCsv } from '../lib/csv';
import { processDocumentSync } from '../lib/engine';
import { installNetworkMonitor } from '../lib/networkMonitor';
import {
  analyzeFieldsForPurpose,
  buildPurposeReport,
  DEFAULT_PURPOSE_RULES,
} from '../lib/purpose';
import { SAMPLE_DATASETS } from '../lib/samples';
import type {
  AuditReceipt,
  CsvDocument,
  FieldAnalysis,
  PurposeClassification,
  PurposeReport,
  PurposeRule,
  RedactionMode,
  SanitizeDocumentResult,
} from '../lib/types';
import type { WorkerMessage, WorkerRequest } from '../workers/sanitizer.worker';
import type { ToastMessage } from '../components/ui/Toast';

export type AppView = 'landing' | 'workspace';
export type WorkspaceTab = 'sanitizer' | 'purpose' | 'history' | 'settings';

interface HidexSessionContextValue {
  view: AppView;
  workspaceTab: WorkspaceTab;
  navigate: (view: AppView, tab?: WorkspaceTab, anchorId?: string) => void;
  setWorkspaceTab: (tab: WorkspaceTab) => void;

  // Document & Sanitizer state (strictly in-memory)
  documentName: string;
  documentType: 'TXT' | 'CSV';
  rawText: string;
  redactionMode: RedactionMode;
  excludedIds: Set<string>;
  sanitizeResult: SanitizeDocumentResult | null;
  parsedOriginalCsv: CsvDocument | null;
  isProcessing: boolean;
  progressPercent: number;
  progressPhase: string;

  setRawTextAndProcess: (
    text: string,
    opts?: { name?: string; type?: 'TXT' | 'CSV'; resetExcluded?: boolean }
  ) => void;
  setRedactionMode: (mode: RedactionMode) => void;
  toggleFindingIncluded: (findingId: string) => void;
  loadSampleById: (sampleId: string) => void;
  clearDocumentOnly: () => void;
  clearSession: () => void;
  openWorkspaceWithText: (text: string, label?: string) => void;

  // Purpose Lens state
  purposeRules: PurposeRule[];
  setPurposeRules: React.Dispatch<React.SetStateAction<PurposeRule[]>>;
  purposeId: string;
  setPurposeId: (id: string) => void;
  customPurposeText: string;
  setCustomPurposeText: (txt: string) => void;
  fieldInputText: string;
  setFieldInputText: (txt: string) => void;
  fieldOverrides: Record<string, { classification?: PurposeClassification; note?: string }>;
  overrideField: (
    fieldId: string,
    patch: { classification?: PurposeClassification; note?: string }
  ) => void;
  purposeAnalysis: FieldAnalysis[];
  purposeReport: PurposeReport;
  importCsvHeadersToPurpose: () => boolean;

  // Audit history (opt-in only, metadata only)
  retainAuditMetadata: boolean;
  setRetainAuditMetadata: (enabled: boolean) => void;
  auditHistory: AuditReceipt[];
  deleteAuditHistory: () => void;

  // Settings & UI helpers
  reduceMotionOverride: boolean;
  setReduceMotionOverride: (v: boolean) => void;
  compactDensity: boolean;
  setCompactDensity: (v: boolean) => void;
  toast: ToastMessage | null;
  showToast: (message: string, tone?: 'sage' | 'rose') => void;
  dismissToast: () => void;
  registerObjectUrl: (url: string) => void;
}

const HidexSessionContext = createContext<HidexSessionContextValue | null>(null);

const DEFAULT_PURPOSE_FIELDS =
  'Full Name\nEmail\nMobile Number\nAadhaar Number\nBank Information';

export const HidexSessionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  // Initial view detection from URL path/hash cleanly without mutating history unnecessarily
  const [view, setView] = useState<AppView>(() => {
    if (typeof window === 'undefined') return 'landing';
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (path.startsWith('/workspace') || hash.startsWith('#/workspace') || hash === '#workspace') {
      return 'workspace';
    }
    return 'landing';
  });

  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>(() => {
    if (typeof window === 'undefined') return 'sanitizer';
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (path.includes('purpose') || hash.includes('purpose')) return 'purpose';
    if (path.includes('history') || hash.includes('history')) return 'history';
    if (path.includes('settings') || hash.includes('settings')) return 'settings';
    return 'sanitizer';
  });

  // Document & Sanitizer state
  const [documentName, setDocumentName] = useState<string>('scholarship-intake-sample.txt');
  const [documentType, setDocumentType] = useState<'TXT' | 'CSV'>('TXT');
  const [rawText, setRawText] = useState<string>(SAMPLE_DATASETS[0].content);
  const [redactionMode, setRedactionModeState] = useState<RedactionMode>('PARTIAL_MASK');
  const [excludedIds, setExcludedIds] = useState<Set<string>>(() => new Set());
  const [sanitizeResult, setSanitizeResult] = useState<SanitizeDocumentResult | null>(() =>
    processDocumentSync({
      text: SAMPLE_DATASETS[0].content,
      documentName: SAMPLE_DATASETS[0].filename,
      documentType: 'TXT',
      mode: 'PARTIAL_MASK',
      purposeLabel: 'Scholarship application',
    })
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPercent, setProgressPercent] = useState(100);
  const [progressPhase, setProgressPhase] = useState('Ready');

  // Purpose Lens state
  const [purposeRules, setPurposeRules] = useState<PurposeRule[]>(DEFAULT_PURPOSE_RULES);
  const [purposeId, setPurposeId] = useState<string>('scholarship');
  const [customPurposeText, setCustomPurposeText] = useState<string>('');
  const [fieldInputText, setFieldInputText] = useState<string>(DEFAULT_PURPOSE_FIELDS);
  const [fieldOverrides, setFieldOverrides] = useState<
    Record<string, { classification?: PurposeClassification; note?: string }>
  >({});

  // Audit metadata retention (strictly OFF by default)
  const [retainAuditMetadata, setRetainAuditMetadataState] = useState<boolean>(() =>
    isAuditRetentionEnabled()
  );
  const [auditHistory, setAuditHistory] = useState<AuditReceipt[]>(() => loadAuditHistory());

  // Settings
  const [reduceMotionOverride, setReduceMotionOverride] = useState<boolean>(false);
  const [compactDensity, setCompactDensity] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const workerReqIdRef = useRef<number>(0);
  const objectUrlsRef = useRef<string[]>([]);
  const titleResetTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Install runtime network monitor once
  useEffect(() => {
    installNetworkMonitor();
  }, []);

  // Sync reduce-motion data attribute
  useEffect(() => {
    document.documentElement.dataset.reduceMotion = reduceMotionOverride ? 'true' : 'false';
  }, [reduceMotionOverride]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path.startsWith('/workspace')) {
        setView('workspace');
        if (path.includes('purpose')) setWorkspaceTab('purpose');
        else if (path.includes('history')) setWorkspaceTab('history');
        else if (path.includes('settings')) setWorkspaceTab('settings');
        else setWorkspaceTab('sanitizer');
      } else {
        setView('landing');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const showToast = useCallback((message: string, tone: 'sage' | 'rose' = 'sage') => {
    const id = `toast-${Date.now()}`;
    setToast({ id, message, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3600);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const registerObjectUrl = useCallback((url: string) => {
    objectUrlsRef.current.push(url);
  }, []);

  // Purpose Lens derived analysis
  const currentPurposeTitle = useMemo(() => {
    if (purposeId === 'custom' && customPurposeText.trim()) {
      return customPurposeText.trim();
    }
    return purposeRules.find((r) => r.id === purposeId)?.label ?? 'General purpose';
  }, [purposeId, customPurposeText, purposeRules]);

  const purposeAnalysis = useMemo(() => {
    const rawFields = fieldInputText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const analyzed = analyzeFieldsForPurpose(
      purposeId,
      customPurposeText,
      rawFields,
      purposeRules
    );
    return analyzed.map((item) => {
      const ov = fieldOverrides[item.id];
      if (!ov) return item;
      const classification = ov.classification ?? item.classification;
      return {
        ...item,
        classification,
        userOverridden:
          ov.classification !== undefined &&
          ov.classification !== item.autoClassification,
        userNote: ov.note ?? '',
      };
    });
  }, [fieldInputText, purposeId, customPurposeText, purposeRules, fieldOverrides]);

  const purposeReport = useMemo(
    () => buildPurposeReport(purposeId, currentPurposeTitle, purposeAnalysis),
    [purposeId, currentPurposeTitle, purposeAnalysis]
  );

  // Worker lifecycle
  useEffect(() => {
    if (typeof Worker === 'undefined') return;
    try {
      const worker = new Worker(
        new URL('../workers/sanitizer.worker.ts', import.meta.url),
        { type: 'module' }
      );
      workerRef.current = worker;
      return () => {
        worker.terminate();
        workerRef.current = null;
      };
    } catch {
      workerRef.current = null;
    }
  }, []);

  const runSanitization = useCallback(
    (params: {
      text: string;
      name: string;
      type: 'TXT' | 'CSV';
      mode: RedactionMode;
      excluded: Set<string>;
      recordAudit?: boolean;
    }) => {
      const reqId = ++workerReqIdRef.current;

      if (!params.text) {
        const emptyRes = processDocumentSync({
          text: '',
          documentName: params.name,
          documentType: params.type,
          mode: params.mode,
          purposeLabel: currentPurposeTitle,
          excludedIds: params.excluded,
        });
        setSanitizeResult(emptyRes);
        setIsProcessing(false);
        setProgressPercent(100);
        setProgressPhase('Empty');
        return;
      }

      const worker = workerRef.current;
      if (!worker) {
        const res = processDocumentSync({
          text: params.text,
          documentName: params.name,
          documentType: params.type,
          mode: params.mode,
          purposeLabel: currentPurposeTitle,
          excludedIds: params.excluded,
        });
        setSanitizeResult(res);
        setIsProcessing(false);
        setProgressPercent(100);
        setProgressPhase('Complete');
        if (params.recordAudit) {
          setAuditHistory(saveAuditReceiptIfOptedIn(res.receipt));
        }
        return;
      }

      setIsProcessing(true);
      setProgressPercent(8);
      setProgressPhase('Queued in Web Worker');

      const handleMessage = (ev: MessageEvent<WorkerMessage>) => {
        const msg = ev.data;
        if (msg.requestId !== reqId) return;
        if (msg.type === 'progress') {
          setProgressPercent(msg.percent);
          setProgressPhase(msg.phase);
        } else if (msg.type === 'result') {
          setSanitizeResult(msg.result);
          setIsProcessing(false);
          setProgressPercent(100);
          setProgressPhase('Complete');
          if (params.recordAudit) {
            setAuditHistory(saveAuditReceiptIfOptedIn(msg.result.receipt));
          }
          worker.removeEventListener('message', handleMessage);
        } else if (msg.type === 'error') {
          setIsProcessing(false);
          showToast(msg.error, 'rose');
          worker.removeEventListener('message', handleMessage);
        }
      };

      worker.addEventListener('message', handleMessage);
      const payload: WorkerRequest = {
        requestId: reqId,
        text: params.text,
        documentName: params.name,
        documentType: params.type,
        mode: params.mode,
        purposeLabel: currentPurposeTitle,
        excludedIds: Array.from(params.excluded),
      };
      worker.postMessage(payload);
    },
    [currentPurposeTitle, showToast]
  );

  const setRawTextAndProcess = useCallback(
    (
      text: string,
      opts?: { name?: string; type?: 'TXT' | 'CSV'; resetExcluded?: boolean }
    ) => {
      const nextName = opts?.name ?? documentName;
      const nextType = opts?.type ?? documentType;
      const nextExcluded = opts?.resetExcluded ? new Set<string>() : excludedIds;
      setDocumentName(nextName);
      setDocumentType(nextType);
      setRawText(text);
      if (opts?.resetExcluded) setExcludedIds(nextExcluded);
      runSanitization({
        text,
        name: nextName,
        type: nextType,
        mode: redactionMode,
        excluded: nextExcluded,
        recordAudit: Boolean(text.trim()),
      });
    },
    [documentName, documentType, excludedIds, redactionMode, runSanitization]
  );

  const setRedactionMode = useCallback(
    (mode: RedactionMode) => {
      setRedactionModeState(mode);
      runSanitization({
        text: rawText,
        name: documentName,
        type: documentType,
        mode,
        excluded: excludedIds,
        recordAudit: Boolean(rawText.trim()),
      });
    },
    [rawText, documentName, documentType, excludedIds, runSanitization]
  );

  const toggleFindingIncluded = useCallback(
    (findingId: string) => {
      setExcludedIds((prev) => {
        const next = new Set(prev);
        if (next.has(findingId)) next.delete(findingId);
        else next.add(findingId);
        runSanitization({
          text: rawText,
          name: documentName,
          type: documentType,
          mode: redactionMode,
          excluded: next,
        });
        return next;
      });
    },
    [rawText, documentName, documentType, redactionMode, runSanitization]
  );

  const loadSampleById = useCallback(
    (sampleId: string) => {
      const sample =
        SAMPLE_DATASETS.find((s) => s.id === sampleId) ?? SAMPLE_DATASETS[0];
      const emptyExcluded = new Set<string>();
      setDocumentName(sample.filename);
      setDocumentType(sample.type);
      setRawText(sample.content);
      setExcludedIds(emptyExcluded);
      setPurposeId(sample.purposeId);
      runSanitization({
        text: sample.content,
        name: sample.filename,
        type: sample.type,
        mode: redactionMode,
        excluded: emptyExcluded,
        recordAudit: true,
      });
      showToast(`Loaded fictional sample: ${sample.filename}`);
    },
    [redactionMode, runSanitization, showToast]
  );

  const clearDocumentOnly = useCallback(() => {
    const emptySet = new Set<string>();
    setRawText('');
    setDocumentName('untitled-document.txt');
    setDocumentType('TXT');
    setExcludedIds(emptySet);
    runSanitization({
      text: '',
      name: 'untitled-document.txt',
      type: 'TXT',
      mode: redactionMode,
      excluded: emptySet,
    });
    if (titleResetTimerRef.current) window.clearTimeout(titleResetTimerRef.current);
    document.title = 'HIDEX · Cleared';
    titleResetTimerRef.current = window.setTimeout(() => {
      document.title = 'HIDEX — Collect less. Protect more.';
    }, 2200);
    showToast('Document cleared from memory.');
  }, [redactionMode, runSanitization, showToast]);

  const clearSession = useCallback(() => {
    // Revoke any object URLs created for exports
    for (const url of objectUrlsRef.current) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }
    objectUrlsRef.current = [];

    const emptySet = new Set<string>();
    setRawText('');
    setDocumentName('untitled-document.txt');
    setDocumentType('TXT');
    setExcludedIds(emptySet);
    setSanitizeResult(null);
    setFieldOverrides({});
    setCustomPurposeText('');
    setProgressPercent(0);
    setProgressPhase('Cleared');

    if (titleResetTimerRef.current) window.clearTimeout(titleResetTimerRef.current);
    document.title = 'HIDEX · Cleared';
    titleResetTimerRef.current = window.setTimeout(() => {
      document.title = 'HIDEX — Collect less. Protect more.';
    }, 2200);
    showToast('Session cleared. All active document data & mappings wiped from memory.');
  }, [showToast]);

  const navigate = useCallback(
    (nextView: AppView, tab?: WorkspaceTab, anchorId?: string) => {
      setView(nextView);
      if (tab) setWorkspaceTab(tab);

      if (nextView === 'workspace') {
        const subPath = tab && tab !== 'sanitizer' ? `/workspace/${tab}` : '/workspace';
        window.history.pushState({}, '', subPath);
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        const nextUrl = anchorId ? `/#${anchorId}` : '/';
        window.history.pushState({}, '', nextUrl);
        if (anchorId) {
          requestAnimationFrame(() => {
            const target = document.getElementById(anchorId);
            if (target) {
              const y = target.getBoundingClientRect().top + window.scrollY - 68;
              window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
            }
          });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    },
    []
  );

  const openWorkspaceWithText = useCallback(
    (text: string, label = 'hero-input.txt') => {
      const emptySet = new Set<string>();
      setDocumentName(label);
      setDocumentType('TXT');
      setRawText(text);
      setExcludedIds(emptySet);
      setView('workspace');
      setWorkspaceTab('sanitizer');
      window.history.pushState({}, '', '/workspace');
      window.scrollTo({ top: 0, behavior: 'auto' });
      runSanitization({
        text,
        name: label,
        type: 'TXT',
        mode: redactionMode,
        excluded: emptySet,
        recordAudit: true,
      });
    },
    [redactionMode, runSanitization]
  );

  const parsedOriginalCsv = useMemo(() => {
    if (documentType !== 'CSV' || !rawText.trim()) return null;
    return parseCsv(rawText);
  }, [documentType, rawText]);

  const importCsvHeadersToPurpose = useCallback(() => {
    if (!parsedOriginalCsv || parsedOriginalCsv.headers.length === 0) {
      return false;
    }
    setFieldInputText(parsedOriginalCsv.headers.join('\n'));
    setFieldOverrides({});
    showToast(`Imported ${parsedOriginalCsv.headers.length} CSV columns into Purpose Lens.`);
    return true;
  }, [parsedOriginalCsv, showToast]);

  const overrideField = useCallback(
    (fieldId: string, patch: { classification?: PurposeClassification; note?: string }) => {
      setFieldOverrides((prev) => ({
        ...prev,
        [fieldId]: {
          ...prev[fieldId],
          ...patch,
        },
      }));
    },
    []
  );

  const setRetainAuditMetadata = useCallback(
    (enabled: boolean) => {
      setRetainAuditMetadataState(enabled);
      setAuditRetentionEnabled(enabled);
      if (!enabled) {
        setAuditHistory([]);
        showToast('Metadata retention disabled and local audit history purged.');
      } else {
        showToast('Non-sensitive metadata retention enabled on this device.');
      }
    },
    [showToast]
  );

  const deleteAuditHistory = useCallback(() => {
    clearAuditHistoryStorage();
    setAuditHistory([]);
    showToast('Audit metadata history deleted from device.');
  }, [showToast]);

  const value: HidexSessionContextValue = {
    view,
    workspaceTab,
    navigate,
    setWorkspaceTab: (tab) => {
      setWorkspaceTab(tab);
      if (view === 'workspace') {
        const sub = tab === 'sanitizer' ? '/workspace' : `/workspace/${tab}`;
        window.history.replaceState({}, '', sub);
      }
    },
    documentName,
    documentType,
    rawText,
    redactionMode,
    excludedIds,
    sanitizeResult,
    parsedOriginalCsv,
    isProcessing,
    progressPercent,
    progressPhase,
    setRawTextAndProcess,
    setRedactionMode,
    toggleFindingIncluded,
    loadSampleById,
    clearDocumentOnly,
    clearSession,
    openWorkspaceWithText,
    purposeRules,
    setPurposeRules,
    purposeId,
    setPurposeId,
    customPurposeText,
    setCustomPurposeText,
    fieldInputText,
    setFieldInputText,
    fieldOverrides,
    overrideField,
    purposeAnalysis,
    purposeReport,
    importCsvHeadersToPurpose,
    retainAuditMetadata,
    setRetainAuditMetadata,
    auditHistory,
    deleteAuditHistory,
    reduceMotionOverride,
    setReduceMotionOverride,
    compactDensity,
    setCompactDensity,
    toast,
    showToast,
    dismissToast,
    registerObjectUrl,
  };

  return (
    <HidexSessionContext.Provider value={value}>
      {children}
    </HidexSessionContext.Provider>
  );
};

export function useHidexSession(): HidexSessionContextValue {
  const ctx = useContext(HidexSessionContext);
  if (!ctx) {
    throw new Error('useHidexSession must be used inside HidexSessionProvider');
  }
  return ctx;
}
