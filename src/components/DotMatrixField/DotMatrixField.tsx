import React, { useEffect, useRef } from 'react';

interface DotMatrixFieldProps {
  className?: string;
  style?: React.CSSProperties;
  density?: number;
  variant?: 'hero' | 'statement';
}

const CHARS = ['·', '░', '▒', '▓', 'x', 'X', '·', '░'];

export const DotMatrixField: React.FC<DotMatrixFieldProps> = ({
  className = '',
  style,
  variant = 'hero',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const isSmallScreen = window.innerWidth < 768;
    const reduceMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.reduceMotion === 'true';

    let visible = true;
    let rafId = 0;
    let width = 0;
    let height = 0;

    const mouse = { x: -9999, y: -9999, active: false };

    interface Cell {
      nx: number;
      ny: number;
      baseChar: string;
      phase: number;
      isRoseSeed: boolean;
      redactStrength: number;
    }

    let cells: Cell[] = [];

    const buildGrid = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(240, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = isSmallScreen ? 26 : 44;
      const rows = isSmallScreen ? 16 : 24;
      cells = [];

      const cx = variant === 'hero' ? 0.48 : 0.5;
      const cy = 0.5;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const nx = (c + 0.5) / cols;
          const ny = (r + 0.5) / rows;
          const dx = (nx - cx) * 1.15;
          const dy = (ny - cy) * 1.4;
          const dist = Math.sqrt(dx * dx + dy * dy);
          // Soft organic sphere envelope
          const wobble = Math.sin(nx * 9.5 + ny * 7.2) * 0.08;
          if (dist + wobble > 0.48) continue;

          const seed = Math.abs(Math.sin(c * 12.9898 + r * 78.233) * 43758.5453) % 1;
          cells.push({
            nx,
            ny,
            baseChar: CHARS[Math.floor(seed * CHARS.length)],
            phase: seed * Math.PI * 2,
            isRoseSeed: seed > 0.945,
            redactStrength: 0,
          });
        }
      }
    };

    buildGrid();

    const drawStatic = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const driftX = Math.sin(timeSec * 0.32) * 8;
      const driftY = Math.cos(timeSec * 0.25) * 6;
      const scrollShiftY = ((window.scrollY || 0) * 0.04) % 28;

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        const px = cell.nx * width + driftX;
        const py = cell.ny * height + driftY - scrollShiftY * 0.3;

        if (!isCoarsePointer && !reduceMotion && mouse.active) {
          const dx = px - mouse.x;
          const dy = py - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 86) {
            cell.redactStrength = Math.min(1, cell.redactStrength + 0.24 * (1 - dist / 86));
          } else {
            cell.redactStrength = Math.max(0, cell.redactStrength - 0.018);
          }
        } else {
          cell.redactStrength = Math.max(0, cell.redactStrength - 0.02);
        }

        const pulse = 0.5 + 0.5 * Math.sin(timeSec * 1.1 + cell.phase);
        const char = cell.redactStrength > 0.35 ? '█' : cell.baseChar;

        if (cell.redactStrength > 0.55 && cell.isRoseSeed) {
          ctx.fillStyle = 'rgba(243, 59, 145, 0.85)';
        } else if (cell.isRoseSeed && pulse > 0.72) {
          ctx.fillStyle = 'rgba(243, 59, 145, 0.52)';
        } else if (cell.redactStrength > 0.25) {
          ctx.fillStyle = `rgba(216, 208, 189, ${0.24 + cell.redactStrength * 0.38})`;
        } else {
          ctx.fillStyle = `rgba(216, 208, 189, ${0.07 + pulse * 0.09})`;
        }

        ctx.fillText(char, px, py);
      }
    };

    if (reduceMotion || isSmallScreen) {
      drawStatic(0);
    } else {
      let lastTs = 0;
      const loop = (ts: number) => {
        if (!visible) return;
        // Cap cleanly near ~60fps (16ms)
        if (ts - lastTs >= 16) {
          lastTs = ts;
          drawStatic(ts * 0.001);
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    const onPointerMove = (e: PointerEvent) => {
      if (isCoarsePointer) return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active =
        mouse.x >= 0 &&
        mouse.x <= rect.width &&
        mouse.y >= 0 &&
        mouse.y <= rect.height;
    };

    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible && !reduceMotion && !isSmallScreen && !rafId) {
          rafId = requestAnimationFrame((ts) => {
            drawStatic(ts * 0.001);
            rafId = requestAnimationFrame(function step(t) {
              if (!visible) {
                rafId = 0;
                return;
              }
              drawStatic(t * 0.001);
              rafId = requestAnimationFrame(step);
            });
          });
        }
      },
      { threshold: 0.05 }
    );
    obs.observe(canvas);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', buildGrid);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', buildGrid);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
};
