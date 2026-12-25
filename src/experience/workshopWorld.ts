import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { ProjectRecord, StationId } from '../types/workshop';
import {
  createHologramMaterial,
  createStageGlowMaterial,
  createSteamMaterial,
  createWindowBeamMaterial,
} from './shaders';
import {
  DynamicCommsDisplay,
  DynamicMonitorDisplay,
  createBadgeGalleryTexture,
  createNotebookTexture,
  createPlaqueTexture,
  createRugTexture,
  createSideCodeTexture,
  createSkylineWindowTexture,
  createTerrazzoTexture,
  createWallPlasterTexture,
  createWalnutTexture,
  createYouTubeSignLabelTexture,
} from './textures';

export interface WorkshopWorldHandles {
  root: THREE.Group;
  interactiveMeshes: THREE.Object3D[];
  stationGroups: Record<Exclude<StationId, 'overview'>, THREE.Group>;
  monitorDisplay: DynamicMonitorDisplay;
  commsDisplay: DynamicCommsDisplay;
  update: (elapsed: number, delta: number, hoveredStation: Exclude<StationId, 'overview'> | null) => void;
  dispose: () => void;
}

function tagInteractive(
  object: THREE.Object3D,
  stationId: Exclude<StationId, 'overview'>,
  collector: THREE.Object3D[],
  extraAction?: string,
): void {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh && !child.userData.nonInteractive) {
      child.userData.stationId = stationId;
      if (extraAction) {
        child.userData.action = extraAction;
      }
      collector.push(child);
    }
  });
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const r = Math.min(radius, width * 0.5, height * 0.5);
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

/**
 * Seamless rounded-rectangle perimeter ring with inner hole (zero boxy corner joints).
 */
function createRoundedRectRingShape(
  outerW: number,
  outerH: number,
  outerR: number,
  thickness: number,
): THREE.Shape {
  const outer = createRoundedRectShape(outerW, outerH, outerR);
  const iw = outerW - thickness * 2;
  const ih = outerH - thickness * 2;
  const ir = Math.max(0.008, outerR - thickness);
  const ix = -iw / 2;
  const iy = -ih / 2;

  // Clockwise inner path for clean hole triangulation
  const hole = new THREE.Path();
  hole.moveTo(ix + ir, iy);
  hole.quadraticCurveTo(ix, iy, ix, iy + ir);
  hole.lineTo(ix, iy + ih - ir);
  hole.quadraticCurveTo(ix, iy + ih, ix + ir, iy + ih);
  hole.lineTo(ix + iw - ir, iy + ih);
  hole.quadraticCurveTo(ix + iw, iy + ih, ix + iw, iy + ih - ir);
  hole.lineTo(ix + iw, iy + ir);
  hole.quadraticCurveTo(ix + iw, iy, ix + iw - ir, iy);
  hole.lineTo(ix + ir, iy);
  outer.holes.push(hole);
  return outer;
}

/**
 * Curved C-arc cross-section for molded bentwood & upholstered chair backrest shells.
 */
function createCurvedArcShape(
  innerRadius: number,
  outerRadius: number,
  halfAngle: number,
  segments = 24,
): THREE.Shape {
  // Negative Y maps to +Z (chair rear) after rotation.x = -Math.PI / 2
  const shape = new THREE.Shape();
  for (let i = 0; i <= segments; i += 1) {
    const a = -halfAngle + (i / segments) * (halfAngle * 2);
    const x = Math.sin(a) * outerRadius;
    const y = -Math.cos(a) * outerRadius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = segments; i >= 0; i -= 1) {
    const a = -halfAngle + (i / segments) * (halfAngle * 2);
    const x = Math.sin(a) * innerRadius;
    const y = -Math.cos(a) * innerRadius;
    shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/**
 * Normalizes ExtrudeGeometry UVs from world units to balanced [0..1] scale so
 * repeating stone/wood textures tile crisply without stretching.
 */
function normalizeExtrudeUVs(
  geometry: THREE.BufferGeometry,
  scaleU: number,
  scaleV = scaleU,
): void {
  const uv = geometry.getAttribute('uv');
  if (!uv) return;
  for (let i = 0; i < uv.count; i += 1) {
    uv.setXY(i, uv.getX(i) / scaleU + 0.5, uv.getY(i) / scaleV + 0.5);
  }
  uv.needsUpdate = true;
}

/**
 * Sculpted multi-segment curved broad botanical leaf with natural teardrop silhouette,
 * arched rib, tip droop, and subtle V-midrib fold.
 */
function createOrganicLeafGeometry(
  length: number,
  width: number,
  arch: number,
  fold: number,
): THREE.BufferGeometry {
  const segU = 8;
  const segV = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv += 1) {
    const v = iv / segV;
    const silhouette =
      Math.sin(Math.pow(v, 0.72) * Math.PI) * (1 + 0.16 * Math.sin(v * Math.PI * 2));
    const yArch = Math.sin(v * Math.PI * 0.84) * arch - Math.pow(v, 2.35) * (arch * 0.58);
    const z = v * length;

    for (let iu = 0; iu <= segU; iu += 1) {
      const uNorm = iu / segU;
      const u = (uNorm - 0.5) * 2;
      const absU = Math.abs(u);
      const x = u * (width * 0.5) * silhouette;
      const yFold =
        absU * fold * silhouette - Math.pow(absU, 2.3) * (fold * 0.3) * silhouette;

      positions.push(x, yArch + yFold, z);
      uvs.push(uNorm, v);
    }
  }

  const rowStride = segU + 1;
  for (let iv = 0; iv < segV; iv += 1) {
    for (let iu = 0; iu < segU; iu += 1) {
      const a = iv * rowStride + iu;
      const b = a + 1;
      const c = a + rowStride;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a sculptural stoneware ceramic planter with brass pedestal foot,
 * TubeGeometry arched stems, and layered organic curved botanical foliage.
 */
function createSculpturalPlanter(
  brassMat: THREE.Material,
  scale: number,
  seed: number,
): THREE.Group {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  // Recessed satin-brass pedestal ring foot
  const foot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.21, 0.044, 24),
    brassMat,
  );
  foot.position.y = 0.022;
  foot.castShadow = true;
  foot.receiveShadow = true;
  group.add(foot);

  // Sculpted stoneware ceramic planter vessel via LatheGeometry
  const potPoints = [
    new THREE.Vector2(0.0, 0.04),
    new THREE.Vector2(0.195, 0.04),
    new THREE.Vector2(0.255, 0.13),
    new THREE.Vector2(0.305, 0.28),
    new THREE.Vector2(0.302, 0.44),
    new THREE.Vector2(0.282, 0.54),
    new THREE.Vector2(0.268, 0.555),
    new THREE.Vector2(0.244, 0.555),
    new THREE.Vector2(0.238, 0.49),
  ];
  const potMat = new THREE.MeshStandardMaterial({
    color: '#222833',
    roughness: 0.66,
    metalness: 0.08,
  });
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potPoints, 28), potMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  // Subtle brass collar inlay near planter shoulder
  const shoulderRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.296, 0.0055, 8, 32),
    brassMat,
  );
  shoulderRing.rotation.x = Math.PI / 2;
  shoulderRing.position.y = 0.47;
  group.add(shoulderRing);

  // Dark rich botanical soil mound
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.242, 0.242, 0.04, 20),
    new THREE.MeshStandardMaterial({ color: '#181411', roughness: 0.96, metalness: 0.02 }),
  );
  soil.position.y = 0.505;
  group.add(soil);

  const stemMat = new THREE.MeshStandardMaterial({
    color: '#214533',
    roughness: 0.68,
    metalness: 0.02,
  });
  const leafDeepMat = new THREE.MeshStandardMaterial({
    color: '#1f4c38',
    roughness: 0.44,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const leafFreshMat = new THREE.MeshStandardMaterial({
    color: '#2d664a',
    roughness: 0.38,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  const leafGeoLarge = createOrganicLeafGeometry(0.46, 0.24, 0.11, 0.036);
  const leafGeoMedium = createOrganicLeafGeometry(0.36, 0.19, 0.085, 0.028);

  const stemCount = 9;
  for (let i = 0; i < stemCount; i += 1) {
    const tier = i % 3; // 0 = tall inner, 1 = mid canopy, 2 = lower sweeping frond
    const angle = (i / stemCount) * Math.PI * 2 + seed * 0.72 + tier * 0.26;
    const height = tier === 0 ? 0.68 : tier === 1 ? 0.52 : 0.37;
    const reach = tier === 0 ? 0.19 : tier === 1 ? 0.30 : 0.36;
    const baseR = 0.05 + (i % 2) * 0.035;

    const p0 = new THREE.Vector3(Math.cos(angle) * baseR, 0.50, Math.sin(angle) * baseR);
    const p1 = new THREE.Vector3(
      Math.cos(angle) * (baseR + reach * 0.42),
      0.50 + height * 0.62,
      Math.sin(angle) * (baseR + reach * 0.42),
    );
    const p2 = new THREE.Vector3(
      Math.cos(angle) * reach,
      0.50 + height,
      Math.sin(angle) * reach,
    );

    const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
    const stemMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 10, tier === 0 ? 0.012 : 0.01, 6, false),
      stemMat,
    );
    stemMesh.castShadow = true;
    group.add(stemMesh);

    // Orient organic curved leaf naturally outward from stem tip
    const leafPivot = new THREE.Group();
    leafPivot.position.copy(p2);
    leafPivot.rotation.y = Math.atan2(Math.cos(angle), Math.sin(angle));

    const leafMesh = new THREE.Mesh(
      tier === 2 ? leafGeoMedium : leafGeoLarge,
      tier === 0 ? leafFreshMat : leafDeepMat,
    );
    leafMesh.rotation.x = tier === 0 ? -0.18 : tier === 1 ? 0.08 : 0.24;
    leafMesh.rotation.z = ((i % 2 === 0 ? 1 : -1) * 0.14);
    leafMesh.castShadow = true;
    leafMesh.receiveShadow = true;
    leafPivot.add(leafMesh);
    group.add(leafPivot);
  }

  return group;
}

export function buildWorkshopWorld(initialProject: ProjectRecord): WorkshopWorldHandles {
  const root = new THREE.Group();
  const interactiveMeshes: THREE.Object3D[] = [];
  const disposableTextures: THREE.Texture[] = [];

  // Procedural textures
  const walnutTex = createWalnutTexture();
  const terrazzoTex = createTerrazzoTexture();
  const wallPlasterTex = createWallPlasterTexture();
  const rugTex = createRugTexture();
  const notebookTex = createNotebookTexture();
  const skylineTex = createSkylineWindowTexture();
  const plaqueTex = createPlaqueTexture();
  const sideCodeTex = createSideCodeTexture();
  const youtubeLabelTex = createYouTubeSignLabelTexture();
  const badgeGalleryTex = createBadgeGalleryTexture();

  disposableTextures.push(
    walnutTex,
    terrazzoTex,
    wallPlasterTex,
    rugTex,
    notebookTex,
    skylineTex,
    plaqueTex,
    sideCodeTex,
    youtubeLabelTex,
    badgeGalleryTex,
  );

  const monitorDisplay = new DynamicMonitorDisplay(initialProject);
  const commsDisplay = new DynamicCommsDisplay();

  // ==================== SHARED PBR PALETTE ====================
  // Calibrated for RoomEnvironment (0.58) + ACES Filmic + Selective Bloom (threshold 0.88)
  const floorMat = new THREE.MeshStandardMaterial({
    map: terrazzoTex,
    roughness: 0.34,
    metalness: 0.14,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallPlasterTex,
    color: '#ffffff',
    roughness: 0.86,
    metalness: 0.04,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.44,
    metalness: 0.06,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#181e28',
    roughness: 0.34,
    metalness: 0.78,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#202836',
    roughness: 0.42,
    metalness: 0.62,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d9a15b',
    roughness: 0.24,
    metalness: 0.88,
  });
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: '#11151d',
    roughness: 0.9,
    metalness: 0.04,
  });
  const upholsteryMat = new THREE.MeshStandardMaterial({
    color: '#1e2430',
    roughness: 0.84,
    metalness: 0.05,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#eef5ff',
    transparent: true,
    opacity: 0.12,
    roughness: 0.07,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  });

  // Calibrated luminaire & emissive accent materials
  const amberIndicatorBaseMat = new THREE.MeshStandardMaterial({
    color: '#f2b872',
    emissive: new THREE.Color('#f0a858'),
    emissiveIntensity: 1.05,
    roughness: 0.25,
    metalness: 0.1,
  });
  const emeraldIndicatorBaseMat = new THREE.MeshStandardMaterial({
    color: '#5eead4',
    emissive: new THREE.Color('#38d9a9'),
    emissiveIntensity: 1.15,
    roughness: 0.25,
    metalness: 0.1,
  });

  const sharedBaseMaterials: THREE.Material[] = [
    floorMat,
    wallMat,
    walnutMat,
    darkMetalMat,
    trimMat,
    brassMat,
    obsidianMat,
    upholsteryMat,
    glassMat,
    amberIndicatorBaseMat,
    emeraldIndicatorBaseMat,
  ];

  // ==================== 1. ARCHITECTURAL STAGE & SHELL ====================
  const architecture = new THREE.Group();

  // Ground stage receiver
  const groundStage = new THREE.Mesh(
    new THREE.CircleGeometry(15, 48),
    new THREE.MeshStandardMaterial({
      color: '#090c12',
      roughness: 0.68,
      metalness: 0.28,
    }),
  );
  groundStage.rotation.x = -Math.PI / 2;
  groundStage.position.y = -0.36;
  groundStage.receiveShadow = true;
  architecture.add(groundStage);

  // Radial warm architectural stage light pool
  const stageGlowMat = createStageGlowMaterial();
  const stageGlowPlane = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 14.5), stageGlowMat);
  stageGlowPlane.rotation.x = -Math.PI / 2;
  stageGlowPlane.position.y = -0.354;
  architecture.add(stageGlowPlane);

  // Beveled rounded-corner floating terrazzo plinth (top precisely at y = 0.00)
  // Extrude spans z in [-0.024, +0.244]; rotating -PI/2 on X maps z -> y; y = -0.244 puts top at 0.000
  const slabGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(7.8, 6.2, 0.28), {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.024,
    bevelSegments: 2,
    curveSegments: 8,
  });
  normalizeExtrudeUVs(slabGeo, 7.8, 7.8);
  const slab = new THREE.Mesh(slabGeo, floorMat);
  slab.rotation.x = -Math.PI / 2;
  slab.position.set(0, -0.244, 0);
  slab.receiveShadow = true;
  slab.castShadow = true;
  architecture.add(slab);

  // Recessed smoked-metal lower fascia skirt below terrazzo slab (y in [-0.356, -0.268])
  const lowerSkirtGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(7.64, 6.04, 0.24), {
    depth: 0.088,
    bevelEnabled: false,
    curveSegments: 8,
  });
  const lowerSkirt = new THREE.Mesh(lowerSkirtGeo, darkMetalMat);
  lowerSkirt.rotation.x = -Math.PI / 2;
  lowerSkirt.position.set(0, -0.356, 0);
  lowerSkirt.receiveShadow = true;
  architecture.add(lowerSkirt);

  // Recessed warm champagne cove underglow tucked cleanly into plinth reveal
  const plinthCoveGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(7.72, 6.12, 0.26), {
    depth: 0.022,
    bevelEnabled: false,
    curveSegments: 8,
  });
  const plinthCoveMat = new THREE.MeshStandardMaterial({
    color: '#f2ba78',
    emissive: new THREE.Color('#e8a864'),
    emissiveIntensity: 1.02,
    roughness: 0.28,
  });
  const plinthCove = new THREE.Mesh(plinthCoveGeo, plinthCoveMat);
  plinthCove.rotation.x = -Math.PI / 2;
  plinthCove.position.set(0, -0.292, 0);
  architecture.add(plinthCove);

  // Matte Venetian plaster walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.8, 4.1, 0.24), wallMat);
  backWall.position.set(0, 2.05, -2.98);
  backWall.receiveShadow = true;
  architecture.add(backWall);

  const leftWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.1, 2.1), wallMat);
  leftWallBack.position.set(-3.78, 2.05, -2.05);
  leftWallBack.receiveShadow = true;
  architecture.add(leftWallBack);

  const leftWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.1, 1.8), wallMat);
  leftWallFront.position.set(-3.78, 2.05, 2.2);
  leftWallFront.receiveShadow = true;
  architecture.add(leftWallFront);

  const leftWallBottom = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.15, 2.3), wallMat);
  leftWallBottom.position.set(-3.78, 0.575, 0.15);
  leftWallBottom.receiveShadow = true;
  architecture.add(leftWallBottom);

  const leftWallTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 2.3), wallMat);
  leftWallTop.position.set(-3.78, 3.74, 0.15);
  leftWallTop.receiveShadow = true;
  architecture.add(leftWallTop);

  // Slim dark-metal recessed base skirting along inner floor perimeter
  const backSkirting = new THREE.Mesh(new THREE.BoxGeometry(7.56, 0.1, 0.022), darkMetalMat);
  backSkirting.position.set(0.12, 0.05, -2.849);
  backSkirting.receiveShadow = true;
  architecture.add(backSkirting);

  const leftSkirting = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.1, 5.96), darkMetalMat);
  leftSkirting.position.set(-3.649, 0.05, 0.12);
  leftSkirting.receiveShadow = true;
  architecture.add(leftSkirting);

  // Fine satin-brass hairline shadow reveal atop base skirting
  const backSkirtReveal = new THREE.Mesh(new THREE.BoxGeometry(7.56, 0.006, 0.018), brassMat);
  backSkirtReveal.position.set(0.12, 0.103, -2.851);
  architecture.add(backSkirtReveal);

  const leftSkirtReveal = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.006, 5.96), brassMat);
  leftSkirtReveal.position.set(-3.651, 0.103, 0.12);
  architecture.add(leftSkirtReveal);

  // Fluted smoked-walnut acoustic wall (x in [-3.54, +1.08], y in [0.12, 3.88])
  const acousticFelt = new THREE.Mesh(new THREE.BoxGeometry(4.64, 3.76, 0.016), obsidianMat);
  acousticFelt.position.set(-1.23, 2.0, -2.852);
  acousticFelt.receiveShadow = true;
  architecture.add(acousticFelt);

  const battenCount = 38;
  const battenGeo = new THREE.BoxGeometry(0.055, 3.74, 0.044);
  const battenInstanced = new THREE.InstancedMesh(battenGeo, walnutMat, battenCount);
  battenInstanced.castShadow = true;
  battenInstanced.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < battenCount; i += 1) {
    const bx = -3.505 + (i / (battenCount - 1)) * 4.55;
    dummy.position.set(bx, 2.0, -2.826);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    battenInstanced.setMatrixAt(i, dummy.matrix);
  }
  battenInstanced.instanceMatrix.needsUpdate = true;
  architecture.add(battenInstanced);

  // Slim satin-brass vertical architectural divider reveal
  const brassWallDivider = new THREE.Mesh(new THREE.BoxGeometry(0.022, 3.8, 0.036), brassMat);
  brassWallDivider.position.set(1.13, 2.02, -2.845);
  architecture.add(brassWallDivider);

  // Concealed top dark-metal grazing hood + downward warm champagne LED strip
  const grazingHood = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.065, 0.11), darkMetalMat);
  grazingHood.position.set(-1.22, 3.91, -2.805);
  grazingHood.castShadow = true;
  architecture.add(grazingHood);

  const grazingLedMat = new THREE.MeshStandardMaterial({
    color: '#ffe0b5',
    emissive: new THREE.Color('#f5be7c'),
    emissiveIntensity: 1.08,
    roughness: 0.25,
  });
  const grazingLed = new THREE.Mesh(new THREE.BoxGeometry(4.62, 0.016, 0.032), grazingLedMat);
  grazingLed.position.set(-1.23, 3.872, -2.805);
  architecture.add(grazingLed);

  // Sculpted cantilevered L-shaped ceiling soffit canopy (y in [4.02, 4.16])
  const backSoffit = new THREE.Mesh(new THREE.BoxGeometry(7.92, 0.14, 0.92), wallMat);
  backSoffit.position.set(0.02, 4.09, -2.64);
  architecture.add(backSoffit);

  const leftSoffit = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 5.28), wallMat);
  leftSoffit.position.set(-3.44, 4.09, 0.46);
  architecture.add(leftSoffit);

  // Smoked-metal outer fascia along cantilevered soffit edge
  const backSoffitFascia = new THREE.Mesh(new THREE.BoxGeometry(7.94, 0.148, 0.032), trimMat);
  backSoffitFascia.position.set(0.02, 4.09, -2.18);
  architecture.add(backSoffitFascia);

  const leftSoffitFascia = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.148, 5.3), trimMat);
  leftSoffitFascia.position.set(-2.98, 4.09, 0.46);
  architecture.add(leftSoffitFascia);

  const backSoffitCap = new THREE.Mesh(new THREE.BoxGeometry(7.96, 0.028, 0.96), trimMat);
  backSoffitCap.position.set(0.02, 4.172, -2.64);
  architecture.add(backSoffitCap);

  const leftSoffitCap = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.028, 5.3), trimMat);
  leftSoffitCap.position.set(-3.44, 4.172, 0.46);
  architecture.add(leftSoffitCap);

  // Subtle warm soffit cove strip underneath
  const soffitCoveMat = new THREE.MeshStandardMaterial({
    color: '#ffd9a8',
    emissive: new THREE.Color('#f0b572'),
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const backSoffitCove = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.014, 0.024), soffitCoveMat);
  backSoffitCove.position.set(0.45, 4.014, -2.23);
  architecture.add(backSoffitCove);

  const leftSoffitCove = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.014, 5.12), soffitCoveMat);
  leftSoffitCove.position.set(-3.03, 4.014, 0.36);
  architecture.add(leftSoffitCove);

  // Linear architectural studio pendant at [-0.30, 3.56, -1.52]
  const pendantGroup = new THREE.Group();
  pendantGroup.position.set(-0.3, 3.56, -1.52);

  const pendantBody = new THREE.Mesh(
    new RoundedBoxGeometry(3.26, 0.068, 0.14, 1, 0.018),
    darkMetalMat,
  );
  pendantBody.castShadow = true;
  pendantGroup.add(pendantBody);

  [-1.638, 1.638].forEach((endX) => {
    const cap = new THREE.Mesh(
      new RoundedBoxGeometry(0.022, 0.066, 0.136, 1, 0.007),
      brassMat,
    );
    cap.position.x = endX;
    pendantGroup.add(cap);
  });

  const pendantDiffuserMat = new THREE.MeshStandardMaterial({
    color: '#fff1da',
    emissive: new THREE.Color('#ffd59e'),
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });
  const pendantDiffuser = new THREE.Mesh(
    new THREE.BoxGeometry(3.14, 0.014, 0.092),
    pendantDiffuserMat,
  );
  pendantDiffuser.position.y = -0.036;
  pendantGroup.add(pendantDiffuser);

  const pendantUplightMat = new THREE.MeshStandardMaterial({
    color: '#ffe2b8',
    emissive: new THREE.Color('#f5be7c'),
    emissiveIntensity: 0.72,
    roughness: 0.3,
  });
  const pendantUplight = new THREE.Mesh(
    new THREE.BoxGeometry(3.04, 0.01, 0.056),
    pendantUplightMat,
  );
  pendantUplight.position.y = 0.036;
  pendantGroup.add(pendantUplight);

  [-1.25, 1.25].forEach((rodX) => {
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0085, 0.0085, 0.56, 10),
      darkMetalMat,
    );
    rod.position.set(rodX, 0.314, 0);
    pendantGroup.add(rod);

    const lowerCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.022, 0.026, 14),
      brassMat,
    );
    lowerCollar.position.set(rodX, 0.044, 0);
    pendantGroup.add(lowerCollar);

    const canopyCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.026, 0.024, 14),
      brassMat,
    );
    canopyCollar.position.set(rodX, 0.585, 0);
    pendantGroup.add(canopyCollar);
  });
  architecture.add(pendantGroup);

  // Recessed Kampala golden-twilight window & deep steel casement
  const windowPane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.34, 2.26),
    new THREE.MeshBasicMaterial({ map: skylineTex, color: '#dfd6ca' }),
  );
  windowPane.rotation.y = Math.PI / 2;
  windowPane.position.set(-3.84, 2.265, 0.15);
  architecture.add(windowPane);

  // Deep steel casement surround
  const windowCasementParts: { size: [number, number, number]; pos: [number, number, number] }[] = [
    { size: [0.24, 2.24, 0.055], pos: [-3.74, 2.265, -0.975] }, // rear jamb
    { size: [0.24, 2.24, 0.055], pos: [-3.74, 2.265, 1.275] }, // front jamb
    { size: [0.24, 0.055, 2.3], pos: [-3.74, 3.355, 0.15] }, // top head
    { size: [0.24, 0.048, 2.3], pos: [-3.74, 1.18, 0.15] }, // bottom rail
    { size: [0.055, 2.2, 0.038], pos: [-3.72, 2.265, -0.23] }, // vertical mullion 1
    { size: [0.055, 2.2, 0.038], pos: [-3.72, 2.265, 0.53] }, // vertical mullion 2
    { size: [0.055, 0.038, 2.26], pos: [-3.72, 2.68, 0.15] }, // horizontal upper transom
  ];
  windowCasementParts.forEach(({ size, pos }) => {
    const part = new THREE.Mesh(new THREE.BoxGeometry(...size), darkMetalMat);
    part.position.set(...pos);
    architecture.add(part);
  });

  // Deep chamfered walnut sill
  const sill = new THREE.Mesh(
    new RoundedBoxGeometry(0.38, 0.075, 2.46, 2, 0.015),
    walnutMat,
  );
  sill.position.set(-3.64, 1.155, 0.15);
  sill.castShadow = true;
  sill.receiveShadow = true;
  architecture.add(sill);

  // Volumetric golden-twilight window light beam (3 layered soft angled shafts)
  const windowBeamMat = createWindowBeamMaterial();
  windowBeamMat.uniforms.uOpacity.value = 0.082;
  const windowBeamGroup = new THREE.Group();
  windowBeamGroup.position.set(-3.6, 2.18, 0.15);
  windowBeamGroup.rotation.y = Math.PI / 2;

  const beamSpecs: { yOff: number; width: number; length: number; tiltX: number }[] = [
    { yOff: 0.96, width: 2.22, length: 3.7, tiltX: -0.84 },
    { yOff: 0.44, width: 2.18, length: 3.25, tiltX: -0.76 },
    { yOff: -0.04, width: 2.12, length: 2.65, tiltX: -0.68 },
  ];
  beamSpecs.forEach(({ yOff, width, length, tiltX }) => {
    const beamGeo = new THREE.PlaneGeometry(width, length);
    beamGeo.translate(0, -length * 0.5, 0);
    const beamMesh = new THREE.Mesh(beamGeo, windowBeamMat);
    beamMesh.position.set(0, yOff, 0);
    beamMesh.rotation.x = tiltX;
    beamMesh.castShadow = false;
    beamMesh.receiveShadow = false;
    windowBeamGroup.add(beamMesh);
  });
  architecture.add(windowBeamGroup);

  // Woven designer studio rug
  const rug = new THREE.Mesh(
    new RoundedBoxGeometry(4.36, 0.022, 3.06, 1, 0.008),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.94, metalness: 0.02 }),
  );
  rug.position.set(-0.28, 0.011, 0.28);
  rug.receiveShadow = true;
  architecture.add(rug);

  // Sculptural ergonomic designer chair (in architecture — out of interactiveMeshes)
  const chairGroup = new THREE.Group();
  chairGroup.position.set(-0.48, 0, 0.26);
  chairGroup.rotation.y = 0.32;

  // 5-star arched dark-metal base with twin-wheel casters resting precisely on y = 0
  const casterHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.058, 0.065, 16),
    darkMetalMat,
  );
  casterHub.position.y = 0.095;
  chairGroup.add(casterHub);

  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    const armPivot = new THREE.Group();
    armPivot.rotation.y = a;

    const legBar = new THREE.Mesh(
      new RoundedBoxGeometry(0.036, 0.028, 0.32, 1, 0.008),
      darkMetalMat,
    );
    legBar.position.set(0, 0.074, 0.175);
    legBar.rotation.x = 0.12;
    legBar.castShadow = true;
    armPivot.add(legBar);

    const casterStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.028, 10),
      brassMat,
    );
    casterStem.position.set(0, 0.044, 0.32);
    armPivot.add(casterStem);

    // Twin caster wheels touching y = 0 (radius 0.024 at y = 0.024)
    [-0.014, 0.014].forEach((wx) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.011, 14),
        obsidianMat,
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.024, 0.32);
      armPivot.add(wheel);
    });
    chairGroup.add(armPivot);
  }

  // Pneumatic column & brass collar
  const chairColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.036, 0.35, 16),
    darkMetalMat,
  );
  chairColumn.position.y = 0.275;
  chairColumn.castShadow = true;
  chairGroup.add(chairColumn);

  const chairBrassCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.034, 0.04, 16),
    brassMat,
  );
  chairBrassCollar.position.y = 0.285;
  chairGroup.add(chairBrassCollar);

  const chairMechanism = new THREE.Mesh(
    new RoundedBoxGeometry(0.22, 0.055, 0.24, 1, 0.012),
    darkMetalMat,
  );
  chairMechanism.position.set(0, 0.445, 0.01);
  chairGroup.add(chairMechanism);

  // Contoured walnut-shelled cushioned seat (y = 0.50)
  const seatShell = new THREE.Mesh(
    new RoundedBoxGeometry(0.58, 0.042, 0.54, 2, 0.018),
    walnutMat,
  );
  seatShell.position.set(0, 0.48, 0.0);
  seatShell.castShadow = true;
  seatShell.receiveShadow = true;
  chairGroup.add(seatShell);

  const seatCushion = new THREE.Mesh(
    new RoundedBoxGeometry(0.54, 0.068, 0.5, 3, 0.028),
    upholsteryMat,
  );
  seatCushion.position.set(0, 0.522, 0.01);
  seatCushion.castShadow = true;
  seatCushion.receiveShadow = true;
  chairGroup.add(seatCushion);

  // Curved molded smoked-walnut bentwood + upholstered backrest cradling the sitter (reaching y = 1.12)
  const backrestGroup = new THREE.Group();
  backrestGroup.position.set(0, 0.58, -0.14);
  backrestGroup.rotation.x = 0.1;

  const bentwoodGeo = new THREE.ExtrudeGeometry(createCurvedArcShape(0.404, 0.44, 0.68, 24), {
    depth: 0.54,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  const bentwoodShell = new THREE.Mesh(bentwoodGeo, walnutMat);
  bentwoodShell.rotation.x = -Math.PI / 2;
  bentwoodShell.castShadow = true;
  bentwoodShell.receiveShadow = true;
  backrestGroup.add(bentwoodShell);

  const backrestPadGeo = new THREE.ExtrudeGeometry(createCurvedArcShape(0.365, 0.402, 0.62, 22), {
    depth: 0.5,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  const backrestPad = new THREE.Mesh(backrestPadGeo, upholsteryMat);
  backrestPad.rotation.x = -Math.PI / 2;
  backrestPad.position.y = 0.02;
  backrestPad.castShadow = true;
  backrestPad.receiveShadow = true;
  backrestGroup.add(backrestPad);
  chairGroup.add(backrestGroup);

  // Rear dark-metal spine connecting seat mechanism to bentwood shell
  const spineLower = new THREE.Mesh(
    new RoundedBoxGeometry(0.08, 0.042, 0.22, 1, 0.01),
    darkMetalMat,
  );
  spineLower.position.set(0, 0.45, 0.21);
  chairGroup.add(spineLower);

  const spineUpper = new THREE.Mesh(
    new RoundedBoxGeometry(0.072, 0.32, 0.036, 1, 0.01),
    darkMetalMat,
  );
  spineUpper.position.set(0, 0.62, 0.305);
  spineUpper.rotation.x = 0.1;
  chairGroup.add(spineUpper);

  // Twin-stalk articulated headrest (y = 1.24)
  [-0.068, 0.068].forEach((sx) => {
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.009, 0.16, 10),
      brassMat,
    );
    stalk.position.set(sx, 1.155, 0.335);
    stalk.rotation.x = 0.1;
    chairGroup.add(stalk);
  });

  const headrestBack = new THREE.Mesh(
    new RoundedBoxGeometry(0.3, 0.13, 0.026, 2, 0.01),
    walnutMat,
  );
  headrestBack.position.set(0, 1.24, 0.352);
  headrestBack.rotation.x = 0.12;
  headrestBack.castShadow = true;
  chairGroup.add(headrestBack);

  const headrestPad = new THREE.Mesh(
    new RoundedBoxGeometry(0.285, 0.12, 0.064, 3, 0.028),
    upholsteryMat,
  );
  headrestPad.position.set(0, 1.24, 0.318);
  headrestPad.rotation.x = 0.12;
  headrestPad.castShadow = true;
  chairGroup.add(headrestPad);

  // Curved brushed-metal T-armrests with padded tops (y = 0.69)
  [-1, 1].forEach((side) => {
    const armBottom = new THREE.Mesh(
      new RoundedBoxGeometry(0.11, 0.026, 0.036, 1, 0.007),
      darkMetalMat,
    );
    armBottom.position.set(side * 0.275, 0.46, 0.02);
    chairGroup.add(armBottom);

    const armStem = new THREE.Mesh(
      new RoundedBoxGeometry(0.028, 0.23, 0.038, 1, 0.008),
      darkMetalMat,
    );
    armStem.position.set(side * 0.325, 0.568, 0.02);
    armStem.castShadow = true;
    chairGroup.add(armStem);

    const armAccent = new THREE.Mesh(
      new RoundedBoxGeometry(0.032, 0.016, 0.044, 1, 0.004),
      brassMat,
    );
    armAccent.position.set(side * 0.325, 0.668, 0.02);
    chairGroup.add(armAccent);

    const armPad = new THREE.Mesh(
      new RoundedBoxGeometry(0.074, 0.032, 0.3, 2, 0.012),
      upholsteryMat,
    );
    armPad.position.set(side * 0.325, 0.69, 0.03);
    armPad.castShadow = true;
    chairGroup.add(armPad);
  });
  architecture.add(chairGroup);

  // Sculptural ceramic botanical planters (hero front-left + companion front-right)
  const heroPlanter = createSculpturalPlanter(brassMat, 1.0, 1);
  heroPlanter.position.set(-3.02, 0, 2.18);
  architecture.add(heroPlanter);

  const companionPlanter = createSculpturalPlanter(brassMat, 0.76, 2);
  companionPlanter.position.set(3.14, 0, 2.44);
  architecture.add(companionPlanter);

  root.add(architecture);

  // ==================== 2. STATION 01: CENTRAL WORKSTATION (PROJECTS) ====================
  const projectsGroup = new THREE.Group();

  // Zero-overlap mitered walnut desktop (x in [-2.04, +1.42], z in [-2.34, -0.98], top y = 0.980)
  const mainDeskTop = new THREE.Mesh(
    new RoundedBoxGeometry(3.46, 0.078, 1.36, 2, 0.018),
    walnutMat,
  );
  mainDeskTop.position.set(-0.31, 0.941, -1.66);
  mainDeskTop.castShadow = true;
  mainDeskTop.receiveShadow = true;
  projectsGroup.add(mainDeskTop);

  // Under-desk rear cable trough
  const cableTrough = new THREE.Mesh(
    new RoundedBoxGeometry(2.58, 0.09, 0.14, 1, 0.01),
    darkMetalMat,
  );
  cableTrough.position.set(-0.31, 0.855, -2.18);
  projectsGroup.add(cableTrough);

  // Flush satin-brass cable grommet
  const grommetRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.044, 0.008, 22),
    brassMat,
  );
  grommetRing.position.set(0.68, 0.981, -2.08);
  projectsGroup.add(grommetRing);

  const grommetCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.01, 18),
    obsidianMat,
  );
  grommetCore.position.set(0.68, 0.981, -2.08);
  projectsGroup.add(grommetCore);

  // Right-side architectural dark-metal sled frame (x = +1.26) with brass leveling feet
  [
    { size: [0.048, 0.88, 0.048] as [number, number, number], pos: [1.26, 0.462, -1.14] as [number, number, number] },
    { size: [0.048, 0.88, 0.048] as [number, number, number], pos: [1.26, 0.462, -2.18] as [number, number, number] },
    { size: [0.048, 0.042, 1.088] as [number, number, number], pos: [1.26, 0.884, -1.66] as [number, number, number] },
    { size: [0.048, 0.036, 1.12] as [number, number, number], pos: [1.26, 0.034, -1.66] as [number, number, number] },
  ].forEach(({ size, pos }) => {
    const bar = new THREE.Mesh(new RoundedBoxGeometry(...size, 1, 0.008), darkMetalMat);
    bar.position.set(...pos);
    bar.castShadow = true;
    bar.receiveShadow = true;
    projectsGroup.add(bar);
  });

  [-1.14, -2.18].forEach((fz) => {
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.03, 0.016, 14),
      brassMat,
    );
    foot.position.set(1.26, 0.008, fz);
    projectsGroup.add(foot);
  });

  // Rear-left corner support post (leaves knee-well clear and zero leg clipping)
  const rearCornerLeg = new THREE.Mesh(
    new RoundedBoxGeometry(0.052, 0.89, 0.052, 1, 0.008),
    darkMetalMat,
  );
  rearCornerLeg.position.set(-1.98, 0.457, -2.2);
  rearCornerLeg.castShadow = true;
  projectsGroup.add(rearCornerLeg);

  const rearCornerFoot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.03, 0.016, 14),
    brassMat,
  );
  rearCornerFoot.position.set(-1.98, 0.008, -2.2);
  projectsGroup.add(rearCornerFoot);

  // Front recessed warm-amber station hover indicator
  const projectsIndicatorMat = amberIndicatorBaseMat.clone();
  const projectsIndicator = new THREE.Mesh(
    new RoundedBoxGeometry(0.96, 0.014, 0.014, 1, 0.004),
    projectsIndicatorMat,
  );
  projectsIndicator.position.set(-0.22, 0.941, -0.976);
  projectsGroup.add(projectsIndicator);

  // Curved-edge obsidian desk mat (top y = 0.988)
  const deskMatGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.56, 0.56, 0.08), {
    depth: 0.008,
    bevelEnabled: false,
    curveSegments: 8,
  });
  const deskMat = new THREE.Mesh(deskMatGeo, obsidianMat);
  deskMat.rotation.x = -Math.PI / 2;
  deskMat.position.set(-0.22, 0.98, -1.34);
  deskMat.receiveShadow = true;
  projectsGroup.add(deskMat);

  // Articulated VESA arm + sleek ultrawide primary monitor
  const vesaClamp = new THREE.Mesh(
    new RoundedBoxGeometry(0.11, 0.09, 0.1, 1, 0.012),
    darkMetalMat,
  );
  vesaClamp.position.set(-0.16, 0.96, -2.29);
  projectsGroup.add(vesaClamp);

  const vesaPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.026, 0.66, 16),
    darkMetalMat,
  );
  vesaPole.position.set(-0.16, 1.31, -2.26);
  vesaPole.castShadow = true;
  projectsGroup.add(vesaPole);

  const vesaBrassJoint1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.044, 16),
    brassMat,
  );
  vesaBrassJoint1.position.set(-0.16, 1.56, -2.26);
  projectsGroup.add(vesaBrassJoint1);

  const vesaSweptArm = new THREE.Mesh(
    new RoundedBoxGeometry(0.048, 0.046, 0.34, 1, 0.012),
    darkMetalMat,
  );
  vesaSweptArm.position.set(-0.16, 1.61, -2.11);
  vesaSweptArm.rotation.x = -0.24;
  vesaSweptArm.castShadow = true;
  projectsGroup.add(vesaSweptArm);

  const vesaPlate = new THREE.Mesh(
    new RoundedBoxGeometry(0.18, 0.18, 0.022, 1, 0.008),
    trimMat,
  );
  vesaPlate.position.set(-0.16, 1.66, -1.972);
  projectsGroup.add(vesaPlate);

  const vesaBrassJoint2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.03, 14),
    brassMat,
  );
  vesaBrassJoint2.rotation.x = Math.PI / 2;
  vesaBrassJoint2.position.set(-0.16, 1.66, -1.982);
  projectsGroup.add(vesaBrassJoint2);

  // Primary ultrawide chassis & crisp display (emissiveIntensity 0.74 < bloom threshold 0.88)
  const monitorBezel = new THREE.Mesh(
    new RoundedBoxGeometry(1.88, 0.92, 0.048, 2, 0.014),
    darkMetalMat,
  );
  monitorBezel.position.set(-0.16, 1.66, -1.94);
  monitorBezel.castShadow = true;
  projectsGroup.add(monitorBezel);

  const monitorScreenMat = new THREE.MeshStandardMaterial({
    map: monitorDisplay.texture,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: monitorDisplay.texture,
    emissiveIntensity: 0.74,
    roughness: 0.16,
    metalness: 0.05,
  });
  const monitorScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.81, 0.86), monitorScreenMat);
  monitorScreen.position.set(-0.16, 1.66, -1.914);
  projectsGroup.add(monitorScreen);

  // Warm rear ambient bias light strip on back of primary monitor
  const monitorBiasLight = new THREE.Mesh(
    new RoundedBoxGeometry(1.48, 0.034, 0.016, 1, 0.005),
    new THREE.MeshStandardMaterial({
      color: '#ffd9a8',
      emissive: new THREE.Color('#f2b56e'),
      emissiveIntensity: 1.1,
      roughness: 0.25,
    }),
  );
  monitorBiasLight.position.set(-0.16, 1.66, -1.968);
  projectsGroup.add(monitorBiasLight);

  // Angled vertical side workflow monitor (emissiveIntensity 0.58 < bloom threshold)
  const sideMonitorGroup = new THREE.Group();
  sideMonitorGroup.position.set(-1.42, 1.62, -1.78);
  sideMonitorGroup.rotation.y = 0.32;

  const sideBezel = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.92, 0.042, 1, 0.012),
    darkMetalMat,
  );
  sideBezel.castShadow = true;
  sideMonitorGroup.add(sideBezel);

  const sideScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.51, 0.86),
    new THREE.MeshStandardMaterial({
      map: sideCodeTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: sideCodeTex,
      emissiveIntensity: 0.58,
      roughness: 0.2,
      metalness: 0.04,
    }),
  );
  sideScreen.position.z = 0.023;
  sideMonitorGroup.add(sideScreen);

  const sideArmPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.018, 0.64, 12),
    darkMetalMat,
  );
  sideArmPost.position.set(0, -0.32, -0.09);
  sideMonitorGroup.add(sideArmPost);

  const sideArmCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.028, 12),
    brassMat,
  );
  sideArmCollar.position.set(0, -0.02, -0.09);
  sideMonitorGroup.add(sideArmCollar);

  const sideArmLink = new THREE.Mesh(
    new RoundedBoxGeometry(0.036, 0.034, 0.09, 1, 0.008),
    darkMetalMat,
  );
  sideArmLink.position.set(0, 0, -0.055);
  sideMonitorGroup.add(sideArmLink);

  const sideArmClamp = new THREE.Mesh(
    new RoundedBoxGeometry(0.08, 0.045, 0.08, 1, 0.008),
    darkMetalMat,
  );
  sideArmClamp.position.set(0, -0.625, -0.09);
  sideMonitorGroup.add(sideArmClamp);
  projectsGroup.add(sideMonitorGroup);

  // Tactile mechanical keyboard + 64 sculpted keycaps via InstancedMesh
  const keyboardGroup = new THREE.Group();
  keyboardGroup.position.set(-0.32, 1.004, -1.34);
  keyboardGroup.rotation.x = 0.065;

  const kbChassis = new THREE.Mesh(
    new RoundedBoxGeometry(0.54, 0.026, 0.2, 1, 0.007),
    darkMetalMat,
  );
  kbChassis.castShadow = true;
  kbChassis.receiveShadow = true;
  keyboardGroup.add(kbChassis);

  const kbUnderglow = new THREE.Mesh(
    new RoundedBoxGeometry(0.51, 0.007, 0.176, 1, 0.003),
    new THREE.MeshStandardMaterial({
      color: '#f2b872',
      emissive: new THREE.Color('#e8a864'),
      emissiveIntensity: 0.9,
      roughness: 0.3,
    }),
  );
  kbUnderglow.position.y = -0.011;
  keyboardGroup.add(kbUnderglow);

  // 64 sculpted standard keycaps (InstancedMesh)
  const keycapGeo = new RoundedBoxGeometry(0.025, 0.013, 0.025, 1, 0.003);
  const keycapMat = new THREE.MeshStandardMaterial({
    color: '#252c3a',
    roughness: 0.56,
    metalness: 0.16,
  });
  const keycapInstanced = new THREE.InstancedMesh(keycapGeo, keycapMat, 64);
  keycapInstanced.castShadow = true;
  const colPitch = 0.0325;
  const rowPitch = 0.033;
  const startX = -7 * colPitch;
  const startZ = -2 * rowPitch;
  let keyIdx = 0;

  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 15; col += 1) {
      // Reserve ESC (0,0), ENTER (2,13..14), SPACEBAR (4,4..10), and outer corner (4,14) -> exact 64 keys
      if (row === 0 && col === 0) continue;
      if (row === 2 && (col === 13 || col === 14)) continue;
      if (row === 4 && ((col >= 4 && col <= 10) || col === 14)) continue;

      dummy.position.set(startX + col * colPitch, 0.017, startZ + row * rowPitch);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      keycapInstanced.setMatrixAt(keyIdx, dummy.matrix);
      keyIdx += 1;
    }
  }
  keycapInstanced.instanceMatrix.needsUpdate = true;
  keyboardGroup.add(keycapInstanced);

  // Separate sculpted spacebar + satin-brass ESC and ENTER accent keycaps
  const spacebar = new THREE.Mesh(
    new RoundedBoxGeometry(0.215, 0.013, 0.025, 1, 0.003),
    trimMat,
  );
  spacebar.position.set(startX + 7 * colPitch, 0.017, startZ + 4 * rowPitch);
  keyboardGroup.add(spacebar);

  const escKey = new THREE.Mesh(
    new RoundedBoxGeometry(0.026, 0.014, 0.026, 1, 0.003),
    brassMat,
  );
  escKey.position.set(startX, 0.0175, startZ);
  keyboardGroup.add(escKey);

  const enterKey = new THREE.Mesh(
    new RoundedBoxGeometry(0.058, 0.014, 0.026, 1, 0.003),
    brassMat,
  );
  enterKey.position.set(startX + 13.5 * colPitch, 0.0175, startZ + 2 * rowPitch);
  keyboardGroup.add(enterKey);
  projectsGroup.add(keyboardGroup);

  // Sculpted ergonomic mouse
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(0.2, 0.99, -1.34);

  const mouseSole = new THREE.Mesh(
    new RoundedBoxGeometry(0.072, 0.008, 0.12, 1, 0.004),
    obsidianMat,
  );
  mouseSole.position.y = 0.004;
  mouseGroup.add(mouseSole);

  const mouseShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.058, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
    darkMetalMat,
  );
  mouseShell.scale.set(0.64, 0.48, 1.08);
  mouseShell.position.y = 0.006;
  mouseShell.castShadow = true;
  mouseGroup.add(mouseShell);

  const scrollWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.009, 12),
    brassMat,
  );
  scrollWheel.rotation.z = Math.PI / 2;
  scrollWheel.position.set(0, 0.031, -0.024);
  mouseGroup.add(scrollWheel);
  projectsGroup.add(mouseGroup);

  // Angled acoustic studio monitor speakers with concave satin-brass woofer cones
  // Ordered outer-rim to inner-apex so LatheGeometry normals face forward (+Z after +PI/2 X rot)
  const wooferConePoints = [
    new THREE.Vector2(0.068, 0.006),
    new THREE.Vector2(0.052, -0.002),
    new THREE.Vector2(0.032, -0.012),
    new THREE.Vector2(0.018, -0.016),
  ];
  const wooferConeGeo = new THREE.LatheGeometry(wooferConePoints, 24);
  const speakerLedMat = new THREE.MeshStandardMaterial({
    color: '#5eead4',
    emissive: new THREE.Color('#38d9a9'),
    emissiveIntensity: 1.32,
    roughness: 0.2,
  });

  [
    { x: -1.9, rotY: 0.26 },
    { x: 1.0, rotY: -0.26 },
  ].forEach(({ x, rotY }) => {
    const speaker = new THREE.Group();
    speaker.position.set(x, 0.98, -1.88);
    speaker.rotation.y = rotY;

    // Isolation foam wedge pad
    const isoPad = new THREE.Mesh(
      new RoundedBoxGeometry(0.244, 0.028, 0.254, 1, 0.006),
      obsidianMat,
    );
    isoPad.position.y = 0.014;
    speaker.add(isoPad);

    // Rounded acoustic cabinet
    const cabinet = new THREE.Mesh(
      new RoundedBoxGeometry(0.24, 0.38, 0.25, 2, 0.018),
      darkMetalMat,
    );
    cabinet.position.y = 0.218;
    cabinet.castShadow = true;
    cabinet.receiveShadow = true;
    speaker.add(cabinet);

    // Concave satin-brass woofer cone
    const wooferCone = new THREE.Mesh(wooferConeGeo, brassMat);
    wooferCone.rotation.x = Math.PI / 2;
    wooferCone.position.set(0, 0.162, 0.123);
    speaker.add(wooferCone);

    const wooferSurround = new THREE.Mesh(
      new THREE.TorusGeometry(0.069, 0.01, 10, 24),
      obsidianMat,
    );
    wooferSurround.position.set(0, 0.162, 0.127);
    speaker.add(wooferSurround);

    const dustDome = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), obsidianMat);
    dustDome.scale.set(1, 1, 0.52);
    dustDome.position.set(0, 0.162, 0.111);
    speaker.add(dustDome);

    // Tweeter waveguide + dome
    const tweeterRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.032, 0.006, 8, 20),
      trimMat,
    );
    tweeterRing.position.set(0, 0.308, 0.126);
    speaker.add(tweeterRing);

    const tweeterDome = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 8), obsidianMat);
    tweeterDome.scale.set(1, 1, 0.45);
    tweeterDome.position.set(0, 0.308, 0.124);
    speaker.add(tweeterDome);

    // Emerald power LED pip
    const powerPip = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), speakerLedMat);
    powerPip.position.set(0.076, 0.368, 0.127);
    speaker.add(powerPip);

    projectsGroup.add(speaker);
  });

  // Architectural brass task lamp at [+1.18, 0.98, -1.32]
  const lampGroup = new THREE.Group();
  lampGroup.position.set(1.18, 0.98, -1.32);

  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.118, 0.028, 22),
    darkMetalMat,
  );
  lampBase.position.y = 0.014;
  lampBase.castShadow = true;
  lampGroup.add(lampBase);

  const lampBaseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.082, 0.005, 8, 24),
    brassMat,
  );
  lampBaseRing.rotation.x = Math.PI / 2;
  lampBaseRing.position.y = 0.028;
  lampGroup.add(lampBaseRing);

  const lampArmLower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.013, 0.44, 12),
    brassMat,
  );
  lampArmLower.position.set(0.055, 0.23, -0.02);
  lampArmLower.rotation.z = -0.24;
  lampArmLower.castShadow = true;
  lampGroup.add(lampArmLower);

  const lampKnuckle1 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.019, 0.019, 0.036, 14),
    brassMat,
  );
  lampKnuckle1.rotation.x = Math.PI / 2;
  lampKnuckle1.position.set(0.105, 0.435, -0.03);
  lampGroup.add(lampKnuckle1);

  const lampArmUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0095, 0.0105, 0.44, 12),
    brassMat,
  );
  lampArmUpper.position.set(-0.075, 0.565, 0.01);
  lampArmUpper.rotation.z = 0.95;
  lampArmUpper.castShadow = true;
  lampGroup.add(lampArmUpper);

  const lampKnuckle2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.032, 12),
    brassMat,
  );
  lampKnuckle2.rotation.x = Math.PI / 2;
  lampKnuckle2.position.set(-0.245, 0.69, 0.04);
  lampGroup.add(lampKnuckle2);

  // Matte-black conical shade with brushed-brass rim (tilted gently over desk workspace)
  const shadeGroup = new THREE.Group();
  shadeGroup.position.set(-0.265, 0.61, 0.04);
  shadeGroup.rotation.z = -0.22;

  const shadeCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.132, 0.165, 24, 1, true),
    darkMetalMat,
  );
  shadeCone.castShadow = true;
  shadeGroup.add(shadeCone);

  const shadeInnerReflector = new THREE.Mesh(
    new THREE.ConeGeometry(0.127, 0.158, 24, 1, true),
    new THREE.MeshStandardMaterial({
      color: '#e5b272',
      emissive: new THREE.Color('#c88b48'),
      emissiveIntensity: 0.38,
      roughness: 0.34,
      metalness: 0.76,
      side: THREE.BackSide,
    }),
  );
  shadeGroup.add(shadeInnerReflector);

  const shadeCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.04, 0.032, 16),
    brassMat,
  );
  shadeCap.position.y = 0.088;
  shadeGroup.add(shadeCap);

  const shadeRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.132, 0.0055, 8, 28),
    brassMat,
  );
  shadeRim.rotation.x = Math.PI / 2;
  shadeRim.position.y = -0.082;
  shadeGroup.add(shadeRim);

  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.034, 12, 10),
    new THREE.MeshStandardMaterial({
      color: '#fff2d8',
      emissive: new THREE.Color('#ffd08a'),
      emissiveIntensity: 1.42,
      roughness: 0.18,
    }),
  );
  lampBulb.position.y = -0.038;
  shadeGroup.add(lampBulb);

  // Soft translucent additive light cone beneath task lamp
  const lampLightCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.44, 0.58, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#f5be78',
      transparent: true,
      opacity: 0.055,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  );
  lampLightCone.position.y = -0.365;
  lampLightCone.userData.nonInteractive = true;
  shadeGroup.add(lampLightCone);
  lampGroup.add(shadeGroup);
  projectsGroup.add(lampGroup);

  tagInteractive(projectsGroup, 'projects', interactiveMeshes);
  root.add(projectsGroup);

  // ==================== 3. STATION 02: FIELD NOTEBOOK & 3D ACHIEVEMENTS GALLERY (ABOUT) ====================
  const aboutGroup = new THREE.Group();

  // Mitered walnut L-desk return (x in [-3.14, -2.044], z in [-2.34, +0.78], top y = 0.980)
  const sideWingTop = new THREE.Mesh(
    new RoundedBoxGeometry(1.096, 0.078, 3.12, 2, 0.018),
    walnutMat,
  );
  sideWingTop.position.set(-2.592, 0.941, -0.78);
  sideWingTop.castShadow = true;
  sideWingTop.receiveShadow = true;
  aboutGroup.add(sideWingTop);

  // Flush satin-brass miter seam joining L-desk return to main desktop
  const miterSeam = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.08, 1.34), brassMat);
  miterSeam.position.set(-2.042, 0.941, -1.66);
  aboutGroup.add(miterSeam);

  // Front sled leg at z = +0.66
  [
    { size: [0.048, 0.88, 0.048] as [number, number, number], pos: [-3.02, 0.462, 0.66] as [number, number, number] },
    { size: [0.048, 0.88, 0.048] as [number, number, number], pos: [-2.16, 0.462, 0.66] as [number, number, number] },
    { size: [0.908, 0.042, 0.048] as [number, number, number], pos: [-2.59, 0.884, 0.66] as [number, number, number] },
    { size: [0.94, 0.036, 0.048] as [number, number, number], pos: [-2.59, 0.034, 0.66] as [number, number, number] },
  ].forEach(({ size, pos }) => {
    const bar = new THREE.Mesh(new RoundedBoxGeometry(...size, 1, 0.008), darkMetalMat);
    bar.position.set(...pos);
    bar.castShadow = true;
    bar.receiveShadow = true;
    aboutGroup.add(bar);
  });

  [-3.02, -2.16].forEach((fx) => {
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.03, 0.016, 14),
      brassMat,
    );
    foot.position.set(fx, 0.008, 0.66);
    aboutGroup.add(foot);
  });

  // Rear outer corner leg at [-3.02, 0.45, -2.20]
  const returnRearLeg = new THREE.Mesh(
    new RoundedBoxGeometry(0.052, 0.89, 0.052, 1, 0.008),
    darkMetalMat,
  );
  returnRearLeg.position.set(-3.02, 0.457, -2.2);
  returnRearLeg.castShadow = true;
  aboutGroup.add(returnRearLeg);

  const returnRearFoot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.03, 0.016, 14),
    brassMat,
  );
  returnRearFoot.position.set(-3.02, 0.008, -2.2);
  aboutGroup.add(returnRearFoot);

  // Inner +X amber hover indicator
  const aboutIndicatorMat = amberIndicatorBaseMat.clone();
  const aboutIndicator = new THREE.Mesh(
    new RoundedBoxGeometry(0.014, 0.014, 0.76, 1, 0.004),
    aboutIndicatorMat,
  );
  aboutIndicator.position.set(-2.044, 0.941, -0.26);
  aboutGroup.add(aboutIndicator);

  // Open ivory dot-grid notebook with arched pages & brushed-brass fountain pen
  const notebookGroup = new THREE.Group();
  notebookGroup.position.set(-2.52, 0.98, -0.26);
  notebookGroup.rotation.y = 0.2;

  const notebookCover = new THREE.Mesh(
    new RoundedBoxGeometry(0.66, 0.014, 0.46, 1, 0.004),
    new THREE.MeshStandardMaterial({ color: '#261d17', roughness: 0.78, metalness: 0.04 }),
  );
  notebookCover.position.y = 0.007;
  notebookCover.castShadow = true;
  notebookCover.receiveShadow = true;
  notebookGroup.add(notebookCover);

  const notebookPageBlock = new THREE.Mesh(
    new RoundedBoxGeometry(0.622, 0.02, 0.432, 1, 0.003),
    new THREE.MeshStandardMaterial({ color: '#e3dacb', roughness: 0.9 }),
  );
  notebookPageBlock.position.y = 0.022;
  notebookGroup.add(notebookPageBlock);

  // Subtly arched open page spread with center spine dip
  const spreadGeo = new THREE.PlaneGeometry(0.62, 0.43, 20, 2);
  spreadGeo.rotateX(-Math.PI / 2);
  const spreadPos = spreadGeo.getAttribute('position');
  for (let i = 0; i < spreadPos.count; i += 1) {
    const px = spreadPos.getX(i);
    const nx = Math.min(1, Math.abs(px) / 0.31);
    const archHeight = Math.sin(nx * Math.PI) * 0.014 - (1 - Math.min(1, nx * 4.5)) * 0.005;
    spreadPos.setY(i, archHeight);
  }
  spreadGeo.computeVertexNormals();
  const notebookSpread = new THREE.Mesh(
    spreadGeo,
    new THREE.MeshStandardMaterial({
      map: notebookTex,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );
  notebookSpread.position.y = 0.034;
  notebookSpread.receiveShadow = true;
  notebookGroup.add(notebookSpread);

  // Bookmark ribbon emerging from bottom spine
  const ribbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.003, 0.095),
    new THREE.MeshStandardMaterial({ color: '#8f3932', roughness: 0.72 }),
  );
  ribbon.position.set(0.01, 0.012, 0.245);
  ribbon.rotation.y = 0.24;
  notebookGroup.add(ribbon);

  // Brushed-brass fountain pen with tapered nib & pocket clip
  const penGroup = new THREE.Group();
  penGroup.position.set(0.24, 0.048, 0.08);
  penGroup.rotation.y = -0.58;

  const penBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0095, 0.0085, 0.24, 12),
    brassMat,
  );
  penBarrel.rotation.z = Math.PI / 2;
  penBarrel.castShadow = true;
  penGroup.add(penBarrel);

  const penGrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0078, 0.0088, 0.042, 12),
    obsidianMat,
  );
  penGrip.rotation.z = Math.PI / 2;
  penGrip.position.x = -0.135;
  penGroup.add(penGrip);

  const penNib = new THREE.Mesh(new THREE.ConeGeometry(0.0068, 0.036, 10), brassMat);
  penNib.rotation.z = Math.PI / 2;
  penNib.position.x = -0.172;
  penGroup.add(penNib);

  const penClip = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.004, 0.005), brassMat);
  penClip.position.set(0.06, 0.011, 0);
  penGroup.add(penClip);
  notebookGroup.add(penGroup);
  aboutGroup.add(notebookGroup);

  // Stoneware ceramic mug + sculpted torus handle + rising GLSL steam
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-2.78, 0.98, 0.28);

  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.098, 0.012, 22),
    walnutMat,
  );
  coaster.position.y = 0.006;
  coaster.receiveShadow = true;
  mugGroup.add(coaster);

  const mugProfile = [
    new THREE.Vector2(0.0, 0.012),
    new THREE.Vector2(0.066, 0.012),
    new THREE.Vector2(0.072, 0.03),
    new THREE.Vector2(0.076, 0.156),
    new THREE.Vector2(0.074, 0.168),
    new THREE.Vector2(0.067, 0.168),
    new THREE.Vector2(0.065, 0.136),
  ];
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: '#dfd7ca',
    roughness: 0.46,
    metalness: 0.04,
  });
  const mugBody = new THREE.Mesh(new THREE.LatheGeometry(mugProfile, 24), ceramicMat);
  mugBody.castShadow = true;
  mugBody.receiveShadow = true;
  mugGroup.add(mugBody);

  const mugHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.0095, 10, 22, Math.PI * 1.12),
    ceramicMat,
  );
  mugHandle.position.set(0.072, 0.092, 0);
  mugHandle.rotation.z = -Math.PI * 0.56;
  mugHandle.castShadow = true;
  mugGroup.add(mugHandle);

  const coffeeSurface = new THREE.Mesh(
    new THREE.CylinderGeometry(0.064, 0.064, 0.008, 18),
    new THREE.MeshStandardMaterial({ color: '#26160e', roughness: 0.16, metalness: 0.06 }),
  );
  coffeeSurface.position.y = 0.146;
  mugGroup.add(coffeeSurface);

  const steamMat = createSteamMaterial();
  const steamGeo = new THREE.PlaneGeometry(0.22, 0.46, 6, 12);
  const steamPlane1 = new THREE.Mesh(steamGeo, steamMat);
  steamPlane1.position.y = 0.39;
  steamPlane1.userData.nonInteractive = true;
  mugGroup.add(steamPlane1);

  const steamPlane2 = new THREE.Mesh(steamGeo, steamMat);
  steamPlane2.position.y = 0.39;
  steamPlane2.rotation.y = Math.PI / 2;
  steamPlane2.userData.nonInteractive = true;
  mugGroup.add(steamPlane2);
  aboutGroup.add(mugGroup);

  // Curated book stack + standing architectural hardcovers + satin-brass bookend
  const booksGroup = new THREE.Group();
  booksGroup.position.set(-2.62, 0.98, -1.16);
  const pageCreamMat = new THREE.MeshStandardMaterial({ color: '#e6dfd2', roughness: 0.88 });

  // 2 horizontal volumes
  const horizBooks: { w: number; h: number; d: number; y: number; rotY: number; color: string }[] = [
    { w: 0.36, h: 0.048, d: 0.25, y: 0.024, rotY: -0.1, color: '#202e46' },
    { w: 0.33, h: 0.042, d: 0.23, y: 0.069, rotY: 0.08, color: '#86432e' },
  ];
  horizBooks.forEach(({ w, h, d, y, rotY, color }) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(-0.08, y, 0.12);
    bGroup.rotation.y = rotY;
    const cover = new THREE.Mesh(
      new RoundedBoxGeometry(w, h, d, 1, 0.005),
      new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.06 }),
    );
    cover.castShadow = true;
    bGroup.add(cover);
    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.016, h - 0.012, d - 0.012),
      pageCreamMat,
    );
    pages.position.x = 0.006;
    bGroup.add(pages);
    booksGroup.add(bGroup);
  });

  // 4 standing architectural hardcovers (navy, terracotta, sage, charcoal)
  const standingSpecs: { t: number; h: number; d: number; color: string }[] = [
    { t: 0.042, h: 0.29, d: 0.22, color: '#202e46' },
    { t: 0.036, h: 0.265, d: 0.205, color: '#8b4630' },
    { t: 0.04, h: 0.28, d: 0.215, color: '#2c5345' },
    { t: 0.034, h: 0.25, d: 0.2, color: '#242934' },
  ];
  let cursorX = -0.22;
  standingSpecs.forEach(({ t, h, d, color }) => {
    const bMat = new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0.06 });
    const cover = new THREE.Mesh(new RoundedBoxGeometry(t, h, d, 1, 0.004), bMat);
    cover.position.set(cursorX + t * 0.5, h * 0.5, -0.18);
    cover.castShadow = true;
    booksGroup.add(cover);

    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(t - 0.012, h - 0.014, d - 0.014),
      pageCreamMat,
    );
    pages.position.set(cursorX + t * 0.5, h * 0.5 + 0.003, -0.175);
    booksGroup.add(pages);
    cursorX += t + 0.006;
  });

  // L-shaped satin-brass bookend
  const bookendVert = new THREE.Mesh(
    new RoundedBoxGeometry(0.012, 0.2, 0.16, 1, 0.003),
    brassMat,
  );
  bookendVert.position.set(cursorX + 0.008, 0.1, -0.18);
  bookendVert.castShadow = true;
  booksGroup.add(bookendVert);

  const bookendFoot = new THREE.Mesh(
    new RoundedBoxGeometry(0.11, 0.01, 0.16, 1, 0.003),
    brassMat,
  );
  bookendFoot.position.set(cursorX + 0.056, 0.005, -0.18);
  booksGroup.add(bookendFoot);
  aboutGroup.add(booksGroup);

  // Framed museum quote plaque at [-2.56, 2.48, -2.77]
  const plaqueGroup = new THREE.Group();
  plaqueGroup.position.set(-2.56, 2.48, -2.77);

  const plaqueOuter = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 0.64, 0.052, 2, 0.012),
    darkMetalMat,
  );
  plaqueOuter.castShadow = true;
  plaqueGroup.add(plaqueOuter);

  const plaqueBrassLiner = new THREE.Mesh(
    new RoundedBoxGeometry(1.11, 0.57, 0.022, 1, 0.006),
    brassMat,
  );
  plaqueBrassLiner.position.z = 0.02;
  plaqueGroup.add(plaqueBrassLiner);

  const plaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.52),
    new THREE.MeshStandardMaterial({
      map: plaqueTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: plaqueTex,
      emissiveIntensity: 0.2,
      roughness: 0.36,
      metalness: 0.05,
    }),
  );
  plaqueFace.position.z = 0.033;
  plaqueGroup.add(plaqueFace);

  const plaqueGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.09, 0.55), glassMat);
  plaqueGlass.position.z = 0.04;
  plaqueGroup.add(plaqueGlass);
  aboutGroup.add(plaqueGroup);

  // Illuminated glass-fronted 3D Achievements Gallery at [-3.60, 2.34, -1.93]
  const badgeWallGroup = new THREE.Group();
  badgeWallGroup.position.set(-3.6, 2.34, -1.93);
  badgeWallGroup.rotation.y = Math.PI / 2;

  const galleryBox = new THREE.Mesh(
    new RoundedBoxGeometry(1.52, 1.04, 0.085, 2, 0.016),
    darkMetalMat,
  );
  galleryBox.castShadow = true;
  badgeWallGroup.add(galleryBox);

  const galleryBrassLiner = new THREE.Mesh(
    new RoundedBoxGeometry(1.42, 0.94, 0.024, 1, 0.008),
    brassMat,
  );
  galleryBrassLiner.position.z = 0.036;
  badgeWallGroup.add(galleryBrassLiner);

  const galleryVelvet = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.9, 0.012), obsidianMat);
  galleryVelvet.position.z = 0.043;
  badgeWallGroup.add(galleryVelvet);

  // Crisp 11-badge museum gallery canvas (emissiveIntensity 0.24 < bloom threshold)
  const galleryFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.34, 0.86),
    new THREE.MeshStandardMaterial({
      map: badgeGalleryTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: badgeGalleryTex,
      emissiveIntensity: 0.24,
      roughness: 0.32,
      metalness: 0.04,
    }),
  );
  galleryFace.position.z = 0.051;
  badgeWallGroup.add(galleryFace);

  // Anti-reflective museum glass front
  const galleryGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.92), glassMat);
  galleryGlass.position.z = 0.06;
  badgeWallGroup.add(galleryGlass);

  // Brushed-brass museum picture-light bar overhead with twin swan-neck brackets
  [-0.4, 0.4].forEach((bx) => {
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(bx, 0.48, 0.0),
      new THREE.Vector3(bx, 0.62, 0.04),
      new THREE.Vector3(bx, 0.61, 0.16),
      new THREE.Vector3(bx, 0.585, 0.21),
    ]);
    const bracket = new THREE.Mesh(
      new THREE.TubeGeometry(neckCurve, 12, 0.0075, 8, false),
      brassMat,
    );
    badgeWallGroup.add(bracket);
  });

  const pictureLightBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.98, 16),
    brassMat,
  );
  pictureLightBar.rotation.z = Math.PI / 2;
  pictureLightBar.position.set(0, 0.585, 0.21);
  badgeWallGroup.add(pictureLightBar);

  const pictureLightLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.01, 0.016),
    new THREE.MeshStandardMaterial({
      color: '#fff0d6',
      emissive: new THREE.Color('#ffd59c'),
      emissiveIntensity: 1.12,
      roughness: 0.2,
    }),
  );
  pictureLightLed.position.set(0, 0.566, 0.21);
  badgeWallGroup.add(pictureLightLed);
  aboutGroup.add(badgeWallGroup);

  tagInteractive(aboutGroup, 'about', interactiveMeshes);
  root.add(aboutGroup);

  // ==================== 4. STATION 03: SYSTEMS WALL & HOLOGRAPHIC CORE (TECH) ====================
  const techGroup = new THREE.Group();

  // Dark-slate recessed server/module monolith at [+2.55, 2.18, -2.76]
  const monolithBody = new THREE.Mesh(
    new RoundedBoxGeometry(2.22, 2.28, 0.14, 2, 0.024),
    darkMetalMat,
  );
  monolithBody.position.set(2.55, 2.18, -2.76);
  monolithBody.castShadow = true;
  monolithBody.receiveShadow = true;
  techGroup.add(monolithBody);

  const monolithRecess = new THREE.Mesh(new THREE.BoxGeometry(2.02, 2.08, 0.03), obsidianMat);
  monolithRecess.position.set(2.55, 2.18, -2.695);
  techGroup.add(monolithRecess);

  // Vertical satin-brass rack rails
  [1.58, 3.52].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.024, 2.04, 0.044), brassMat);
    rail.position.set(rx, 2.18, -2.676);
    techGroup.add(rail);
  });

  // 4 compute blades + chamfered vent louvers (InstancedMesh) + brass handles + telemetry LEDs
  const ledMeshes: THREE.Mesh[] = [];
  const louversPerBlade = 9;
  const louverGeo = new RoundedBoxGeometry(0.022, 0.16, 0.018, 1, 0.004);
  const louverInstanced = new THREE.InstancedMesh(louverGeo, darkMetalMat, 4 * louversPerBlade);
  let louverIdx = 0;

  for (let row = 0; row < 4; row += 1) {
    const bladeY = 2.87 - row * 0.46;

    const blade = new THREE.Mesh(
      new RoundedBoxGeometry(1.88, 0.36, 0.13, 2, 0.014),
      trimMat,
    );
    blade.position.set(2.55, bladeY, -2.65);
    blade.castShadow = true;
    blade.receiveShadow = true;
    techGroup.add(blade);

    const bladeFace = new THREE.Mesh(
      new RoundedBoxGeometry(1.74, 0.27, 0.014, 1, 0.006),
      obsidianMat,
    );
    bladeFace.position.set(2.55, bladeY, -2.584);
    techGroup.add(bladeFace);

    // Chamfered vent louvers on left side of blade
    for (let v = 0; v < louversPerBlade; v += 1) {
      dummy.position.set(1.78 + v * 0.052, bladeY, -2.576);
      dummy.rotation.set(0, 0.25, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      louverInstanced.setMatrixAt(louverIdx, dummy.matrix);
      louverIdx += 1;
    }

    // Twin satin-brass pull handles
    [1.65, 3.45].forEach((hx) => {
      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.009, 0.009, 0.21, 10),
        brassMat,
      );
      handle.position.set(hx, bladeY, -2.558);
      techGroup.add(handle);

      [-0.085, 0.085].forEach((hy) => {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.007, 0.007, 0.032, 8),
          brassMat,
        );
        post.rotation.x = Math.PI / 2;
        post.position.set(hx, bladeY + hy, -2.574);
        techGroup.add(post);
      });
    });

    // Animated champagne-gold & sage-teal telemetry LED bars
    const isTeal = row % 2 === 0;
    const ledBarMat = new THREE.MeshStandardMaterial({
      color: isTeal ? '#5eead4' : '#f2c17e',
      emissive: new THREE.Color(isTeal ? '#38d9a9' : '#e8a864'),
      emissiveIntensity: 1.05,
      roughness: 0.22,
    });
    const ledBar = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.024, 0.018, 1, 0.005), ledBarMat);
    ledBar.position.set(2.6, bladeY + 0.04, -2.576);
    techGroup.add(ledBar);
    ledMeshes.push(ledBar);

    const subBarMat = new THREE.MeshStandardMaterial({
      color: isTeal ? '#f2c17e' : '#5eead4',
      emissive: new THREE.Color(isTeal ? '#e8a864' : '#38d9a9'),
      emissiveIntensity: 0.92,
      roughness: 0.25,
    });
    const subBar = new THREE.Mesh(
      new RoundedBoxGeometry(0.38, 0.014, 0.016, 1, 0.004),
      subBarMat,
    );
    subBar.position.set(2.5, bladeY - 0.045, -2.576);
    techGroup.add(subBar);
    ledMeshes.push(subBar);

    // 3 telemetry status pips
    for (let dot = 0; dot < 3; dot += 1) {
      const pipIsTeal = (row + dot) % 2 === 0;
      const pipMat = new THREE.MeshStandardMaterial({
        color: pipIsTeal ? '#5eead4' : '#f2c17e',
        emissive: new THREE.Color(pipIsTeal ? '#38d9a9' : '#e8a864'),
        emissiveIntensity: 1.1,
        roughness: 0.22,
      });
      const pip = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), pipMat);
      pip.position.set(3.08 + dot * 0.095, bladeY, -2.576);
      techGroup.add(pip);
      ledMeshes.push(pip);
    }
  }
  louverInstanced.instanceMatrix.needsUpdate = true;
  techGroup.add(louverInstanced);

  // Sculpted cylindrical anodized pedestal via LatheGeometry (y = 0..1.02)
  const pedestalProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.56, 0.055),
    new THREE.Vector2(0.51, 0.095),
    new THREE.Vector2(0.47, 0.24),
    new THREE.Vector2(0.455, 0.56),
    new THREE.Vector2(0.485, 0.88),
    new THREE.Vector2(0.53, 0.965),
    new THREE.Vector2(0.525, 1.005),
    new THREE.Vector2(0.48, 1.02),
    new THREE.Vector2(0.24, 1.015),
    new THREE.Vector2(0.0, 1.01),
  ];
  const pedestalBase = new THREE.Mesh(
    new THREE.LatheGeometry(pedestalProfile, 36),
    darkMetalMat,
  );
  pedestalBase.position.set(2.65, 0, -1.48);
  pedestalBase.castShadow = true;
  pedestalBase.receiveShadow = true;
  techGroup.add(pedestalBase);

  // Concentric outer satin-brass rim ring
  const pedestalOuterBrass = new THREE.Mesh(
    new THREE.TorusGeometry(0.495, 0.015, 12, 44),
    brassMat,
  );
  pedestalOuterBrass.rotation.x = Math.PI / 2;
  pedestalOuterBrass.position.set(2.65, 1.01, -1.48);
  techGroup.add(pedestalOuterBrass);

  // Glowing sage-teal emitter ring (emissiveIntensity 1.15, hover 2.15)
  const emitterRingMat = emeraldIndicatorBaseMat.clone();
  emitterRingMat.emissiveIntensity = 1.15;
  const emitterRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.39, 0.019, 12, 42),
    emitterRingMat,
  );
  emitterRing.rotation.x = Math.PI / 2;
  emitterRing.position.set(2.65, 1.022, -1.48);
  techGroup.add(emitterRing);

  // Inner brass aperture ring + glowing emitter lens disc
  const pedestalInnerBrass = new THREE.Mesh(
    new THREE.TorusGeometry(0.235, 0.011, 10, 36),
    brassMat,
  );
  pedestalInnerBrass.rotation.x = Math.PI / 2;
  pedestalInnerBrass.position.set(2.65, 1.022, -1.48);
  techGroup.add(pedestalInnerBrass);

  const apertureLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.01, 28),
    new THREE.MeshStandardMaterial({
      color: '#5eead4',
      emissive: new THREE.Color('#38d9a9'),
      emissiveIntensity: 0.92,
      roughness: 0.16,
      transparent: true,
      opacity: 0.72,
    }),
  );
  apertureLens.position.set(2.65, 1.016, -1.48);
  techGroup.add(apertureLens);

  // Floating multi-layered holographic architectural prism at [+2.65, 1.76, -1.48]
  const holoAssembly = new THREE.Group();
  holoAssembly.position.set(2.65, 1.76, -1.48);

  const hologramMat = createHologramMaterial();
  const holoInnerCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), hologramMat);
  holoAssembly.add(holoInnerCrystal);

  const holoOuterShell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), hologramMat);
  holoAssembly.add(holoOuterShell);

  const holoWireCage = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.54, 0),
    new THREE.MeshBasicMaterial({
      color: '#e8b86d',
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    }),
  );
  holoAssembly.add(holoWireCage);

  // Dual counter-rotating precision orbital rings each carrying 3 glowing micro-node octahedra
  const orbitRingA = new THREE.Group();
  orbitRingA.rotation.set(1.12, 0, 0.24);
  const ringAMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.0095, 10, 56),
    new THREE.MeshStandardMaterial({
      color: '#5eead4',
      emissive: new THREE.Color('#38d9a9'),
      emissiveIntensity: 1.05,
      roughness: 0.2,
    }),
  );
  orbitRingA.add(ringAMesh);

  const nodeGeoA = new THREE.OctahedronGeometry(0.032, 0);
  const nodeMatA = new THREE.MeshStandardMaterial({
    color: '#8ff6e6',
    emissive: new THREE.Color('#5eead4'),
    emissiveIntensity: 1.32,
    roughness: 0.18,
  });
  for (let n = 0; n < 3; n += 1) {
    const a = (n / 3) * Math.PI * 2;
    const node = new THREE.Mesh(nodeGeoA, nodeMatA);
    node.position.set(Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0);
    orbitRingA.add(node);
  }
  holoAssembly.add(orbitRingA);

  const orbitRingB = new THREE.Group();
  orbitRingB.rotation.set(-0.92, 0.42, -0.34);
  const ringBMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.57, 0.0085, 10, 52),
    new THREE.MeshStandardMaterial({
      color: '#f2c98a',
      emissive: new THREE.Color('#e8b86d'),
      emissiveIntensity: 1.05,
      roughness: 0.2,
    }),
  );
  orbitRingB.add(ringBMesh);

  const nodeGeoB = new THREE.OctahedronGeometry(0.028, 0);
  const nodeMatB = new THREE.MeshStandardMaterial({
    color: '#ffe5bd',
    emissive: new THREE.Color('#f5be7c'),
    emissiveIntensity: 1.32,
    roughness: 0.18,
  });
  for (let n = 0; n < 3; n += 1) {
    const a = (n / 3) * Math.PI * 2 + Math.PI / 3;
    const node = new THREE.Mesh(nodeGeoB, nodeMatB);
    node.position.set(Math.cos(a) * 0.57, Math.sin(a) * 0.57, 0);
    orbitRingB.add(node);
  }
  holoAssembly.add(orbitRingB);

  techGroup.add(holoAssembly);

  tagInteractive(techGroup, 'tech', interactiveMeshes);
  root.add(techGroup);

  // ==================== 5. STATION 04: GLOWING 3D YOUTUBE CREATOR WALL SIGN ====================
  const youtubeGroup = new THREE.Group();
  youtubeGroup.position.set(-3.61, 2.48, 2.12);
  youtubeGroup.rotation.y = Math.PI / 2;

  const ytHousing = new THREE.Mesh(
    new RoundedBoxGeometry(1.3, 0.82, 0.068, 2, 0.022),
    darkMetalMat,
  );
  ytHousing.castShadow = true;
  youtubeGroup.add(ytHousing);

  const ytBackplate = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 0.7, 0.016, 1, 0.014),
    obsidianMat,
  );
  ytBackplate.position.z = 0.036;
  youtubeGroup.add(ytBackplate);

  // 4 brushed-brass standoffs with machined front hex caps
  [
    [-0.56, 0.32],
    [0.56, 0.32],
    [-0.56, -0.32],
    [0.56, -0.32],
  ].forEach(([sx, sy]) => {
    const standoff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.022, 0.075, 12),
      brassMat,
    );
    standoff.rotation.x = Math.PI / 2;
    standoff.position.set(sx, sy, -0.026);
    youtubeGroup.add(standoff);

    const hexCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.014, 6),
      brassMat,
    );
    hexCap.rotation.x = Math.PI / 2;
    hexCap.position.set(sx, sy, 0.044);
    youtubeGroup.add(hexCap);
  });

  // Seamless double-halo neon crimson perimeter rail (extruded rounded-rect rings — zero boxy joints)
  const ytNeonTubeMat = new THREE.MeshStandardMaterial({
    color: '#ff3a42',
    emissive: new THREE.Color('#ff222c'),
    emissiveIntensity: 1.0,
    roughness: 0.2,
    metalness: 0.08,
  });
  const ytOuterRingGeo = new THREE.ExtrudeGeometry(
    createRoundedRectRingShape(1.2, 0.72, 0.056, 0.018),
    {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 10,
    },
  );
  const ytOuterRing = new THREE.Mesh(ytOuterRingGeo, ytNeonTubeMat);
  ytOuterRing.position.set(0, 0, 0.042);
  youtubeGroup.add(ytOuterRing);

  const ytInnerHaloMat = new THREE.MeshStandardMaterial({
    color: '#ff5c62',
    emissive: new THREE.Color('#ff2e38'),
    emissiveIntensity: 0.65,
    roughness: 0.25,
    transparent: true,
    opacity: 0.85,
  });
  const ytInnerRingGeo = new THREE.ExtrudeGeometry(
    createRoundedRectRingShape(1.132, 0.652, 0.042, 0.009),
    {
      depth: 0.009,
      bevelEnabled: false,
      curveSegments: 10,
    },
  );
  const ytInnerRing = new THREE.Mesh(ytInnerRingGeo, ytInnerHaloMat);
  ytInnerRing.position.set(0, 0, 0.044);
  youtubeGroup.add(ytInnerRing);

  // Glossy-red 3D YouTube play emblem (MeshPhysicalMaterial clearcoat 1.0)
  const ytBadgeMat = new THREE.MeshPhysicalMaterial({
    color: '#dc1e26',
    emissive: new THREE.Color('#ff1c26'),
    emissiveIntensity: 0.95,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const ytBadgeGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.56, 0.38, 0.1), {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 3,
    curveSegments: 10,
  });
  const ytBadgeMesh = new THREE.Mesh(ytBadgeGeo, ytBadgeMat);
  ytBadgeMesh.position.set(0, 0.08, 0.046);
  youtubeGroup.add(ytBadgeMesh);

  // Crisp beveled white play triangle
  const playShape = new THREE.Shape();
  playShape.moveTo(-0.075, -0.095);
  playShape.lineTo(0.11, 0);
  playShape.lineTo(-0.075, 0.095);
  playShape.closePath();

  const ytPlayMat = new THREE.MeshStandardMaterial({
    color: '#faf6f0',
    emissive: new THREE.Color('#fff5f0'),
    emissiveIntensity: 0.68,
    roughness: 0.2,
  });
  const ytPlayMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(playShape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
    }),
    ytPlayMat,
  );
  ytPlayMesh.position.set(0.012, 0.08, 0.094);
  youtubeGroup.add(ytPlayMesh);

  // Backlit acrylic @JEISON_MUGANZI nameplate
  const ytLabelBacking = new THREE.Mesh(
    new RoundedBoxGeometry(1.07, 0.18, 0.012, 1, 0.004),
    trimMat,
  );
  ytLabelBacking.position.set(0, -0.225, 0.044);
  youtubeGroup.add(ytLabelBacking);

  const ytLabelMat = new THREE.MeshStandardMaterial({
    map: youtubeLabelTex,
    emissive: new THREE.Color('#ff5a60'),
    emissiveMap: youtubeLabelTex,
    emissiveIntensity: 0.64,
    roughness: 0.18,
    metalness: 0.05,
  });
  const ytLabelMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.16), ytLabelMat);
  ytLabelMesh.position.set(0, -0.225, 0.052);
  youtubeGroup.add(ytLabelMesh);

  const ytLabelGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.165), glassMat);
  ytLabelGlass.position.set(0, -0.225, 0.056);
  youtubeGroup.add(ytLabelGlass);

  // Wall-wash crimson light synced with smooth breathing cycle
  const youtubeWallLight = new THREE.PointLight('#ff2e38', 1.2, 3.8, 1.85);
  youtubeWallLight.position.set(0, 0.04, 0.44);
  youtubeGroup.add(youtubeWallLight);

  tagInteractive(youtubeGroup, 'youtube', interactiveMeshes, 'open-youtube-channel');
  root.add(youtubeGroup);

  // ==================== 6. STATION 05: COMMS & BROADCAST CONSOLE (CONTACT) ====================
  const contactGroup = new THREE.Group();

  // Walnut-and-obsidian sideboard credenza at [+2.68, 0, +1.08]
  const credenzaToeKick = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.09, 1.72), obsidianMat);
  credenzaToeKick.position.set(2.68, 0.045, 1.08);
  contactGroup.add(credenzaToeKick);

  const credenzaToeLed = new THREE.Mesh(
    new THREE.BoxGeometry(1.04, 0.016, 1.76),
    new THREE.MeshStandardMaterial({
      color: '#f2ba78',
      emissive: new THREE.Color('#e8a864'),
      emissiveIntensity: 0.95,
      roughness: 0.28,
    }),
  );
  credenzaToeLed.position.set(2.68, 0.088, 1.08);
  contactGroup.add(credenzaToeLed);

  const credenzaBody = new THREE.Mesh(
    new RoundedBoxGeometry(1.12, 0.81, 1.84, 2, 0.018),
    obsidianMat,
  );
  credenzaBody.position.set(2.68, 0.495, 1.08);
  credenzaBody.castShadow = true;
  credenzaBody.receiveShadow = true;
  contactGroup.add(credenzaBody);

  // 16 vertical smoked-walnut slatted doors via 1 InstancedMesh on inner -X face
  const slatDoorGeo = new RoundedBoxGeometry(0.028, 0.72, 0.056, 1, 0.005);
  const slatDoorInstanced = new THREE.InstancedMesh(slatDoorGeo, walnutMat, 16);
  slatDoorInstanced.castShadow = true;
  slatDoorInstanced.receiveShadow = true;
  for (let i = 0; i < 16; i += 1) {
    const isRightDoor = i >= 8;
    const localIdx = i % 8;
    const doorStartZ = isRightDoor ? 1.16 : 0.26;
    const sz = doorStartZ + localIdx * 0.105;
    dummy.position.set(2.115, 0.495, sz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    slatDoorInstanced.setMatrixAt(i, dummy.matrix);
  }
  slatDoorInstanced.instanceMatrix.needsUpdate = true;
  contactGroup.add(slatDoorInstanced);

  // 2 slender satin-brass vertical pulls
  [1.045, 1.115].forEach((pz) => {
    const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.24, 10), brassMat);
    pull.position.set(2.082, 0.54, pz);
    contactGroup.add(pull);

    [-0.095, 0.095].forEach((py) => {
      const mount = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0055, 0.0055, 0.036, 8),
        brassMat,
      );
      mount.rotation.z = Math.PI / 2;
      mount.position.set(2.1, 0.54 + py, pz);
      contactGroup.add(mount);
    });
  });

  // Overhanging beveled walnut credenza top (top precisely at y = 0.972)
  const credenzaTop = new THREE.Mesh(
    new RoundedBoxGeometry(1.22, 0.072, 1.94, 2, 0.018),
    walnutMat,
  );
  credenzaTop.position.set(2.68, 0.936, 1.08);
  credenzaTop.castShadow = true;
  credenzaTop.receiveShadow = true;
  contactGroup.add(credenzaTop);

  // Sage-teal station hover indicator along -X edge
  const contactIndicatorMat = emeraldIndicatorBaseMat.clone();
  const contactIndicator = new THREE.Mesh(
    new RoundedBoxGeometry(0.014, 0.014, 0.82, 1, 0.004),
    contactIndicatorMat,
  );
  contactIndicator.position.set(2.066, 0.936, 1.08);
  contactGroup.add(contactIndicator);

  // Angled brushed-metal signal oscilloscope terminal at [+2.62, 0.972, +0.86]
  const commsTerminal = new THREE.Group();
  commsTerminal.position.set(2.62, 0.972, 0.86);
  commsTerminal.rotation.y = -0.58;

  const terminalFoot = new THREE.Mesh(
    new RoundedBoxGeometry(0.62, 0.032, 0.24, 1, 0.008),
    darkMetalMat,
  );
  terminalFoot.position.y = 0.016;
  terminalFoot.castShadow = true;
  commsTerminal.add(terminalFoot);

  [-0.24, 0.24].forEach((cx) => {
    const stanchion = new THREE.Mesh(
      new RoundedBoxGeometry(0.028, 0.14, 0.06, 1, 0.006),
      darkMetalMat,
    );
    stanchion.position.set(cx, 0.095, -0.02);
    commsTerminal.add(stanchion);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.038, 12), brassMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(cx, 0.15, -0.02);
    commsTerminal.add(cap);
  });

  // Tilted oscilloscope housing (rotX = -0.14 tilts screen gently upward toward camera)
  const terminalHead = new THREE.Group();
  terminalHead.position.set(0, 0.29, 0);
  terminalHead.rotation.x = -0.14;

  const terminalBody = new THREE.Mesh(
    new RoundedBoxGeometry(0.84, 0.48, 0.2, 2, 0.018),
    trimMat,
  );
  terminalBody.castShadow = true;
  terminalHead.add(terminalBody);

  const terminalBezel = new THREE.Mesh(
    new RoundedBoxGeometry(0.76, 0.41, 0.014, 1, 0.008),
    obsidianMat,
  );
  terminalBezel.position.z = 0.096;
  terminalHead.add(terminalBezel);

  // Crisp oscilloscope display (emissiveIntensity 0.72 < bloom threshold 0.88)
  const commsScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 0.32),
    new THREE.MeshStandardMaterial({
      map: commsDisplay.texture,
      emissive: new THREE.Color('#ffffff'),
      emissiveMap: commsDisplay.texture,
      emissiveIntensity: 0.72,
      roughness: 0.18,
      metalness: 0.04,
    }),
  );
  commsScreen.position.set(-0.04, 0.025, 0.105);
  terminalHead.add(commsScreen);

  // Satin-brass rotary tuning knob
  const knobCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.038, 0.012, 18),
    darkMetalMat,
  );
  knobCollar.rotation.x = Math.PI / 2;
  knobCollar.position.set(0.325, 0.09, 0.104);
  terminalHead.add(knobCollar);

  const rotaryKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.029, 0.028, 18),
    brassMat,
  );
  rotaryKnob.rotation.x = Math.PI / 2;
  rotaryKnob.position.set(0.325, 0.09, 0.118);
  terminalHead.add(rotaryKnob);

  // 3 status pips below rotary knob
  [
    { y: 0.005, color: '#38d9a9' },
    { y: -0.045, color: '#e8a864' },
    { y: -0.095, color: '#38d9a9' },
  ].forEach(({ y, color }) => {
    const pip = new THREE.Mesh(
      new THREE.SphereGeometry(0.011, 10, 8),
      new THREE.MeshStandardMaterial({
        color,
        emissive: new THREE.Color(color),
        emissiveIntensity: 1.25,
        roughness: 0.2,
      }),
    );
    pip.position.set(0.325, y, 0.105);
    terminalHead.add(pip);
  });

  // Slim emerald telemetry bar beneath display
  const commsStatusBar = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.018, 0.014, 1, 0.004),
    new THREE.MeshStandardMaterial({
      color: '#5eead4',
      emissive: new THREE.Color('#38d9a9'),
      emissiveIntensity: 1.12,
      roughness: 0.22,
    }),
  );
  commsStatusBar.position.set(-0.04, -0.172, 0.105);
  terminalHead.add(commsStatusBar);
  commsTerminal.add(terminalHead);
  contactGroup.add(commsTerminal);

  // Articulated broadcast boom mic + shock-mount + pulsing ON AIR ring at [+2.74, 0.972, +1.64]
  const micRig = new THREE.Group();
  micRig.position.set(2.74, 0.972, 1.64);

  const micClampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.064, 0.036, 18),
    obsidianMat,
  );
  micClampBase.position.y = 0.018;
  micClampBase.castShadow = true;
  micRig.add(micClampBase);

  const micClampTurret = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.04, 0.068, 16),
    brassMat,
  );
  micClampTurret.position.y = 0.068;
  micRig.add(micClampTurret);

  // Twin-strut scissor boom arm (lower & upper parallel tubes)
  [-0.018, 0.018].forEach((zOff) => {
    const lowerStrut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0075, 0.0075, 0.56, 8),
      darkMetalMat,
    );
    lowerStrut.position.set(-0.08, 0.34, -0.05 + zOff);
    lowerStrut.rotation.z = 0.28;
    lowerStrut.castShadow = true;
    micRig.add(lowerStrut);

    const upperStrut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007, 0.007, 0.45, 8),
      darkMetalMat,
    );
    upperStrut.position.set(-0.36, 0.662, -0.14 + zOff * 0.85);
    upperStrut.rotation.z = 1.3;
    upperStrut.castShadow = true;
    micRig.add(upperStrut);
  });

  // Brass elbow & wrist tension knuckles
  const boomElbow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.054, 14),
    brassMat,
  );
  boomElbow.rotation.x = Math.PI / 2;
  boomElbow.position.set(-0.156, 0.605, -0.085);
  micRig.add(boomElbow);

  const boomWrist = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.046, 14),
    brassMat,
  );
  boomWrist.rotation.x = Math.PI / 2;
  boomWrist.position.set(-0.555, 0.72, -0.195);
  micRig.add(boomWrist);

  // Suspended capsule assembly with torus cradle shock-mount & ON AIR ring
  const micHeadGroup = new THREE.Group();
  micHeadGroup.position.set(-0.56, 0.61, -0.195);
  micHeadGroup.rotation.z = 0.18;

  const micCapsule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.046, 0.18, 18),
    obsidianMat,
  );
  micCapsule.castShadow = true;
  micHeadGroup.add(micCapsule);

  const micGrille = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    brassMat,
  );
  micGrille.position.y = 0.088;
  micHeadGroup.add(micGrille);

  const micCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.051, 0.005, 8, 22),
    brassMat,
  );
  micCollar.rotation.x = Math.PI / 2;
  micCollar.position.y = 0.088;
  micHeadGroup.add(micCollar);

  // Shock-mount outer torus cradle rings + 4 cross-struts
  [-0.048, 0.038].forEach((ry) => {
    const cradleRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.082, 0.0065, 8, 24),
      darkMetalMat,
    );
    cradleRing.rotation.x = Math.PI / 2;
    cradleRing.position.y = ry;
    micHeadGroup.add(cradleRing);
  });

  for (let s = 0; s < 4; s += 1) {
    const a = (s / 4) * Math.PI * 2 + Math.PI / 4;
    const strut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.092, 6),
      brassMat,
    );
    strut.position.set(Math.cos(a) * 0.072, -0.005, Math.sin(a) * 0.072);
    micHeadGroup.add(strut);
  }

  // Warm glowing pulsing ON AIR ring
  const onAirRingMat = new THREE.MeshStandardMaterial({
    color: '#ffba6a',
    emissive: new THREE.Color('#f08a3c'),
    emissiveIntensity: 1.05,
    roughness: 0.22,
  });
  const onAirRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.056, 0.0085, 10, 24),
    onAirRingMat,
  );
  onAirRing.rotation.x = Math.PI / 2;
  onAirRing.position.y = 0.055;
  micHeadGroup.add(onAirRing);

  micRig.add(micHeadGroup);
  contactGroup.add(micRig);

  tagInteractive(contactGroup, 'contact', interactiveMeshes);
  root.add(contactGroup);

  // ==================== AMBIENT FLOATING WARM DUST MOTES ====================
  const particleCount = 90;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    particlePositions[i * 3] = Math.sin(i * 12.9898) * 3.35;
    particlePositions[i * 3 + 1] = 0.45 + ((i * 37) % 33) * 0.1;
    particlePositions[i * 3 + 2] = Math.cos(i * 78.233) * 2.55;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: '#f5c78e',
    size: 0.028,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  root.add(dustPoints);

  // ==================== 7. CALIBRATED 9-LIGHT ARCHITECTURAL RIG ====================
  // 1. Soft hemisphere ambient fill
  const hemiLight = new THREE.HemisphereLight('#b8cef0', '#261d17', 0.38);
  root.add(hemiLight);

  // 2. Warm studio key directional light (ONLY shadow caster)
  const keyLight = new THREE.DirectionalLight('#ffe2bd', 1.55);
  keyLight.position.set(4.6, 7.2, 4.8);
  keyLight.target.position.set(0, 0.8, -0.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -5.4;
  keyLight.shadow.camera.right = 5.4;
  keyLight.shadow.camera.top = 5.4;
  keyLight.shadow.camera.bottom = -5.4;
  keyLight.shadow.camera.near = 2.0;
  keyLight.shadow.camera.far = 18.5;
  keyLight.shadow.bias = -0.00035;
  keyLight.shadow.normalBias = 0.022;
  keyLight.shadow.radius = 2.6;
  root.add(keyLight);
  root.add(keyLight.target);

  // 3. Kampala golden-twilight window spot raking across floor & rug
  const twilightSpot = new THREE.SpotLight('#f5a45d', 4.8, 9.5, Math.PI * 0.34, 0.78, 1.6);
  twilightSpot.position.set(-4.1, 2.55, 0.15);
  twilightSpot.target.position.set(-0.65, 0.45, 0.25);
  root.add(twilightSpot);
  root.add(twilightSpot.target);

  // 4. Linear studio pendant pool
  const pendantLight = new THREE.PointLight('#ffdfb5', 2.1, 7.2, 1.8);
  pendantLight.position.set(-0.3, 3.22, -1.52);
  root.add(pendantLight);

  // 5. Brass task lamp local warm pool
  const deskLampLight = new THREE.PointLight('#f5ad5e', 2.5, 4.6, 1.9);
  deskLampLight.position.set(0.88, 1.56, -1.28);
  root.add(deskLampLight);

  // 6. Field notebook & achievements gallery picture-light wash
  const notebookGalleryLight = new THREE.PointLight('#ffe0b5', 2.2, 5.0, 1.8);
  notebookGalleryLight.position.set(-2.62, 2.42, -0.95);
  root.add(notebookGalleryLight);

  // 7. Holographic core sage-teal accent (smooth hover boost)
  const holoLight = new THREE.PointLight('#38d9a9', 1.95, 4.6, 1.9);
  holoLight.position.set(2.65, 1.88, -1.48);
  root.add(holoLight);

  // 8. Comms console warm accent light
  const commsLight = new THREE.PointLight('#ffd9a8', 1.65, 4.2, 1.9);
  commsLight.position.set(2.18, 1.66, 1.28);
  root.add(commsLight);

  // 9. youtubeWallLight (already added as child of youtubeGroup at [0, 0.04, 0.44])

  // ==================== ANIMATION & INTERACTION UPDATE ====================
  const indicatorRestIntensities: Record<Exclude<StationId, 'overview' | 'youtube'>, number> = {
    projects: 1.05,
    about: 1.05,
    tech: 1.15,
    contact: 1.15,
  };
  const indicatorHoverIntensities: Record<Exclude<StationId, 'overview' | 'youtube'>, number> = {
    projects: 2.25,
    about: 2.25,
    tech: 2.15,
    contact: 2.25,
  };
  const indicatorMaterials: Record<
    Exclude<StationId, 'overview' | 'youtube'>,
    THREE.MeshStandardMaterial
  > = {
    projects: projectsIndicatorMat,
    about: aboutIndicatorMat,
    tech: emitterRingMat,
    contact: contactIndicatorMat,
  };

  let displayAccumulator = 0;

  const update = (
    elapsed: number,
    delta: number,
    hoveredStation: Exclude<StationId, 'overview'> | null,
  ) => {
    const smoothLerp = Math.min(1, delta * 8);

    // Volumetric window beam shimmer
    windowBeamMat.uniforms.uTime.value = elapsed;

    // Multi-layered holographic prism & dual counter-rotating precision orbital rings
    hologramMat.uniforms.uTime.value = elapsed;
    const targetHoloHover = hoveredStation === 'tech' ? 1 : 0;
    hologramMat.uniforms.uHover.value +=
      (targetHoloHover - hologramMat.uniforms.uHover.value) * smoothLerp;

    const targetHoloLight = hoveredStation === 'tech' ? 2.5 : 1.95;
    holoLight.intensity += (targetHoloLight - holoLight.intensity) * smoothLerp;

    holoAssembly.position.y = 1.76 + Math.sin(elapsed * 1.35) * 0.052;
    holoOuterShell.rotation.y = elapsed * 0.36;
    holoOuterShell.rotation.x = Math.sin(elapsed * 0.48) * 0.22;

    holoInnerCrystal.rotation.y = -elapsed * 0.62;
    holoInnerCrystal.rotation.z = elapsed * 0.32;

    holoWireCage.rotation.y = -elapsed * 0.24;
    holoWireCage.rotation.z = elapsed * 0.16;

    orbitRingA.rotation.z = elapsed * 0.58;
    orbitRingB.rotation.z = -elapsed * 0.72;

    // Coffee steam shader
    steamMat.uniforms.uTime.value = elapsed;

    // Gentle floating warm dust motes
    dustPoints.rotation.y = elapsed * 0.024;
    dustPoints.position.y = Math.sin(elapsed * 0.42) * 0.07;

    // Systems wall telemetry LED subtle breathing
    ledMeshes.forEach((mesh, idx) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.86 + Math.sin(elapsed * 2.1 + idx * 0.85) * 0.36;
    });

    // Broadcast mic ON AIR ring gentle pulse
    onAirRingMat.emissiveIntensity =
      0.92 + Math.sin(elapsed * 2.6) * 0.34 + (hoveredStation === 'contact' ? 0.35 : 0);

    // Smooth ~4.5s breathing crimson ON/OFF wave on physical 3D YouTube wall sign
    const rawWave = Math.sin(elapsed * 1.4);
    const smoothCycle = Math.min(1, Math.max(0, (rawWave + 0.68) / 1.36));
    const easedGlow = smoothCycle * smoothCycle * (3 - 2 * smoothCycle);
    const ytHoverBoost = hoveredStation === 'youtube' ? 0.32 : 0;

    ytNeonTubeMat.emissiveIntensity = 0.2 + easedGlow * 1.28 + ytHoverBoost;
    ytInnerHaloMat.emissiveIntensity = 0.12 + easedGlow * 0.82 + ytHoverBoost * 0.5;
    ytBadgeMat.emissiveIntensity = 0.24 + easedGlow * 1.02 + ytHoverBoost;
    ytPlayMat.emissiveIntensity = 0.18 + easedGlow * 0.66 + ytHoverBoost * 0.35;
    ytLabelMat.emissiveIntensity = 0.18 + easedGlow * 0.62 + ytHoverBoost * 0.25;
    youtubeWallLight.intensity = 0.35 + easedGlow * 1.45 + ytHoverBoost * 0.65;

    // Smooth hover emphasis on station indicators
    (Object.keys(indicatorMaterials) as Exclude<StationId, 'overview' | 'youtube'>[]).forEach(
      (id) => {
        const mat = indicatorMaterials[id];
        const desired =
          hoveredStation === id ? indicatorHoverIntensities[id] : indicatorRestIntensities[id];
        mat.emissiveIntensity += (desired - mat.emissiveIntensity) * Math.min(1, delta * 10);
      },
    );

    // Throttle dynamic canvas redraws (~24 fps)
    displayAccumulator += delta;
    if (displayAccumulator >= 0.042) {
      monitorDisplay.update(elapsed, displayAccumulator);
      commsDisplay.update(elapsed);
      displayAccumulator = 0;
    }
  };

  const dispose = () => {
    monitorDisplay.dispose();
    commsDisplay.dispose();
    disposableTextures.forEach((tex) => tex.dispose());

    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>(sharedBaseMaterials);

    root.traverse((obj) => {
      if (obj instanceof THREE.InstancedMesh) {
        geometries.add(obj.geometry);
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => materials.add(m));
        } else {
          materials.add(obj.material);
        }
        obj.dispose();
      } else if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        geometries.add(obj.geometry);
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => materials.add(m));
        } else {
          materials.add(obj.material);
        }
      }
    });

    geometries.forEach((geo) => geo.dispose());
    materials.forEach((mat) => mat.dispose());
  };

  return {
    root,
    interactiveMeshes,
    stationGroups: {
      projects: projectsGroup,
      about: aboutGroup,
      tech: techGroup,
      youtube: youtubeGroup,
      contact: contactGroup,
    },
    monitorDisplay,
    commsDisplay,
    update,
    dispose,
  };
}
