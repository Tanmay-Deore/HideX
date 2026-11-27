import React, { useRef } from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'rose' | 'champagne-outline' | 'graphite' | 'graphite-outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  magnetic?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'rose',
  size = 'md',
  magnetic = false,
  children,
  style,
  onMouseMove,
  onMouseLeave,
  className = '',
  ...rest
}) => {
  const ref = useRef<HTMLButtonElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (magnetic && ref.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const rect = ref.current.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
      const clampedX = Math.max(-6, Math.min(6, dx));
      const clampedY = Math.max(-5, Math.min(5, dy));
      ref.current.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
    }
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (ref.current) {
      ref.current.style.transform = 'translate3d(0, 0, 0)';
    }
    onMouseLeave?.(e);
  };

  const padding =
    size === 'sm' ? '8px 14px' : size === 'lg' ? '15px 26px' : '11px 20px';
  const fontSize = size === 'sm' ? '11px' : '12px';

  const variantStyles: Record<NonNullable<ButtonProps['variant']>, React.CSSProperties> = {
    rose: {
      backgroundColor: 'var(--rose)',
      color: 'var(--graphite)',
      border: '1px solid var(--rose)',
      fontWeight: 700,
    },
    'champagne-outline': {
      backgroundColor: 'transparent',
      color: 'var(--champagne)',
      border: '1px solid var(--hairline-dark-strong)',
      fontWeight: 600,
    },
    graphite: {
      backgroundColor: 'var(--graphite)',
      color: 'var(--champagne)',
      border: '1px solid var(--graphite)',
      fontWeight: 600,
    },
    'graphite-outline': {
      backgroundColor: 'transparent',
      color: 'var(--graphite)',
      border: '1px solid var(--hairline-light-strong)',
      fontWeight: 600,
    },
    ghost: {
      backgroundColor: 'transparent',
      color: 'inherit',
      border: '1px solid transparent',
      fontWeight: 500,
    },
  };

  return (
    <button
      ref={ref}
      type={rest.type ?? 'button'}
      data-redactable={variant === 'rose' ? 'true' : undefined}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`hidex-btn ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding,
        minHeight: 40,
        borderRadius: 0,
        fontFamily: 'var(--font-mono)',
        fontSize,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        cursor: rest.disabled ? 'not-allowed' : 'pointer',
        opacity: rest.disabled ? 0.5 : 1,
        transition:
          'transform 0.22s var(--ease-signature), background-color 0.18s ease, border-color 0.18s ease, opacity 0.18s ease',
        whiteSpace: 'nowrap',
        ...variantStyles[variant],
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
};
