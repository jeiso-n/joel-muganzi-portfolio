import * as THREE from 'three';

export const HOLOGRAM_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vLocalPos;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float breath = sin(pos.y * 5.2 - uTime * 2.1) * 0.009 + cos(pos.x * 4.4 + uTime * 1.5) * 0.004;
    pos += normal * breath;
    vElevation = pos.y;
    vLocalPos = pos;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const HOLOGRAM_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorPrimary;
  uniform vec3 uColorSecondary;
  uniform float uHover;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vLocalPos;

  void main() {
    vec3 normalDir = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float ndotv = abs(dot(normalDir, viewDir));

    // Crisp Fresnel rim glow for architectural optical glass/hologram feel
    float fresnel = pow(1.0 - ndotv, 2.35);
    float innerRim = pow(1.0 - ndotv, 1.35);

    // Fine dual-frequency architectural scanlines + rising telemetry sweep
    float fineScan = smoothstep(0.45, 0.96, sin(vElevation * 62.0 - uTime * 3.8) * 0.5 + 0.5);
    float sweepBand = smoothstep(0.86, 1.0, sin(vElevation * 4.5 - uTime * 1.65) * 0.5 + 0.5);
    float facetShimmer = 0.5 + 0.5 * sin(vLocalPos.x * 16.0 + vLocalPos.z * 16.0 + uTime * 1.9);

    // Blend sage-teal core into warm champagne-gold rim and upper elevation
    float elevFactor = clamp(vElevation * 0.85 + 0.52, 0.0, 1.0);
    vec3 coreTint = mix(uColorPrimary, uColorSecondary, elevFactor * 0.65 + fresnel * 0.55);
    vec3 champagneRim = mix(uColorSecondary, vec3(0.95, 0.79, 0.54), 0.55);
    vec3 color = mix(coreTint, champagneRim, fresnel * (0.68 + uHover * 0.2));

    // Calibrated luminance: clean translucent core, selective bloom on grazing rim & hover
    float energy =
      0.72 +
      fresnel * 0.62 +
      fineScan * 0.14 +
      sweepBand * 0.24 +
      facetShimmer * 0.06 +
      uHover * 0.42;

    float alpha = clamp(
      0.13 + innerRim * 0.26 + fresnel * 0.62 + fineScan * 0.09 + sweepBand * 0.12 + uHover * 0.16,
      0.0,
      0.92
    );

    gl_FragColor = vec4(color * energy, alpha);
  }
`;

export const STEAM_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float heightMask = smoothstep(0.0, 1.0, uv.y);

    // Organic rising curl with subtle ribbon expansion
    float swayX =
      sin(uv.y * 5.8 - uTime * 1.45) * 0.032 * heightMask +
      sin(uv.y * 11.2 - uTime * 2.15) * 0.011 * heightMask;
    float swayZ =
      cos(uv.y * 4.6 - uTime * 1.18) * 0.024 * heightMask +
      sin(uv.y * 8.4 - uTime * 1.75) * 0.008 * heightMask;

    pos.x *= 1.0 + heightMask * 0.38;
    pos.x += swayX;
    pos.z += swayZ;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const STEAM_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    // Smooth horizontal and vertical envelope to eliminate any plane edges
    float edgeFade = smoothstep(0.0, 0.36, vUv.x) * smoothstep(1.0, 0.64, vUv.x);
    float bottomFade = smoothstep(0.0, 0.18, vUv.y);
    float topFade = smoothstep(1.0, 0.22, vUv.y);
    float verticalFade = bottomFade * topFade;

    // Multi-layered curling steam wisps
    float xCentered = (vUv.x - 0.5) * 2.0;
    float ribbonA = sin(vUv.y * 9.5 - uTime * 1.85 + sin(xCentered * 3.2 + uTime * 0.65) * 1.4) * 0.5 + 0.5;
    float ribbonB = sin(vUv.y * 14.0 - uTime * 2.45 - cos(xCentered * 4.5 - uTime * 0.85) * 1.2) * 0.5 + 0.5;
    float curl = exp(-pow(xCentered - sin(vUv.y * 6.0 - uTime * 1.4) * 0.28, 2.0) * 3.8);

    float wispDensity = (ribbonA * 0.55 + ribbonB * 0.45) * (0.45 + curl * 0.65);
    float alpha = edgeFade * verticalFade * (0.04 + wispDensity * 0.19);

    vec3 warmIvory = mix(vec3(0.96, 0.90, 0.81), vec3(0.95, 0.93, 0.89), vUv.y);
    gl_FragColor = vec4(warmIvory, alpha);
  }
`;

export const WINDOW_BEAM_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const WINDOW_BEAM_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorTop;
  uniform vec3 uColorBottom;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    // Soft lateral beam edges so shaft blends naturally into interior air
    float horizontalFade = smoothstep(0.0, 0.26, vUv.x) * smoothstep(1.0, 0.74, vUv.x);

    // Strongest near upper window pane, smoothly decaying toward floor
    float topEntry = smoothstep(1.0, 0.88, vUv.y);
    float verticalDecay = pow(clamp(vUv.y, 0.0, 1.0), 1.45);
    float verticalFade = topEntry * verticalDecay;

    // Subtle mullion-filtered ray striations and gentle dust shimmer
    float rays = 0.82 + 0.18 * sin(vUv.x * 18.8495 + 0.6);
    float shimmer = 0.92 + 0.08 * sin(vUv.y * 9.0 - uTime * 0.55 + vUv.x * 5.0);

    vec3 beamColor = mix(uColorBottom, uColorTop, pow(clamp(vUv.y, 0.0, 1.0), 0.7));
    float alpha = horizontalFade * verticalFade * rays * shimmer * uOpacity;

    gl_FragColor = vec4(beamColor, alpha);
  }
`;

export const STAGE_GLOW_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const STAGE_GLOW_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorInner;
  uniform vec3 uColorMid;
  uniform vec3 uColorOuter;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    // Centered radial coordinates with subtle architectural aspect proportion
    vec2 centered = (vUv - 0.5) * 2.0;
    vec2 shaped = vec2(centered.x * 0.94, centered.y * 1.08);
    float dist = length(shaped);

    // Smooth radial light-pool falloff with a subtle warm perimeter aura beneath platform
    float corePool = exp(-dist * dist * 3.1);
    float rimHalo = exp(-pow((dist - 0.52) * 4.2, 2.0)) * 0.32;
    float outerFade = 1.0 - smoothstep(0.55, 0.98, dist);

    vec3 warmGradient = mix(uColorInner, uColorMid, smoothstep(0.12, 0.62, dist));
    vec3 finalColor = mix(warmGradient, uColorOuter, smoothstep(0.58, 0.96, dist));

    float alpha = clamp((corePool * 0.72 + rimHalo) * outerFade * uIntensity, 0.0, 0.65);
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function createHologramMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: HOLOGRAM_VERTEX_SHADER,
    fragmentShader: HOLOGRAM_FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uColorPrimary: { value: new THREE.Color('#5EEAD4') },
      uColorSecondary: { value: new THREE.Color('#E8B86D') },
      uHover: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

export function createSteamMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: STEAM_VERTEX_SHADER,
    fragmentShader: STEAM_FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export function createWindowBeamMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: WINDOW_BEAM_VERTEX_SHADER,
    fragmentShader: WINDOW_BEAM_FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uColorTop: { value: new THREE.Color('#F3C484') },
      uColorBottom: { value: new THREE.Color('#E8B86D') },
      uOpacity: { value: 0.14 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

export function createStageGlowMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: STAGE_GLOW_VERTEX_SHADER,
    fragmentShader: STAGE_GLOW_FRAGMENT_SHADER,
    uniforms: {
      uColorInner: { value: new THREE.Color('#E8B86D') },
      uColorMid: { value: new THREE.Color('#3D2B1D') },
      uColorOuter: { value: new THREE.Color('#080A0F') },
      uIntensity: { value: 0.36 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}
