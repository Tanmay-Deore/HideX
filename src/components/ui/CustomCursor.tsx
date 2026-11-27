import React, { useEffect, useRef } from 'react';

export const CustomCursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const el = cursorRef.current;
    if (!el) return;

    let visible = false;
    let rafId = 0;
    const pos = { tx: -100, ty: -100, cx: -100, cy: -100 };

    const onMove = (e: PointerEvent) => {
      pos.tx = e.clientX;
      pos.ty = e.clientY;
      if (!visible) {
        visible = true;
        el.style.opacity = '1';
      }
      const target = e.target as HTMLElement | null;
      const isRedactable = Boolean(
        target?.closest('[data-redactable="true"], mark, button, a, input[type="checkbox"]')
      );
      el.dataset.active = isRedactable ? 'true' : 'false';
    };

    const onLeave = () => {
      visible = false;
      el.style.opacity = '0';
    };

    const loop = () => {
      pos.cx += (pos.tx - pos.cx) * 0.28;
      pos.cy += (pos.ty - pos.cy) * 0.28;
      el.style.transform = `translate3d(${pos.cx}px, ${pos.cy}px, 0) translate(-50%, -50%)`;
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="hidex-custom-cursor"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 9990,
        pointerEvents: 'none',
        opacity: 0,
        transition: 'opacity 0.2s ease',
      }}
    >
      <style>{`
        .hidex-custom-cursor {
          width: 14px;
          height: 14px;
          border: 1.5px solid var(--champagne);
          border-radius: 999px;
          mix-blend-mode: difference;
          transition: width 0.18s ease, height 0.18s ease, border-radius 0.18s ease, border-color 0.18s ease, opacity 0.2s ease;
        }
        .hidex-custom-cursor[data-active='true'] {
          width: 12px;
          height: 12px;
          border-radius: 0px;
          border-color: var(--rose);
          mix-blend-mode: normal;
        }
        @media (pointer: coarse), (prefers-reduced-motion: reduce) {
          .hidex-custom-cursor {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};
