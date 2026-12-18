import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export type SculptureFormation = 'auto' | 'assembled' | 'exploded' | 'orbital';

interface ScrollScene3DProps {
  theme: 'light' | 'dark';
  mode: 'ambient-desktop' | 'interactive-card';
  formation?: SculptureFormation;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Real-time Three.js Kinetic Architectural Sculpture choreographed by page scroll
 * and interactive pointer/touch drag. Designed to look crisp in Light Mode (#F8F9F6)
 * and Dark Mode (#131512) across desktop and mobile viewports.
 */
export function ScrollScene3D({
  theme,
  mode,
  formation = 'auto',
}: ScrollScene3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef(theme);
  const formationRef = useRef(formation);
  const [phaseLabel, setPhaseLabel] = useState('01 · Kinetic Core');

  themeRef.current = theme;
  formationRef.current = formation;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    // Avoid allocating a hidden WebGL context on mobile/tablet where ambient-desktop is hidden
    if (mode === 'ambient-desktop' && window.innerWidth <= 1024) {
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      mode === 'interactive-card' ? 36 : 38,
      width / height,
      0.1,
      40,
    );
    camera.position.set(0, 0.35, mode === 'interactive-card' ? 6.2 : 7.4);

    // Studio Daylight Lighting Rig (re-tuned dynamically on theme change)
    const hemiLight = new THREE.HemisphereLight('#ffffff', '#d7dcd0', 1.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fffdf8', 2.2);
    keyLight.position.set(4.5, 6.2, 5.4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#c9ed72', 1.25);
    rimLight.position.set(-5.2, 2.4, -3.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#eef2e8', 0.9);
    fillLight.position.set(-3.5, -2.5, 4.0);
    scene.add(fillLight);

    // Shared sculptural materials
    const ceramicMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.24,
      metalness: 0.08,
    });

    const charcoalMat = new THREE.MeshStandardMaterial({
      color: '#20221d',
      roughness: 0.34,
      metalness: 0.45,
    });

    const sageMetalMat = new THREE.MeshStandardMaterial({
      color: '#d9dfd2',
      roughness: 0.3,
      metalness: 0.32,
    });

    const limeMat = new THREE.MeshStandardMaterial({
      color: '#c9ed72',
      emissive: new THREE.Color('#c9ed72'),
      emissiveIntensity: 0.16,
      roughness: 0.28,
      metalness: 0.12,
    });

    const wireMat = new THREE.MeshBasicMaterial({
      color: '#686b63',
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });

    const applyThemeMaterials = (nextTheme: 'light' | 'dark') => {
      if (nextTheme === 'light') {
        // High-contrast anodized stone & graphite plates so nothing blends into light backgrounds
        ceramicMat.color.set('#b8c0b0');
        ceramicMat.roughness = 0.34;
        charcoalMat.color.set('#20221d');
        sageMetalMat.color.set('#6d7466');
        limeMat.emissiveIntensity = 0.16;
        wireMat.color.set('#383d33');
        wireMat.opacity = 0.3;
        hemiLight.intensity = 1.75;
        hemiLight.groundColor.set('#bfc6b8');
        keyLight.intensity = 2.25;
        rimLight.intensity = 1.15;
      } else {
        ceramicMat.color.set('#343a30');
        ceramicMat.roughness = 0.32;
        charcoalMat.color.set('#e8ece2');
        sageMetalMat.color.set('#555f4f');
        limeMat.emissiveIntensity = 0.36;
        wireMat.color.set('#c9ed72');
        wireMat.opacity = 0.3;
        hemiLight.intensity = 1.5;
        hemiLight.groundColor.set('#1a1d18');
        keyLight.intensity = 2.15;
        rimLight.intensity = 1.65;
      }
    };

    applyThemeMaterials(themeRef.current);

    // ==================== KINETIC ARCHITECTURAL SCULPTURE ====================
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // 1. Inner faceted precision core
    const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), limeMat);
    sculpture.add(innerCore);

    const coreWireShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), wireMat);
    sculpture.add(coreWireShell);

    // 2. Layered architectural CAD plates (explode apart along Y/Z on scroll!)
    const cadGroup = new THREE.Group();
    const plateSpecs = [
      { y: -0.68, size: [1.55, 0.14, 1.55] as [number, number, number], mat: charcoalMat },
      { y: -0.24, size: [1.72, 0.12, 1.72] as [number, number, number], mat: ceramicMat },
      { y: 0.24, size: [1.72, 0.12, 1.72] as [number, number, number], mat: ceramicMat },
      { y: 0.68, size: [1.45, 0.14, 1.45] as [number, number, number], mat: sageMetalMat },
    ];

    const plates: { mesh: THREE.Mesh; baseY: number; index: number }[] = [];
    plateSpecs.forEach((spec, idx) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...spec.size), spec.mat);
      mesh.position.y = spec.y;
      cadGroup.add(mesh);
      plates.push({ mesh, baseY: spec.y, index: idx });
    });

    // Subtle lime edge trim bars on outer plates
    const trimBarTop = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.045, 0.08), limeMat);
    trimBarTop.position.set(0, 0.77, 0.72);
    cadGroup.add(trimBarTop);

    const trimBarBottom = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.045, 0.08), limeMat);
    trimBarBottom.position.set(0, -0.77, -0.76);
    cadGroup.add(trimBarBottom);
    sculpture.add(cadGroup);

    // 3. Concentric machined gimbal rings (align into Orbital AI Gyroscope on Skills section!)
    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.042, 18, 84), charcoalMat);
    const ringMid = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.036, 16, 72), limeMat);
    const ringInner = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.028, 16, 64), sageMetalMat);
    ringOuter.rotation.x = Math.PI * 0.36;
    ringMid.rotation.y = Math.PI * 0.28;
    ringInner.rotation.x = -Math.PI * 0.26;
    sculpture.add(ringOuter, ringMid, ringInner);

    // 4. 11 Precision Orbital Modules (representing the 11 verified developer badges & modular builds)
    const satellitesGroup = new THREE.Group();
    const satellites: { mesh: THREE.Mesh; angle: number; radius: number; yOffset: number }[] = [];
    const satGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    const satSphereGeo = new THREE.OctahedronGeometry(0.12, 0);

    for (let i = 0; i < 11; i += 1) {
      const angle = (i / 11) * Math.PI * 2;
      const isAccent = i % 3 === 0;
      const mesh = new THREE.Mesh(
        isAccent ? satSphereGeo : satGeo,
        isAccent ? limeMat : i % 2 === 0 ? ceramicMat : charcoalMat,
      );
      const radius = 1.92 + (i % 2) * 0.18;
      const yOffset = Math.sin(angle * 2) * 0.36;
      mesh.position.set(Math.cos(angle) * radius, yOffset, Math.sin(angle) * radius);
      satellitesGroup.add(mesh);
      satellites.push({ mesh, angle, radius, yOffset });
    }
    sculpture.add(satellitesGroup);

    // Scroll & interactive pointer state
    let scrollTarget = 0;
    let scrollCurrent = 0;
    let pointerX = 0;
    let pointerY = 0;
    let dragRotY = 0;
    let dragRotX = 0;
    let isDragging = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let lastPhase = '';

    const readScrollProgress = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      scrollTarget = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };
    readScrollProgress();

    const handleScroll = () => {
      readScrollProgress();
    };

    const handleWindowPointerMove = (event: PointerEvent) => {
      pointerX = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerY = -(event.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
    };

    const handleCardPointerDown = (event: PointerEvent) => {
      isDragging = true;
      lastDragX = event.clientX;
      lastDragY = event.clientY;
      renderer.domElement.setPointerCapture?.(event.pointerId);
    };

    const handleCardPointerMove = (event: PointerEvent) => {
      if (!isDragging) return;
      const dx = event.clientX - lastDragX;
      const dy = event.clientY - lastDragY;
      lastDragX = event.clientX;
      lastDragY = event.clientY;
      dragRotY += dx * 0.011;
      dragRotX = Math.max(-0.85, Math.min(0.85, dragRotX + dy * 0.008));
    };

    const handleCardPointerUp = () => {
      isDragging = false;
    };

    const handleResize = () => {
      const nextW = Math.max(container.clientWidth, 1);
      const nextH = Math.max(container.clientHeight, 1);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    if (mode === 'ambient-desktop') {
      window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    } else {
      renderer.domElement.addEventListener('pointerdown', handleCardPointerDown);
      renderer.domElement.addEventListener('pointermove', handleCardPointerMove);
      renderer.domElement.addEventListener('pointerup', handleCardPointerUp);
      renderer.domElement.addEventListener('pointercancel', handleCardPointerUp);
    }

    let rafId = 0;
    let prevTheme = themeRef.current;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (themeRef.current !== prevTheme) {
        prevTheme = themeRef.current;
        applyThemeMaterials(prevTheme);
      }

      // Smooth damped scroll interpolation
      scrollCurrent += (scrollTarget - scrollCurrent) * (reducedMotion ? 1 : 0.075);
      const s = scrollCurrent;
      const activeFormation = formationRef.current;

      // Determine choreography weights (scroll-driven in 'auto', or explicit preset)
      let explodeAmt = 0;
      let orbitalAmt = 0;
      let constellationAmt = 0;

      if (activeFormation === 'exploded') {
        explodeAmt = 1;
        orbitalAmt = 0.25;
        constellationAmt = 0.25;
      } else if (activeFormation === 'orbital') {
        explodeAmt = 0.35;
        orbitalAmt = 1;
        constellationAmt = 0.7;
      } else if (activeFormation === 'assembled') {
        explodeAmt = 0.04;
        orbitalAmt = 0.1;
        constellationAmt = 0.1;
      } else {
        // Automatic scroll-linked storytelling across portfolio sections
        // Projects (0.14..0.38): Exploded CAD layers
        explodeAmt =
          smoothstep(0.08, 0.22, s) * (1 - smoothstep(0.38, 0.54, s)) +
          smoothstep(0.84, 0.96, s) * 0.2;
        // Skills (0.48..0.72): Precision Orbital AI Gyroscope
        orbitalAmt = smoothstep(0.42, 0.58, s) * (1 - smoothstep(0.76, 0.9, s));
        // Achievements (0.64..0.88): 11-Node Constellation expansion
        constellationAmt = smoothstep(0.62, 0.76, s) * (1 - smoothstep(0.9, 0.99, s));
      }

      // Update live phase badge cleanly without unnecessary React re-renders
      if (mode === 'interactive-card') {
        const nextPhase =
          activeFormation === 'exploded'
            ? 'Exploded CAD Layers'
            : activeFormation === 'orbital'
              ? 'Orbital AI Systems'
              : activeFormation === 'assembled'
                ? 'Assembled Core'
                : s < 0.15
                  ? '01 · Kinetic Core'
                  : s < 0.42
                    ? '02 · Exploded CAD'
                    : s < 0.65
                      ? '03 · Orbital AI'
                      : s < 0.86
                        ? '04 · 11-Node Orbit'
                        : '05 · Studio Focus';
        if (nextPhase !== lastPhase) {
          lastPhase = nextPhase;
          setPhaseLabel(nextPhase);
        }
      }

      // Apply CAD layer explosion & gentle torsion
      plates.forEach(({ mesh, baseY, index }) => {
        const spread = 1 + explodeAmt * 1.15;
        mesh.position.y = baseY * spread;
        mesh.rotation.y = (index - 1.5) * explodeAmt * 0.48;
        const scaleFlat = 1 - orbitalAmt * 0.34;
        mesh.scale.set(scaleFlat, 1, scaleFlat);
      });
      trimBarTop.position.y = 0.77 * (1 + explodeAmt * 1.15);
      trimBarBottom.position.y = -0.77 * (1 + explodeAmt * 1.15);

      // Inner faceted lime core pulse
      const coreScale = 0.85 + explodeAmt * 0.32 + orbitalAmt * 0.22;
      innerCore.scale.setScalar(coreScale);
      innerCore.rotation.y = elapsed * (reducedMotion ? 0 : 0.7) + s * Math.PI * 2;
      innerCore.rotation.x = elapsed * (reducedMotion ? 0 : 0.35);
      coreWireShell.rotation.y = -elapsed * (reducedMotion ? 0 : 0.25) - s * Math.PI;
      coreWireShell.scale.setScalar(1 + constellationAmt * 0.32);

      // Machined gimbal rings
      const spinMult = reducedMotion ? 0 : 1;
      ringOuter.rotation.x = Math.PI * 0.36 + s * Math.PI * 2.2 + orbitalAmt * 0.8;
      ringOuter.rotation.y = elapsed * 0.28 * spinMult + s * Math.PI * 1.4;
      ringOuter.scale.setScalar(1 + orbitalAmt * 0.16);

      ringMid.rotation.y = Math.PI * 0.28 - elapsed * 0.42 * spinMult - s * Math.PI * 2.6;
      ringMid.rotation.z = elapsed * 0.22 * spinMult + orbitalAmt * Math.PI * 0.45;
      ringMid.scale.setScalar(1 + orbitalAmt * 0.2);

      ringInner.rotation.x = -Math.PI * 0.26 + elapsed * 0.55 * spinMult + s * Math.PI * 3.1;
      ringInner.rotation.z = -s * Math.PI * 1.8;

      // 11 orbiting modular nodes expand cleanly for Achievements constellation
      satellitesGroup.rotation.y = elapsed * 0.24 * spinMult + s * Math.PI * 2.4;
      satellitesGroup.rotation.z = Math.sin(s * Math.PI * 2) * 0.32;
      satellites.forEach(({ mesh, angle, radius, yOffset }, idx) => {
        const dynamicRadius = radius * (1 + constellationAmt * 0.36 + explodeAmt * 0.1);
        const dynamicY = yOffset * (1 + constellationAmt * 1.2) + Math.sin(elapsed * 1.4 + idx) * 0.06 * spinMult;
        mesh.position.set(
          Math.cos(angle) * dynamicRadius,
          dynamicY,
          Math.sin(angle) * dynamicRadius,
        );
        mesh.rotation.x = elapsed * 0.6 * spinMult + idx;
        mesh.rotation.y = elapsed * 0.5 * spinMult;
      });

      if (mode === 'ambient-desktop') {
        // Stay hidden at scroll top (where Hero's interactive 3D stage is featured) and fade in smoothly on scroll
        const ambientOpacity = smoothstep(0.03, 0.11, s) * 0.78;
        container.style.opacity = ambientOpacity.toFixed(3);

        // Glide gracefully across open horizontal viewport margins so text cards stay unobstructed
        const laneX =
          lerp(2.55, -2.55, smoothstep(0.06, 0.24, s)) +
          lerp(0, 5.1, smoothstep(0.32, 0.5, s)) +
          lerp(0, -5.0, smoothstep(0.56, 0.74, s)) +
          lerp(0, 4.95, smoothstep(0.8, 0.96, s));
        const bobY = Math.sin(elapsed * 0.9 * spinMult) * 0.16 + (0.5 - s) * 0.4;

        sculpture.position.set(laneX, bobY, -0.8);
        sculpture.rotation.y = s * Math.PI * 3.4 + elapsed * 0.18 * spinMult + pointerX * 0.32;
        sculpture.rotation.x = 0.22 + Math.sin(s * Math.PI * 2) * 0.25 + pointerY * 0.22;
        sculpture.scale.setScalar(0.84);
      } else {
        // Centered crisp interactive card sculpture with touch/mouse drag rotation
        const bobY = Math.sin(elapsed * 1.2 * spinMult) * 0.08;
        sculpture.position.set(0, bobY, 0);
        sculpture.rotation.y = dragRotY + s * Math.PI * 2.8 + elapsed * 0.32 * spinMult;
        sculpture.rotation.x = 0.26 + dragRotX + Math.sin(s * Math.PI * 2) * 0.18;
        sculpture.scale.setScalar(0.86);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (mode === 'ambient-desktop') {
        window.removeEventListener('pointermove', handleWindowPointerMove);
      } else {
        renderer.domElement.removeEventListener('pointerdown', handleCardPointerDown);
        renderer.domElement.removeEventListener('pointermove', handleCardPointerMove);
        renderer.domElement.removeEventListener('pointerup', handleCardPointerUp);
        renderer.domElement.removeEventListener('pointercancel', handleCardPointerUp);
      }
      sculpture.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
      ceramicMat.dispose();
      charcoalMat.dispose();
      sageMetalMat.dispose();
      limeMat.dispose();
      wireMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode]);

  if (mode === 'ambient-desktop') {
    return (
      <div
        ref={hostRef}
        className="pf-scroll-3d-ambient"
        aria-hidden="true"
      />
    );
  }

  return (
    <div className="pf-scroll-3d-card-host">
      <div
        ref={hostRef}
        className="pf-scroll-3d-card-canvas"
        aria-label="Interactive 3D kinetic sculpture — drag to rotate"
      />
      <span className="pf-scroll-3d-phase" aria-live="polite">
        {phaseLabel}
      </span>
    </div>
  );
}
