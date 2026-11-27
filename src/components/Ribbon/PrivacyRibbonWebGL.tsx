import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface MarkerLabel {
  id: string;
  label: string;
  x: number;
  y: number;
  visible: boolean;
}

const MARKER_SPECS = [
  { id: 'email', label: 'EMAIL', t: 0.24 },
  { id: 'pan', label: 'PAN', t: 0.45 },
  { id: 'aadhaar', label: 'AADHAAR', t: 0.66 },
  { id: 'card', label: 'CARD', t: 0.84 },
];

function createSheetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#363C30';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle matte border
    ctx.strokeStyle = 'rgba(216, 208, 189, 0.42)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

    // Ruled micro-lines simulating form fields
    ctx.fillStyle = 'rgba(216, 208, 189, 0.28)';
    const lines = [
      [22, 32, 92, 5],
      [22, 54, 178, 4],
      [22, 76, 152, 4],
      [22, 98, 196, 4],
      [22, 120, 140, 4],
      [22, 142, 110, 4],
    ];
    for (const [x, y, w, h] of lines) {
      ctx.fillRect(x, y, w, h);
    }

    // Tiny corner index tick
    ctx.fillStyle = 'rgba(216, 208, 189, 0.5)';
    ctx.fillRect(216, 20, 18, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#30352B');

  const panelMat1 = new THREE.MeshBasicMaterial({ color: '#D8D0BD' });
  const panel1 = new THREE.Mesh(new THREE.PlaneGeometry(10, 4), panelMat1);
  panel1.position.set(5, 4, 4);
  panel1.lookAt(0, 0, 0);
  envScene.add(panel1);

  const panelMat2 = new THREE.MeshBasicMaterial({ color: '#89917B' });
  const panel2 = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), panelMat2);
  panel2.position.set(-6, -3, 3);
  panel2.lookAt(0, 0, 0);
  envScene.add(panel2);

  const rt = pmrem.fromScene(envScene, 0.04);
  panelMat1.dispose();
  panelMat2.dispose();
  pmrem.dispose();
  return rt.texture;
}

export const PrivacyRibbonWebGL: React.FC<{ onWebGLError: () => void }> = ({
  onWebGLError,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [markers, setMarkers] = useState<MarkerLabel[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onWebGLError();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
    camera.position.set(0, 0.1, 8.6);

    // Minimal lighting
    const ambient = new THREE.AmbientLight('#D8D0BD', 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#D8D0BD', 1.65);
    keyLight.position.set(3.5, 4.5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#89917B', 0.85);
    rimLight.position.set(-4, -2, 3);
    scene.add(rimLight);

    const scanLight = new THREE.PointLight('#F33B91', 1.4, 3.8);
    scene.add(scanLight);

    // Root sculptural group
    const ribbonGroup = new THREE.Group();
    ribbonGroup.position.set(0.35, 0.05, 0);
    scene.add(ribbonGroup);

    // Continuous S-curve trajectory
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.35, 3.35, -1.1),
      new THREE.Vector3(1.15, 1.85, 0.35),
      new THREE.Vector3(-0.25, 0.35, 0.85),
      new THREE.Vector3(1.1, -1.25, 0.2),
      new THREE.Vector3(-0.15, -2.75, -0.75),
      new THREE.Vector3(0.85, -3.75, -1.2),
    ]);

    // Champagne Titanium edge rails along the S-curve
    const metalMaterial = new THREE.MeshStandardMaterial({
      color: '#D8D0BD',
      metalness: 0.88,
      roughness: 0.22,
    });

    const railCurveLeft = new THREE.CatmullRomCurve3(
      curve.getPoints(24).map((p) => p.clone().add(new THREE.Vector3(-0.78, 0, -0.05)))
    );
    const railCurveRight = new THREE.CatmullRomCurve3(
      curve.getPoints(24).map((p) => p.clone().add(new THREE.Vector3(0.78, 0, 0.05)))
    );
    const railGeoL = new THREE.TubeGeometry(railCurveLeft, 72, 0.014, 6, false);
    const railGeoR = new THREE.TubeGeometry(railCurveRight, 72, 0.011, 6, false);
    const railL = new THREE.Mesh(railGeoL, metalMaterial);
    const railR = new THREE.Mesh(railGeoR, metalMaterial);
    ribbonGroup.add(railL, railR);

    // Instanced document sheets (30 sheets)
    const SHEET_COUNT = 30;
    const sheetTex = createSheetTexture();
    const sheetGeo = new THREE.BoxGeometry(1.68, 1.06, 0.016);
    const sheetMat = new THREE.MeshStandardMaterial({
      map: sheetTex,
      roughness: 0.68,
      metalness: 0.14,
    });
    const sheetInstanced = new THREE.InstancedMesh(sheetGeo, sheetMat, SHEET_COUNT);
    ribbonGroup.add(sheetInstanced);

    // Instanced Champagne metallic redaction bars (2 bars per sheet = 60 bars)
    const BAR_COUNT = SHEET_COUNT * 2;
    const barGeo = new THREE.BoxGeometry(1.16, 0.088, 0.024);
    const barInstanced = new THREE.InstancedMesh(barGeo, metalMaterial, BAR_COUNT);
    ribbonGroup.add(barInstanced);

    // Instanced Rose detection dots
    const dotGeo = new THREE.SphereGeometry(0.052, 12, 12);
    const dotMat = new THREE.MeshBasicMaterial({ color: '#F33B91' });
    const dotInstanced = new THREE.InstancedMesh(dotGeo, dotMat, MARKER_SPECS.length);
    ribbonGroup.add(dotInstanced);

    // Subtle Rose scanning laser hairline traveling along curve
    const scanBarGeo = new THREE.BoxGeometry(1.92, 0.016, 0.04);
    const scanBarMat = new THREE.MeshBasicMaterial({
      color: '#F33B91',
      transparent: true,
      opacity: 0.85,
    });
    const scanBar = new THREE.Mesh(scanBarGeo, scanBarMat);
    ribbonGroup.add(scanBar);

    const resize = () => {
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 520;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    const resizeObs = new ResizeObserver(resize);
    resizeObs.observe(container);

    const dummy = new THREE.Object3D();
    const barDummy = new THREE.Object3D();
    const dotDummy = new THREE.Object3D();
    const upVec = new THREE.Vector3(0, 1, 0);
    const tempPos = new THREE.Vector3();
    const tempTangent = new THREE.Vector3();
    const projVec = new THREE.Vector3();

    const pointer = { targetX: 0, targetY: 0, curX: 0, curY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      // Max ~6 degrees tilt
      pointer.targetY = nx * 0.105;
      pointer.targetX = -ny * 0.085;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const reduceMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.reduceMotion === 'true';

    let visible = true;
    let rafId = 0;
    let lastMarkerUpdate = 0;

    const renderFrame = (timeSec: number) => {
      pointer.curX += (pointer.targetX - pointer.curX) * 0.06;
      pointer.curY += (pointer.targetY - pointer.curY) * 0.06;

      const scrollShift = Math.min(1.4, (window.scrollY || 0) * 0.00055);
      ribbonGroup.rotation.x = pointer.curX + scrollShift * 0.14;
      ribbonGroup.rotation.y = pointer.curY - 0.18 + Math.sin(timeSec * 0.25) * 0.06 + scrollShift * 0.24;
      ribbonGroup.position.y = 0.05 + Math.sin(timeSec * 0.4) * 0.06 - scrollShift * 0.2;

      const scanT = (timeSec * 0.14) % 1;
      const scanPos = curve.getPointAt(scanT);
      const scanTan = curve.getTangentAt(scanT);
      scanBar.position.copy(scanPos);
      scanBar.quaternion.setFromUnitVectors(upVec, scanTan);
      scanLight.position.copy(scanPos).add(new THREE.Vector3(0, 0, 0.8));

      for (let i = 0; i < SHEET_COUNT; i++) {
        const t = i / (SHEET_COUNT - 1);
        curve.getPointAt(t, tempPos);
        curve.getTangentAt(t, tempTangent);

        dummy.position.copy(tempPos);
        // Gentle accordion twist & subtle fold oscillation
        const foldWave = Math.sin(timeSec * 0.55 + i * 0.34) * 0.08;
        dummy.rotation.set(
          -0.58 + Math.sin(t * Math.PI * 2) * 0.28 + foldWave,
          Math.cos(t * Math.PI * 1.5) * 0.42 + i * 0.035,
          Math.sin(t * 4.0) * 0.22
        );
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        sheetInstanced.setMatrixAt(i, dummy.matrix);

        // Redaction bars progressively cover toward protected end (high t) or as scan passes
        const distToScan = Math.abs(t - scanT);
        const scanBoost = distToScan < 0.14 ? 1 - distToScan / 0.14 : 0;
        const baseCoverage = t > 0.45 ? 1 : t > 0.2 ? (t - 0.2) / 0.25 : 0.04;
        const barCoverage = Math.min(1, Math.max(baseCoverage, scanBoost));

        for (let b = 0; b < 2; b++) {
          barDummy.position.copy(tempPos);
          const localOffset = new THREE.Vector3(
            -0.14 + (1 - barCoverage) * -0.42,
            b === 0 ? 0.06 : -0.15,
            0.022
          );
          localOffset.applyEuler(dummy.rotation);
          barDummy.position.add(localOffset);
          barDummy.rotation.copy(dummy.rotation);
          barDummy.scale.set(Math.max(0.02, barCoverage), 1, 1);
          barDummy.updateMatrix();
          barInstanced.setMatrixAt(i * 2 + b, barDummy.matrix);
        }
      }

      sheetInstanced.instanceMatrix.needsUpdate = true;
      barInstanced.instanceMatrix.needsUpdate = true;

      // Update Rose detection points & project to 2D leader labels (~20fps DOM update)
      const projectedLabels: MarkerLabel[] = [];
      const cw = container.clientWidth || 420;
      const ch = container.clientHeight || 520;

      for (let m = 0; m < MARKER_SPECS.length; m++) {
        const spec = MARKER_SPECS[m];
        const pt = curve.getPointAt(spec.t);
        const pulse = 0.78 + 0.36 * Math.abs(Math.sin(timeSec * 2.1 + m * 1.2));
        dotDummy.position.copy(pt).add(new THREE.Vector3(0.45, 0.08, 0.14));
        dotDummy.scale.setScalar(pulse);
        dotDummy.updateMatrix();
        dotInstanced.setMatrixAt(m, dotDummy.matrix);

        if (timeSec - lastMarkerUpdate > 0.045 || reduceMotion) {
          projVec.copy(dotDummy.position);
          ribbonGroup.localToWorld(projVec);
          projVec.project(camera);
          const sx = (projVec.x * 0.5 + 0.5) * cw;
          const sy = (-projVec.y * 0.5 + 0.5) * ch;
          projectedLabels.push({
            id: spec.id,
            label: spec.label,
            x: sx,
            y: sy,
            visible: sx > 20 && sx < cw - 20 && sy > 20 && sy < ch - 20,
          });
        }
      }
      dotInstanced.instanceMatrix.needsUpdate = true;

      if (projectedLabels.length > 0) {
        lastMarkerUpdate = timeSec;
        setMarkers(projectedLabels);
      }

      renderer.render(scene, camera);
    };

    if (reduceMotion) {
      renderFrame(1.2);
    } else {
      const animate = (ts: number) => {
        if (!visible) {
          rafId = 0;
          return;
        }
        renderFrame(ts * 0.001);
        rafId = requestAnimationFrame(animate);
      };
      rafId = requestAnimationFrame(animate);
    }

    const intObs = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible && !reduceMotion && !rafId) {
          rafId = requestAnimationFrame(function step(ts) {
            if (!visible) {
              rafId = 0;
              return;
            }
            renderFrame(ts * 0.001);
            rafId = requestAnimationFrame(step);
          });
        }
      },
      { threshold: 0.04 }
    );
    intObs.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      intObs.disconnect();
      resizeObs.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      sheetGeo.dispose();
      sheetMat.dispose();
      sheetTex.dispose();
      barGeo.dispose();
      metalMaterial.dispose();
      dotGeo.dispose();
      dotMat.dispose();
      scanBarGeo.dispose();
      scanBarMat.dispose();
      railGeoL.dispose();
      railGeoR.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [onWebGLError]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
      {/* Hairline detection leader callouts */}
      <svg
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          overflow: 'visible',
        }}
      >
        {markers.map((m) =>
          m.visible ? (
            <g key={m.id}>
              <line
                x1={m.x}
                y1={m.y}
                x2={m.x + 36}
                y2={m.y - 16}
                stroke="#D8D0BD"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <circle cx={m.x + 36} cy={m.y - 16} r="1.5" fill="#D8D0BD" />
              <text
                x={m.x + 42}
                y={m.y - 13}
                fill="#D8D0BD"
                fontFamily="JetBrains Mono, monospace"
                fontSize="10"
                letterSpacing="0.14em"
              >
                {m.label}
              </text>
            </g>
          ) : null
        )}
      </svg>
    </div>
  );
};
