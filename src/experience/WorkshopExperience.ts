import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import gsap from 'gsap';
import { INTERACTIVE_STATION_ORDER, PROJECTS, STATIONS } from '../data/portfolio';
import type { HotspotProjection, MonitorDisplayPayload, StationId } from '../types/workshop';
import { SoundEngine } from './soundEngine';
import { buildWorkshopWorld, type WorkshopWorldHandles } from './workshopWorld';

export interface ExperienceCallbacks {
  onReady: () => void;
  onStationSelect: (station: StationId) => void;
  onStationHover: (station: Exclude<StationId, 'overview'> | null) => void;
  onHotspotsUpdate: (projections: HotspotProjection[]) => void;
  onYouTubeSignClick?: () => void;
}

export function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

const INTRO_CAMERA_POS = { x: 10.2, y: 6.8, z: 10.6 } as const;
const MAX_PARALLAX_RAD = 0.022;

export class WorkshopExperience {
  private readonly container: HTMLElement;
  private readonly callbacks: ExperienceCallbacks;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly controls: OrbitControls;
  private readonly world: WorkshopWorldHandles;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2(-10, -10);
  private readonly clock = new THREE.Clock();
  private readonly sound: SoundEngine;
  private readonly reducedMotion: boolean;

  private envRT: THREE.WebGLRenderTarget | null = null;
  private composer: EffectComposer | null = null;
  private renderPass: RenderPass | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private outputPass: OutputPass | null = null;

  private rafId = 0;
  private activeStation: StationId = 'overview';
  private hoveredStation: Exclude<StationId, 'overview'> | null = null;
  private isTransitioning = false;
  private hasEntered = false;
  private isPointerDown = false;
  private parallaxPointerX = 0;
  private pointerDownPos = { x: 0, y: 0 };
  private isDisposed = false;
  private readonly lookTarget = new THREE.Vector3(...STATIONS.overview.cameraTarget);
  private readonly tempProjection = new THREE.Vector3();

  private readonly anchorVectors: Record<Exclude<StationId, 'overview'>, THREE.Vector3> = {
    projects: new THREE.Vector3(...(STATIONS.projects.hotspotAnchor ?? [0, 2, -1])),
    about: new THREE.Vector3(...(STATIONS.about.hotspotAnchor ?? [-2, 1.5, 0])),
    tech: new THREE.Vector3(...(STATIONS.tech.hotspotAnchor ?? [2.5, 2.2, -1.5])),
    youtube: new THREE.Vector3(...(STATIONS.youtube.hotspotAnchor ?? [-3.48, 3.05, 2.12])),
    contact: new THREE.Vector3(...(STATIONS.contact.hotspotAnchor ?? [2.5, 1.8, 1.2])),
  };

  constructor(container: HTMLElement, sound: SoundEngine, callbacks: ExperienceCallbacks) {
    this.container = container;
    this.sound = sound;
    this.callbacks = callbacks;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    // Warm Luxury Dark Architectural Atelier atmosphere
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#080A0F');
    this.scene.fog = new THREE.FogExp2('#080A0F', 0.028);

    // Architectural 40deg FOV camera — cleaner perspective, minimal wide-angle distortion
    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.2, 65);
    this.camera.position.set(INTRO_CAMERA_POS.x, INTRO_CAMERA_POS.y, INTRO_CAMERA_POS.z);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // Physically-based environment lighting (PMREM + RoomEnvironment IBL)
    this.initEnvironmentIBL();

    // Silky damped studio orbit controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.enablePan = false;
    this.controls.rotateSpeed = 0.65;
    this.controls.zoomSpeed = 0.75;
    this.controls.minDistance = 4.4;
    this.controls.maxDistance = 14.5;
    this.controls.minPolarAngle = Math.PI * 0.14;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.minAzimuthAngle = -Math.PI * 0.26;
    this.controls.maxAzimuthAngle = Math.PI * 0.62;
    this.controls.target.set(...STATIONS.overview.cameraTarget);
    this.controls.enabled = false;

    this.world = buildWorkshopWorld(PROJECTS[0]);
    this.scene.add(this.world.root);

    // Selective architectural bloom post-processing with safe direct-render fallback
    this.initPostProcessing(width, height, pixelRatio);

    this.bindEvents();
    this.animate();
    this.callbacks.onReady();
  }

  private initEnvironmentIBL(): void {
    try {
      const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
      const roomEnvironment = new RoomEnvironment();
      this.envRT = pmremGenerator.fromScene(roomEnvironment, 0.04);
      this.scene.environment = this.envRT.texture;
      this.scene.environmentIntensity = 0.58;
      roomEnvironment.dispose();
      pmremGenerator.dispose();
    } catch {
      this.envRT = null;
      this.scene.environment = null;
    }
  }

  private initPostProcessing(width: number, height: number, pixelRatio: number): void {
    try {
      const supportsFloatMSAA =
        this.renderer.capabilities.isWebGL2 &&
        this.renderer.extensions.has('EXT_color_buffer_float') &&
        this.renderer.capabilities.maxSamples >= 4;

      const renderTarget = new THREE.WebGLRenderTarget(width, height, {
        type: THREE.HalfFloatType,
        samples: supportsFloatMSAA ? 4 : 0,
      });

      const composer = new EffectComposer(this.renderer, renderTarget);
      const renderPass = new RenderPass(this.scene, this.camera);
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.24,
        0.42,
        0.88,
      );
      const outputPass = new OutputPass();

      composer.addPass(renderPass);
      composer.addPass(bloomPass);
      composer.addPass(outputPass);
      composer.setPixelRatio(pixelRatio);
      composer.setSize(width, height);

      this.composer = composer;
      this.renderPass = renderPass;
      this.bloomPass = bloomPass;
      this.outputPass = outputPass;
    } catch {
      this.disposePostProcessing();
    }
  }

  private disposePostProcessing(): void {
    this.renderPass?.dispose();
    this.bloomPass?.dispose();
    this.outputPass?.dispose();
    this.composer?.dispose();
    this.renderPass = null;
    this.bloomPass = null;
    this.outputPass = null;
    this.composer = null;
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointerup', this.handleWindowPointerUp);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.addEventListener('pointerleave', this.handlePointerLeave);
  }

  private handleResize = (): void => {
    if (this.isDisposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(pixelRatio);

    if (this.composer) {
      this.composer.setPixelRatio(pixelRatio);
      this.composer.setSize(width, height);
    }
  };

  private updateNormalizedPointer(event: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private pickObject(): { stationId: Exclude<StationId, 'overview'>; action?: string } | null {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.world.interactiveMeshes, false);
    if (hits.length === 0) return null;
    const stationId = hits[0].object.userData.stationId as Exclude<StationId, 'overview'> | undefined;
    if (!stationId) return null;
    const action = hits[0].object.userData.action as string | undefined;
    return { stationId, action };
  }

  private handlePointerMove = (event: PointerEvent): void => {
    this.updateNormalizedPointer(event);
    this.parallaxPointerX = THREE.MathUtils.clamp(this.pointer.x, -1, 1);

    if (!this.hasEntered || this.isTransitioning) return;
    const hit = this.pickObject()?.stationId ?? null;
    if (hit !== this.hoveredStation) {
      this.hoveredStation = hit;
      this.renderer.domElement.style.cursor = hit ? 'pointer' : this.isPointerDown ? 'grabbing' : 'grab';
      if (hit) {
        this.sound.playHover();
      }
      this.callbacks.onStationHover(hit);
    }
  };

  private handlePointerDown = (event: PointerEvent): void => {
    this.isPointerDown = true;
    this.pointerDownPos = { x: event.clientX, y: event.clientY };
    if (this.hasEntered && !this.hoveredStation) {
      this.renderer.domElement.style.cursor = 'grabbing';
    }
  };

  private handleWindowPointerUp = (): void => {
    this.isPointerDown = false;
  };

  private handlePointerUp = (event: PointerEvent): void => {
    this.isPointerDown = false;
    if (!this.hasEntered) return;
    this.renderer.domElement.style.cursor = this.hoveredStation ? 'pointer' : 'grab';
    const dist = Math.hypot(
      event.clientX - this.pointerDownPos.x,
      event.clientY - this.pointerDownPos.y,
    );
    // Ignore drag-to-orbit gestures (>7px)
    if (dist > 7 || this.isTransitioning) return;

    this.updateNormalizedPointer(event);
    const picked = this.pickObject();
    if (picked) {
      this.sound.playSelect();
      if (picked.action === 'open-youtube-channel') {
        this.callbacks.onYouTubeSignClick?.();
      }
      this.callbacks.onStationSelect(picked.stationId);
    }
  };

  private handlePointerLeave = (): void => {
    this.parallaxPointerX = 0;
    if (this.hoveredStation !== null) {
      this.hoveredStation = null;
      this.callbacks.onStationHover(null);
    }
    this.renderer.domElement.style.cursor = 'default';
  };

  public enterWorkshop(skipAnimation = false): void {
    this.hasEntered = true;
    const duration = skipAnimation || this.reducedMotion ? 0.05 : 1.75;
    this.flyToStation('overview', duration);
  }

  public setMonitorContent(payload: MonitorDisplayPayload): void {
    this.world.monitorDisplay.setDisplayContent(payload);
  }

  public setExternalHover(station: Exclude<StationId, 'overview'> | null): void {
    this.hoveredStation = station;
  }

  public flyToStation(stationId: StationId, customDuration?: number): void {
    const config = STATIONS[stationId];
    this.activeStation = stationId;
    this.isTransitioning = true;
    this.controls.enabled = false;

    const isPortrait = this.container.clientWidth < 840;
    const pos = new THREE.Vector3(...config.cameraPosition);
    const target = new THREE.Vector3(...config.cameraTarget);

    // Pull camera back slightly on narrower viewports so the full station fits comfortably
    if (isPortrait) {
      const pullFactor = stationId === 'overview' ? 1.42 : 1.26;
      const offset = pos.clone().sub(target).multiplyScalar(pullFactor);
      pos.copy(target).add(offset);
    } else if (stationId === 'overview') {
      // Gently offset overview framing so the 3D studio balances beside the bottom-left welcome card
      target.x -= 0.42;
      target.z += 0.22;
    } else {
      // Shift look target slightly right on desktop so the focused 3D object frames neatly left of the editorial drawer
      target.x += 0.52;
    }

    const duration = customDuration ?? (this.reducedMotion ? 0.05 : 1.2);
    if (duration > 0.2) {
      this.sound.playWhoosh();
    }

    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);
    gsap.killTweensOf(this.lookTarget);

    this.lookTarget.copy(this.controls.target);

    gsap.to(this.camera.position, {
      x: pos.x,
      y: pos.y,
      z: pos.z,
      duration,
      ease: 'power3.inOut',
    });

    gsap.to(this.lookTarget, {
      x: target.x,
      y: target.y,
      z: target.z,
      duration,
      ease: 'power3.inOut',
      onUpdate: () => {
        this.controls.target.copy(this.lookTarget);
      },
      onComplete: () => {
        this.controls.target.copy(target);
        this.isTransitioning = false;
        this.controls.enabled = stationId === 'overview';
      },
    });
  }

  private projectHotspots(): void {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width === 0 || height === 0) return;

    const projections: HotspotProjection[] = INTERACTIVE_STATION_ORDER.map((id) => {
      this.tempProjection.copy(this.anchorVectors[id]);
      this.world.root.localToWorld(this.tempProjection);
      this.tempProjection.project(this.camera);

      const visible =
        this.tempProjection.z > -1 &&
        this.tempProjection.z < 1 &&
        this.tempProjection.x >= -1.05 &&
        this.tempProjection.x <= 1.05 &&
        this.tempProjection.y >= -1.05 &&
        this.tempProjection.y <= 1.05;

      return {
        id,
        x: (this.tempProjection.x * 0.5 + 0.5) * width,
        y: (-this.tempProjection.y * 0.5 + 0.5) * height,
        visible,
      };
    });

    this.callbacks.onHotspotsUpdate(projections);
  }

  private renderFrame(): void {
    if (this.composer) {
      try {
        this.composer.render();
        return;
      } catch {
        // Fallback cleanly to direct WebGL rendering if composer fails at runtime
        this.disposePostProcessing();
      }
    }
    this.renderer.render(this.scene, this.camera);
  }

  private animate = (): void => {
    if (this.isDisposed) return;
    this.rafId = window.requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Gentle orbital breathing before intro completes
    if (!this.hasEntered && !this.reducedMotion) {
      const overviewTarget = STATIONS.overview.cameraTarget;
      this.camera.position.x = INTRO_CAMERA_POS.x + Math.sin(elapsed * 0.22) * 0.65;
      this.camera.position.y = INTRO_CAMERA_POS.y + Math.sin(elapsed * 0.16) * 0.12;
      this.camera.position.z = INTRO_CAMERA_POS.z + Math.cos(elapsed * 0.22) * 0.65;
      this.camera.lookAt(overviewTarget[0], overviewTarget[1], overviewTarget[2]);
    } else if (this.controls.enabled) {
      this.controls.update();
    } else {
      this.camera.lookAt(this.lookTarget);
    }

    // Subtle responsive pointer parallax on the studio root in overview mode
    const allowParallax =
      this.hasEntered &&
      this.activeStation === 'overview' &&
      !this.isTransitioning &&
      !this.isPointerDown &&
      !this.reducedMotion;
    const targetRootRotY = allowParallax ? this.parallaxPointerX * MAX_PARALLAX_RAD : 0;
    const lerpSpeed = allowParallax ? 3.4 : 5.2;
    this.world.root.rotation.y +=
      (targetRootRotY - this.world.root.rotation.y) * Math.min(1, delta * lerpSpeed);

    this.world.update(elapsed, delta, this.hoveredStation);
    this.renderFrame();

    if (this.hasEntered && this.activeStation === 'overview') {
      this.projectHotspots();
    }
  };

  public dispose(): void {
    this.isDisposed = true;
    window.cancelAnimationFrame(this.rafId);
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);
    gsap.killTweensOf(this.lookTarget);

    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointerup', this.handleWindowPointerUp);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointerleave', this.handlePointerLeave);

    this.disposePostProcessing();
    this.scene.environment = null;
    this.envRT?.dispose();
    this.envRT = null;

    this.controls.dispose();
    this.world.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
