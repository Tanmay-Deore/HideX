import React from 'react';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  badge?: string | number;
}

interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  tone?: 'dark' | 'light';
  ariaLabel?: string;
}

export function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  tone = 'dark',
  ariaLabel = 'Tabs',
}: TabsProps<T>) {
  const activeIdx = Math.max(
    0,
    items.findIndex((i) => i.id === value)
  );

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onChange(items[(idx + 1) % items.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onChange(items[(idx - 1 + items.length) % items.length].id);
    }
  };

  const borderColor =
    tone === 'dark' ? 'var(--hairline-dark)' : 'var(--hairline-light)';
  const activeBg =
    tone === 'dark' ? 'var(--champagne)' : 'var(--olive)';
  const activeText =
    tone === 'dark' ? 'var(--graphite)' : 'var(--champagne)';
  const idleText =
    tone === 'dark' ? 'var(--champagne)' : 'var(--graphite)';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      style={{
        position: 'relative',
        display: 'inline-grid',
        gridAutoFlow: 'column',
        gridAutoColumns: '1fr',
        border: `1px solid ${borderColor}`,
        background:
          tone === 'dark' ? 'rgba(36, 39, 32, 0.4)' : 'rgba(216, 208, 189, 0.25)',
      }}
    >
      {/* Sliding indicator */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: `${100 / Math.max(1, items.length)}%`,
          transform: `translate3d(${activeIdx * 100}%, 0, 0)`,
          backgroundColor: activeBg,
          transition: 'transform 0.32s var(--ease-signature)',
          pointerEvents: 'none',
        }}
      />
      {items.map((item, idx) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            style={{
              position: 'relative',
              zIndex: 1,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              minHeight: 40,
              padding: '8px 16px',
              background: 'transparent',
              border: 'none',
              color: selected ? activeText : idleText,
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              fontWeight: selected ? 600 : 500,
              letterSpacing: '0.11em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'color 0.22s ease',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 5,
                height: 5,
                backgroundColor: selected ? 'var(--rose)' : 'transparent',
                transition: 'background-color 0.2s ease',
              }}
            />
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span style={{ opacity: 0.72, fontSize: 10 }}>{item.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
