import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RedactionIntro } from './components/Intro/RedactionIntro';
import { LandingPage } from './components/Landing/LandingPage';
import { Navbar } from './components/Navigation/Navbar';
import { CustomCursor } from './components/ui/CustomCursor';
import { Toast } from './components/ui/Toast';
import { WorkspaceApp } from './components/Workspace/WorkspaceApp';
import { HidexSessionProvider, useHidexSession } from './context/HidexSessionContext';

gsap.registerPlugin(ScrollTrigger);

function AppInner() {
  const { view, toast, dismissToast, showToast } = useHidexSession();
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const path = window.location.pathname.toLowerCase();
      if (path.startsWith('/workspace')) return false;
      return window.sessionStorage.getItem('hidex_intro_seen') !== '1';
    } catch {
      return false;
    }
  });

  // Smooth scrolling via Lenis on landing view only (disabled on reduced motion)
  useEffect(() => {
    if (view !== 'landing' || showIntro) return;
    const reduce =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.reduceMotion === 'true';
    if (reduce) return;

    const lenis = new Lenis({
      lerp: 0.095,
      smoothWheel: true,
    });
    lenis.on('scroll', ScrollTrigger.update);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [view, showIntro]);

  // "hidex" keyboard easter egg: typing "hidex" outside form inputs flips a 2s global redaction sweep
  useEffect(() => {
    let buffer = '';
    let timer: number | null = null;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }
      if (e.key.length !== 1) return;
      buffer = (buffer + e.key.toLowerCase()).slice(-5);
      if (buffer === 'hidex') {
        buffer = '';
        document.body.classList.add('hidex-easter-redacted');
        showToast('HIDEX redaction sweep triggered.', 'rose');
        if (timer) window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          document.body.classList.remove('hidex-easter-redacted');
        }, 2050);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (timer) window.clearTimeout(timer);
      document.body.classList.remove('hidex-easter-redacted');
    };
  }, [showToast]);

  const handleReplayIntro = () => {
    try {
      window.sessionStorage.removeItem('hidex_intro_seen');
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    setShowIntro(true);
  };

  return (
    <>
      <CustomCursor />
      {showIntro && <RedactionIntro onComplete={() => setShowIntro(false)} />}

      {view === 'landing' ? (
        <>
          <Navbar />
          <LandingPage onReplayIntro={handleReplayIntro} />
        </>
      ) : (
        <WorkspaceApp />
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}

export function App() {
  return (
    <HidexSessionProvider>
      <AppInner />
    </HidexSessionProvider>
  );
}

export default App;
