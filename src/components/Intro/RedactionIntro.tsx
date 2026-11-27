import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { HidexLogo } from '../ui/HidexLogo';

interface RedactionIntroProps {
  onComplete: () => void;
}

const SAMPLE_LINES = [
  { label: 'NAME', value: 'Aarav Mehta', tag: 'IDENTITY' },
  { label: 'MOBILE', value: '98765 43210', tag: 'PHONE' },
  { label: 'EMAIL', value: 'aarav@example.com', tag: 'EMAIL' },
  { label: 'PAN', value: 'ABCDE1234F', tag: 'PAN' },
  { label: 'AADHAAR', value: '2345 6789 0123', tag: 'AADHAAR' },
];

class IntroAudioSynth {
  private ctx: AudioContext | null = null;
  enabled = false;

  private ensureCtx(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx?.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  tick() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1180, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + 0.025);
    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.03);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.035);
  }

  thunk() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(48, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.17);
  }

  dispose() {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const RedactionIntro: React.FC<RedactionIntroProps> = ({ onComplete }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const topShutterRef = useRef<HTMLDivElement>(null);
  const bottomShutterRef = useRef<HTMLDivElement>(null);
  const docCardRef = useRef<HTMLDivElement>(null);
  const docRectRef = useRef<SVGRectElement>(null);
  const scanLineRef = useRef<HTMLDivElement>(null);
  const brandGroupRef = useRef<HTMLDivElement>(null);
  const lessWordRef = useRef<HTMLSpanElement>(null);
  const moreWordRef = useRef<HTMLSpanElement>(null);
  const moreUnderlineRef = useRef<HTMLSpanElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const synthRef = useRef<IntroAudioSynth | null>(null);
  const finishedRef = useRef(false);

  const [soundOn, setSoundOn] = useState(false);
  const [counter, setCounter] = useState(0);
  const [activeTag, setActiveTag] = useState('');

  useEffect(() => {
    const synth = new IntroAudioSynth();
    synthRef.current = synth;
    return () => synth.dispose();
  }, []);

  useEffect(() => {
    if (synthRef.current) synthRef.current.enabled = soundOn;
  }, [soundOn]);

  const finishIntro = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      window.sessionStorage.setItem('hidex_intro_seen', '1');
    } catch {
      // ignore
    }
    onComplete();
  };

  const handleSkip = () => {
    if (finishedRef.current) return;
    if (tlRef.current) {
      tlRef.current.kill();
    }
    const top = topShutterRef.current;
    const bottom = bottomShutterRef.current;
    const contentLayer = rootRef.current?.querySelector('.intro-stage');
    gsap.to(contentLayer ?? [], { opacity: 0, duration: 0.22, ease: 'power2.out' });
    gsap.to([top, bottom], {
      yPercent: (idx: number) => (idx === 0 ? -100 : 100),
      duration: 0.45,
      ease: 'expo.inOut',
      onComplete: finishIntro,
    });
  };

  useEffect(() => {
    const isReduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.reduceMotion === 'true';
    const isMobile = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      if (isReduced) {
        const tl = gsap.timeline({ onComplete: finishIntro });
        tlRef.current = tl;
        tl.set('.intro-doc-wrap', { display: 'none' })
          .fromTo(
            brandGroupRef.current,
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
          )
          .to(rootRef.current, { opacity: 0, duration: 0.5, delay: 0.45, ease: 'power2.in' });
        return;
      }

      const tl = gsap.timeline({
        onComplete: finishIntro,
      });
      tlRef.current = tl;

      // Scene 1: Document outline + typed lines (0.0s - 1.4s)
      const rectEl = docRectRef.current;
      if (rectEl) {
        const perim = rectEl.getTotalLength();
        gsap.set(rectEl, { strokeDasharray: perim, strokeDashoffset: perim });
        tl.to(rectEl, { strokeDashoffset: 0, duration: 0.65, ease: 'power3.out' }, 0.08);
      }

      tl.fromTo(
        '.intro-center-dot',
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.2, yoyo: true, repeat: 1 },
        0
      );

      tl.fromTo(
        '.intro-line',
        { opacity: 0, x: -8 },
        {
          opacity: 1,
          x: 0,
          duration: 0.22,
          stagger: 0.14,
          ease: 'power2.out',
        },
        0.35
      );

      // Scene 2: Rose scan line + redaction bars + live 00->05 counter (1.35s - 2.55s)
      const scanStart = isMobile ? 1.05 : 1.35;
      tl.fromTo(
        scanLineRef.current,
        { opacity: 0, y: 0 },
        { opacity: 1, duration: 0.08 },
        scanStart
      ).to(
        scanLineRef.current,
        {
          y: 168,
          duration: 0.62,
          ease: 'power2.inOut',
        },
        scanStart + 0.04
      ).to(
        scanLineRef.current,
        { opacity: 0, duration: 0.12 },
        scanStart + 0.68
      );

      SAMPLE_LINES.forEach((line, idx) => {
        const at = scanStart + 0.08 + idx * 0.095;
        tl.call(
          () => {
            setCounter(idx + 1);
            setActiveTag(line.tag);
            synthRef.current?.tick();
          },
          undefined,
          at
        )
          .fromTo(
            `.intro-rose-dot-${idx}`,
            { scale: 0, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.12 },
            at
          )
          .fromTo(
            `.intro-redact-bar-${idx}`,
            { scaleX: 0 },
            {
              scaleX: 1.015,
              duration: 0.22,
              ease: 'back.out(1.6)',
              transformOrigin: 'left center',
            },
            at + 0.06
          )
          .to(
            `.intro-redact-bar-${idx}`,
            { scaleX: 1, duration: 0.08 },
            at + 0.28
          );
      });

      // Scene 3: Fold into ribbon / slide out (2.55s - 3.65s on desktop, faster on mobile)
      const foldStart = isMobile ? 1.95 : 2.55;
      if (isMobile) {
        tl.to(
          docCardRef.current,
          { y: -60, opacity: 0, duration: 0.42, ease: 'power3.in' },
          foldStart
        );
      } else {
        tl.to(
          docCardRef.current,
          {
            perspective: 900,
            rotateY: -18,
            rotateX: 10,
            x: '22vw',
            scale: 0.86,
            duration: 0.55,
            ease: 'power3.inOut',
          },
          foldStart
        ).to(
          '.intro-strip-fold',
          {
            x: '18vw',
            rotateZ: (i: number) => (i % 2 === 0 ? -12 : 9),
            y: (i: number) => (i - 2) * 26,
            opacity: 0,
            stagger: 0.05,
            duration: 0.55,
            ease: 'power3.in',
          },
          foldStart + 0.35
        );
      }

      // Scene 4: Brand wordmark + COLLECT LESS. PROTECT MORE. + horizontal shutter split
      const brandStart = isMobile ? 2.25 : 3.55;
      tl.fromTo(
        brandGroupRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.15 },
        brandStart
      )
        .fromTo(
          '.intro-brand-letter',
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.36,
            stagger: 0.04,
            ease: 'power3.out',
          },
          brandStart + 0.05
        )
        .fromTo(
          '.intro-headline-line',
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.44,
            stagger: 0.09,
            ease: 'power3.out',
          },
          brandStart + 0.16
        )
        .to(
          lessWordRef.current,
          {
            scale: 0.78,
            opacity: 0.72,
            duration: 0.28,
            ease: 'power2.out',
            transformOrigin: 'left bottom',
          },
          brandStart + 0.48
        )
        .to(
          moreWordRef.current,
          {
            scale: 1.07,
            duration: 0.28,
            ease: 'power2.out',
            transformOrigin: 'left bottom',
          },
          brandStart + 0.48
        )
        .fromTo(
          moreUnderlineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.32,
            ease: 'power2.out',
            transformOrigin: 'left center',
          },
          brandStart + 0.52
        )
        .to(
          [lessWordRef.current, moreWordRef.current],
          { scale: 1, opacity: 1, duration: 0.3, ease: 'power2.inOut' },
          brandStart + 0.92
        )
        .fromTo(
          taglineRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
          brandStart + 0.75
        );

      const splitAt = isMobile ? 2.75 : 4.45;
      tl.call(() => synthRef.current?.thunk(), undefined, splitAt)
        .to('.intro-stage', { opacity: 0, duration: 0.22 }, splitAt)
        .to(
          topShutterRef.current,
          { yPercent: -100, duration: 0.65, ease: 'expo.inOut' },
          splitAt + 0.04
        )
        .to(
          bottomShutterRef.current,
          { yPercent: 100, duration: 0.65, ease: 'expo.inOut' },
          splitAt + 0.04
        );
    }, rootRef);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="HIDEX introduction"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9000,
        pointerEvents: 'auto',
        overflow: 'hidden',
      }}
    >
      {/* Split horizontal shutters revealing composed Hero underneath */}
      <div
        ref={topShutterRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '50.5%',
          backgroundColor: 'var(--olive)',
          borderBottom: '1px solid rgba(216, 208, 189, 0.14)',
          willChange: 'transform',
        }}
      />
      <div
        ref={bottomShutterRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '50.5%',
          backgroundColor: 'var(--olive)',
          borderTop: '1px solid rgba(216, 208, 189, 0.14)',
          willChange: 'transform',
        }}
      />

      {/* Active intro stage */}
      <div
        className="intro-stage"
        onClick={handleSkip}
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'var(--gutter)',
          cursor: 'pointer',
        }}
      >
        {/* Document stage */}
        <div
          className="intro-doc-wrap"
          ref={docCardRef}
          style={{
            position: 'absolute',
            width: 'min(440px, calc(100vw - 48px))',
            padding: '28px 26px',
            willChange: 'transform',
          }}
        >
          <span
            className="intro-center-dot"
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              width: 6,
              height: 6,
              marginLeft: -3,
              marginTop: -3,
              backgroundColor: 'var(--champagne)',
            }}
          />

          <svg
            aria-hidden="true"
            viewBox="0 0 440 240"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
            }}
          >
            <rect
              ref={docRectRef}
              x="1"
              y="1"
              width="438"
              height="238"
              fill="none"
              stroke="var(--champagne)"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
          </svg>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 18,
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.14em',
              color: 'var(--champagne)',
              opacity: 0.78,
            }}
          >
            <span>DOCUMENT_INTAKE.TXT</span>
            <span>
              DETECTED {String(counter).padStart(2, '0')}
              {activeTag ? ` · ${activeTag}` : ''}
            </span>
          </div>

          <div style={{ position: 'relative', display: 'grid', gap: 12 }}>
            {/* Rose horizontal scan hairline */}
            <div
              ref={scanLineRef}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: -12,
                right: -12,
                top: 0,
                height: 2,
                backgroundColor: 'var(--rose)',
                boxShadow: '0 0 8px rgba(243, 59, 145, 0.5)',
                opacity: 0,
                zIndex: 5,
                pointerEvents: 'none',
              }}
            />

            {SAMPLE_LINES.map((item, idx) => (
              <div
                key={item.label}
                className="intro-line intro-strip-fold"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '76px 1fr 12px',
                  alignItems: 'center',
                  gap: 10,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12.5,
                  color: 'var(--champagne)',
                  opacity: 0,
                }}
              >
                <span style={{ opacity: 0.58, fontSize: 10.5 }}>{item.label}</span>
                <span style={{ position: 'relative', display: 'inline-block', padding: '2px 4px' }}>
                  <span style={{ opacity: 0.85 }}>{item.value}</span>
                  <span
                    className={`intro-redact-bar-${idx}`}
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundColor: 'var(--champagne)',
                      transform: 'scaleX(0)',
                    }}
                  />
                </span>
                <span
                  className={`intro-rose-dot-${idx}`}
                  aria-hidden="true"
                  style={{
                    width: 6,
                    height: 6,
                    backgroundColor: 'var(--rose)',
                    opacity: 0,
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Brand reveal aligned toward left-hero geometry */}
        <div
          ref={brandGroupRef}
          style={{
            width: '100%',
            maxWidth: 'var(--container-max)',
            opacity: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
            <HidexLogo size={32} showWordmark={false} tone="dark" />
            <div style={{ display: 'flex', overflow: 'hidden', gap: 2 }}>
              {'HIDEX'.split('').map((ch, idx) => (
                <span
                  key={idx}
                  className="intro-brand-letter"
                  style={{
                    display: 'inline-block',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 700,
                    fontSize: 22,
                    letterSpacing: '0.12em',
                    color: 'var(--champagne)',
                  }}
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

          <div
            className="display-giant"
            style={{ color: 'var(--champagne)', maxWidth: 980 }}
          >
            <div style={{ overflow: 'hidden' }}>
              <div className="intro-headline-line">
                COLLECT{' '}
                <span ref={lessWordRef} style={{ display: 'inline-block' }}>
                  LESS.
                </span>
              </div>
            </div>
            <div style={{ overflow: 'hidden', marginTop: 6 }}>
              <div className="intro-headline-line">
                PROTECT{' '}
                <span
                  ref={moreWordRef}
                  style={{ position: 'relative', display: 'inline-block' }}
                >
                  MORE.
                  <span
                    ref={moreUnderlineRef}
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: -4,
                      height: 3,
                      backgroundColor: 'var(--champagne)',
                      transform: 'scaleX(0)',
                    }}
                  />
                </span>
              </div>
            </div>
          </div>

          <p
            ref={taglineRef}
            style={{
              marginTop: 22,
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(16px, 2vw, 22px)',
              color: 'var(--stone)',
              opacity: 0,
            }}
          >
            Privacy, without the complexity.
          </p>
        </div>

        {/* Bottom controls */}
        <div
          style={{
            position: 'absolute',
            left: 'var(--gutter)',
            right: 'var(--gutter)',
            bottom: 24,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSoundOn((v) => !v);
            }}
            style={{
              background: 'transparent',
              border: '1px solid var(--hairline-dark)',
              color: 'var(--champagne)',
              padding: '7px 12px',
              fontFamily: 'var(--font-mono)',
              fontSize: 10.5,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            SOUND {soundOn ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={handleSkip}
            style={{
              background: 'transparent',
              border: 'none',
              borderBottom: '1px solid var(--champagne)',
              color: 'var(--champagne)',
              padding: '6px 2px',
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            SKIP INTRO →
          </button>
        </div>
      </div>
    </div>
  );
};
