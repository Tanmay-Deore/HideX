import React from 'react';
import { Check, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  message: string;
  tone?: 'sage' | 'rose';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      style={{
        position: 'fixed',
        right: 24,
        bottom: 24,
        zIndex: 9500,
        pointerEvents: toast ? 'auto' : 'none',
      }}
    >
      {toast && (
        <div
          role="status"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 16px',
            backgroundColor: 'var(--graphite)',
            color: 'var(--champagne)',
            border: `1px solid ${
              toast.tone === 'rose' ? 'var(--rose)' : 'var(--sage)'
            }`,
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            letterSpacing: '0.04em',
            maxWidth: 'min(420px, calc(100vw - 48px))',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 18,
              height: 18,
              backgroundColor:
                toast.tone === 'rose' ? 'var(--rose)' : 'var(--sage)',
              color: 'var(--graphite)',
              flexShrink: 0,
            }}
          >
            <Check size={12} strokeWidth={2.5} />
          </span>
          <span style={{ lineHeight: 1.4 }}>{toast.message}</span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            style={{
              marginLeft: 'auto',
              background: 'transparent',
              border: 'none',
              color: 'var(--stone)',
              cursor: 'pointer',
              padding: 4,
              display: 'inline-flex',
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
};
