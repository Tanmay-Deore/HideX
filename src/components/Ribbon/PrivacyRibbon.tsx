import React, { Component, Suspense, lazy, useEffect, useState } from 'react';
import { PrivacyRibbonFallback } from './PrivacyRibbonFallback';

const LazyWebGLRibbon = lazy(() =>
  import('./PrivacyRibbonWebGL').then((m) => ({ default: m.PrivacyRibbonWebGL }))
);

interface ErrorBoundaryState {
  hasError: boolean;
}

class RibbonErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export const PrivacyRibbon: React.FC = () => {
  const [mountWebGL, setMountWebGL] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mobile = window.innerWidth < 768;
    setIsMobile(mobile);

    const hasWebGL = detectWebGLSupport();
    if (!hasWebGL || mobile) {
      setWebglFailed(true);
      return;
    }

    // Lazy-mount WebGL after first paint so initial landing paints immediately
    const id = window.setTimeout(() => {
      setMountWebGL(true);
    }, 60);

    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  if (webglFailed || isMobile || !mountWebGL) {
    return <PrivacyRibbonFallback isMobile={isMobile} />;
  }

  const fallbackNode = <PrivacyRibbonFallback isMobile={false} />;

  return (
    <RibbonErrorBoundary fallback={fallbackNode}>
      <Suspense fallback={fallbackNode}>
        <LazyWebGLRibbon onWebGLError={() => setWebglFailed(true)} />
      </Suspense>
    </RibbonErrorBoundary>
  );
};
