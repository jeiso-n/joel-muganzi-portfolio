import * as THREE from 'three';
import { DEVELOPER_BADGES, type DeveloperBadge } from '../data/badges';
import type { MonitorDisplayPayload, ProjectRecord } from '../types/workshop';

const PALETTE = {
  obsidian: '#080A0F',
  obsidianPanel: '#090C12',
  slateDark: '#11151E',
  slateMid: '#181E2B',
  champagne: '#E8B86D',
  champagneGlow: '#F2C98A',
  sageTeal: '#5EEAD4',
  ivory: '#F5F1EA',
  mutedText: '#9AA5B8',
  softText: '#C5CEDD',
} as const;

export function projectToMonitorPayload(project: ProjectRecord): MonitorDisplayPayload {
  return {
    index: project.index,
    totalLabel: `PROJECT ${project.index} OF 05`,
    name: project.name,
    tagline: project.tagline,
    accent: project.screenTheme.accent,
    secondary: project.screenTheme.secondary,
    badge: project.screenTheme.badge,
    previewImageUrl: project.screenTheme.previewImageUrl,
    facts: project.screenTheme.facts,
    modules: project.screenTheme.modules,
  };
}

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for procedural texture.');
  }
  return [canvas, ctx];
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function configureTexture(
  canvas: HTMLCanvasElement,
  options?: {
    repeat?: [number, number];
    anisotropy?: number;
  },
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = options?.anisotropy ?? 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  if (options?.repeat) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(options.repeat[0], options.repeat[1]);
  }
  return texture;
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) return;

  const srcAspect = srcW / srcH;
  const dstAspect = w / h;
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;

  if (srcAspect > dstAspect) {
    sw = srcH * dstAspect;
    sx = (srcW - sw) * 0.5;
  } else {
    sh = srcW / dstAspect;
    sy = (srcH - sh) * 0.5;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) return;

  const scale = Math.min(w / srcW, h / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const drawX = x + (w - drawW) * 0.5;
  const drawY = y + (h - drawH) * 0.5;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed.trimEnd()}…`;
}

/**
 * 1024x1024 deep rich smoked walnut with fine wood fiber streaks,
 * subtle warm satin tonal variation, and architectural plank seam lines.
 */
export function createWalnutTexture(): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = createCanvas(size, size);
  const rand = seededRandom(4109);

  // Warm smoked walnut base gradient
  const baseGrad = ctx.createLinearGradient(0, 0, size, size);
  baseGrad.addColorStop(0, '#2C1E15');
  baseGrad.addColorStop(0.5, '#37251A');
  baseGrad.addColorStop(1, '#281B12');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal architectural walnut planks (4 seamless bands)
  const plankCount = 4;
  const plankH = size / plankCount;
  const plankTones = [
    'rgba(58, 38, 25, 0.28)',
    'rgba(34, 22, 14, 0.24)',
    'rgba(66, 44, 29, 0.22)',
    'rgba(40, 26, 17, 0.26)',
  ];
  for (let p = 0; p < plankCount; p += 1) {
    const py = p * plankH;
    ctx.fillStyle = plankTones[p];
    ctx.fillRect(0, py, size, plankH);

    // Soft satin sheen wash across each plank
    const sheen = ctx.createLinearGradient(0, py, size, py + plankH * 0.4);
    sheen.addColorStop(0, 'rgba(232, 184, 109, 0.02)');
    sheen.addColorStop(0.45, 'rgba(232, 184, 109, 0.055)');
    sheen.addColorStop(1, 'rgba(14, 9, 6, 0.08)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, py, size, plankH);
  }

  // Fine flowing wood fiber streaks
  const fiberCount = 360;
  for (let i = 0; i < fiberCount; i += 1) {
    const yBase = (i / fiberCount) * size;
    const plankIdx = Math.floor(yBase / plankH);
    const phase = plankIdx * 2.1 + rand() * 6.28;
    const amp = 2.2 + rand() * 5.8;
    const freq = 0.006 + rand() * 0.008;
    const isLight = rand() > 0.44;
    const r = isLight ? 78 + Math.floor(rand() * 26) : 24 + Math.floor(rand() * 18);
    const g = isLight ? 52 + Math.floor(rand() * 18) : 15 + Math.floor(rand() * 12);
    const b = isLight ? 33 + Math.floor(rand() * 12) : 10 + Math.floor(rand() * 8);
    const alpha = 0.16 + rand() * 0.28;

    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 0.8 + rand() * 2.2;
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    for (let x = 0; x <= size; x += 32) {
      const wave =
        Math.sin(x * freq + phase) * amp +
        Math.cos(x * freq * 0.5 - phase * 0.7) * (amp * 0.35);
      ctx.lineTo(x, yBase + wave);
    }
    ctx.stroke();
  }

  // Tactile micro wood pores
  for (let i = 0; i < 950; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 8 + rand() * 26;
    ctx.fillStyle =
      i % 3 === 0 ? 'rgba(15, 9, 6, 0.28)' : 'rgba(128, 86, 54, 0.12)';
    ctx.fillRect(x, y, len, 1.1);
  }

  // Crisp plank seam lines with subtle bevel catch-light
  for (let p = 1; p < plankCount; p += 1) {
    const seamY = Math.round(p * plankH);
    ctx.fillStyle = 'rgba(11, 7, 4, 0.62)';
    ctx.fillRect(0, seamY - 1, size, 2);
    ctx.fillStyle = 'rgba(218, 168, 114, 0.09)';
    ctx.fillRect(0, seamY + 1, size, 1);
  }

  return configureTexture(canvas, { repeat: [2, 1.5], anisotropy: 8 });
}

/**
 * 1024x1024 honed dark basalt-terrazzo slab (#141821) with delicate champagne,
 * warm sand, and mineral stone flecks + fine architectural tile joints.
 */
export function createTerrazzoTexture(): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = createCanvas(size, size);
  const rand = seededRandom(8821);

  ctx.fillStyle = '#141821';
  ctx.fillRect(0, 0, size, size);

  // Subtle honed stone tonal mottling
  for (let i = 0; i < 48; i += 1) {
    const cx = rand() * size;
    const cy = rand() * size;
    const radius = 80 + rand() * 170;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
    const tone = i % 2 === 0 ? 'rgba(30, 36, 50, 0.16)' : 'rgba(9, 12, 18, 0.18)';
    g.addColorStop(0, tone);
    g.addColorStop(1, 'rgba(20, 24, 33, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }

  // Angular stone aggregate flecks (basalt, warm sand, champagne quartz, faint sage mineral)
  const mineralColors = [
    'rgba(32, 39, 54, 0.72)',
    'rgba(10, 13, 20, 0.62)',
    'rgba(224, 208, 185, 0.14)',
    'rgba(232, 184, 109, 0.21)',
    'rgba(245, 241, 234, 0.11)',
    'rgba(94, 234, 212, 0.085)',
  ];

  for (let i = 0; i < 1250; i += 1) {
    const cx = rand() * size;
    const cy = rand() * size;
    const sides = 3 + Math.floor(rand() * 3);
    const radius = 1.1 + Math.pow(rand(), 2.2) * 5.2;
    const rot = rand() * Math.PI * 2;

    ctx.fillStyle = mineralColors[Math.floor(rand() * mineralColors.length)];
    ctx.beginPath();
    for (let s = 0; s < sides; s += 1) {
      const angle = rot + (s / sides) * Math.PI * 2;
      const jitter = radius * (0.65 + rand() * 0.55);
      const px = cx + Math.cos(angle) * jitter;
      const py = cy + Math.sin(angle) * jitter;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Fine architectural honed tile joints (4x4 grid)
  const step = 256;
  for (let pos = 0; pos <= size; pos += step) {
    ctx.fillStyle = 'rgba(6, 8, 13, 0.68)';
    ctx.fillRect(pos, 0, 2, size);
    ctx.fillRect(0, pos, size, 2);

    ctx.fillStyle = 'rgba(232, 184, 109, 0.048)';
    ctx.fillRect(pos + 2, 0, 1, size);
    ctx.fillRect(0, pos + 2, size, 1);
  }

  return configureTexture(canvas, { repeat: [3, 3], anisotropy: 8 });
}

/**
 * 512x512 subtle matte Venetian architectural plaster in deep warm charcoal-slate (#1A202D)
 * with soft trowel tonal variation so studio walls catch raking light organically.
 */
export function createWallPlasterTexture(): THREE.CanvasTexture {
  const size = 512;
  const [canvas, ctx] = createCanvas(size, size);
  const rand = seededRandom(3047);

  ctx.fillStyle = '#1A202D';
  ctx.fillRect(0, 0, size, size);

  // Soft Venetian trowel clouds
  for (let i = 0; i < 85; i += 1) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rx = 45 + rand() * 110;
    const ry = 22 + rand() * 64;
    const angle = (rand() - 0.5) * 1.1;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
    const roll = rand();
    if (roll < 0.45) {
      grad.addColorStop(0, 'rgba(34, 41, 56, 0.26)');
    } else if (roll < 0.85) {
      grad.addColorStop(0, 'rgba(17, 21, 31, 0.28)');
    } else {
      grad.addColorStop(0, 'rgba(232, 184, 109, 0.025)');
    }
    grad.addColorStop(1, 'rgba(26, 32, 45, 0)');
    ctx.fillStyle = grad;
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Fine mineral plaster micro-grain
  for (let i = 0; i < 2400; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const alpha = 0.025 + rand() * 0.04;
    ctx.fillStyle =
      i % 2 === 0
        ? `rgba(245, 241, 234, ${alpha.toFixed(3)})`
        : `rgba(8, 10, 15, ${(alpha * 1.6).toFixed(3)})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  return configureTexture(canvas, { repeat: [2, 2], anisotropy: 4 });
}

/**
 * 1024x1024 refined woven obsidian-charcoal designer rug with double
 * champagne-gold hairline architectural framing and herringbone micro-weave.
 */
export function createRugTexture(): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = createCanvas(size, size);

  const baseGrad = ctx.createRadialGradient(size * 0.5, size * 0.5, 80, size * 0.5, size * 0.5, size * 0.72);
  baseGrad.addColorStop(0, '#181E2B');
  baseGrad.addColorStop(0.75, '#131823');
  baseGrad.addColorStop(1, '#0F131C');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle herringbone wool micro-weave
  const cellW = 16;
  const cellH = 8;
  ctx.lineWidth = 1.25;
  for (let row = 0; row < size / cellH; row += 1) {
    const y = row * cellH;
    for (let col = 0; col < size / cellW; col += 1) {
      const x = col * cellW;
      const even = (row + col) % 2 === 0;
      ctx.strokeStyle = even
        ? 'rgba(245, 241, 234, 0.036)'
        : 'rgba(8, 10, 15, 0.22)';
      ctx.beginPath();
      if (col % 2 === 0) {
        ctx.moveTo(x, y + cellH);
        ctx.lineTo(x + cellW, y);
      } else {
        ctx.moveTo(x, y);
        ctx.lineTo(x + cellW, y + cellH);
      }
      ctx.stroke();
    }
  }

  // Subtle woven inner field sheen
  ctx.fillStyle = 'rgba(232, 184, 109, 0.024)';
  ctx.fillRect(88, 88, size - 176, size - 176);

  // Double champagne-gold hairline architectural framing
  ctx.strokeStyle = 'rgba(232, 184, 109, 0.56)';
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, size - 84, size - 84);

  ctx.strokeStyle = 'rgba(232, 184, 109, 0.24)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(64, 64, size - 128, size - 128);

  ctx.strokeStyle = 'rgba(245, 241, 234, 0.11)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(86, 86, size - 172, size - 172);

  // Architectural corner L-accents
  const cornerLen = 36;
  const inset = 53;
  ctx.strokeStyle = PALETTE.champagne;
  ctx.lineWidth = 2.6;
  const corners: [number, number, number, number][] = [
    [inset, inset, 1, 1],
    [size - inset, inset, -1, 1],
    [inset, size - inset, 1, -1],
    [size - inset, size - inset, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * cornerLen, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * cornerLen);
    ctx.stroke();
  });

  // Soft woven edge shading
  const edgeShade = ctx.createLinearGradient(0, 0, 0, 28);
  edgeShade.addColorStop(0, 'rgba(6, 8, 12, 0.55)');
  edgeShade.addColorStop(1, 'rgba(6, 8, 12, 0)');
  ctx.fillStyle = edgeShade;
  ctx.fillRect(0, 0, size, 28);

  return configureTexture(canvas, { anisotropy: 8 });
}

/**
 * 1024x680 crisp warm ivory dot-grid field journal (#F3EDE2) with subtle binding shadow,
 * refined typography, and clean architectural diagram sketch.
 */
export function createNotebookTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 680;
  const [canvas, ctx] = createCanvas(w, h);

  // Archival warm ivory paper base
  ctx.fillStyle = '#F3EDE2';
  ctx.fillRect(0, 0, w, h);

  // Subtle paper page warmth vignette
  const paperTint = ctx.createRadialGradient(w * 0.5, h * 0.5, 160, w * 0.5, h * 0.5, 620);
  paperTint.addColorStop(0, 'rgba(255, 252, 246, 0.16)');
  paperTint.addColorStop(1, 'rgba(176, 158, 134, 0.14)');
  ctx.fillStyle = paperTint;
  ctx.fillRect(0, 0, w, h);

  // Center spine binding shadow
  const crease = ctx.createLinearGradient(468, 0, 556, 0);
  crease.addColorStop(0, 'rgba(26, 20, 14, 0)');
  crease.addColorStop(0.45, 'rgba(26, 20, 14, 0.16)');
  crease.addColorStop(0.5, 'rgba(18, 13, 9, 0.28)');
  crease.addColorStop(0.55, 'rgba(26, 20, 14, 0.15)');
  crease.addColorStop(1, 'rgba(26, 20, 14, 0)');
  ctx.fillStyle = crease;
  ctx.fillRect(468, 0, 88, h);

  // Spine binding seam stitches
  ctx.strokeStyle = 'rgba(40, 32, 24, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([10, 14]);
  ctx.beginPath();
  ctx.moveTo(512, 24);
  ctx.lineTo(512, h - 24);
  ctx.stroke();
  ctx.setLineDash([]);

  // Crisp architectural dot-grid on both spreads
  ctx.fillStyle = 'rgba(32, 40, 54, 0.16)';
  for (let x = 44; x < w - 36; x += 28) {
    if (Math.abs(x - 512) < 34) continue;
    for (let y = 44; y < h - 36; y += 28) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // ===== LEFT PAGE: FIELD NOTES IDENTITY =====
  ctx.fillStyle = '#151B26';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('FIELD NOTES // 02', 52, 90);

  // Champagne-bronze accent rule
  ctx.fillStyle = '#C68232';
  ctx.fillRect(52, 106, 224, 4);
  ctx.fillStyle = '#198B7A';
  ctx.fillRect(284, 106, 42, 4);

  ctx.fillStyle = '#1A2232';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('JOEL MUGANZI', 52, 166);

  ctx.font = 'bold 19px monospace';
  ctx.fillStyle = '#3F4B5E';
  ctx.fillText('VICTORIA UNIVERSITY', 52, 204);
  ctx.fillText('AI + SECURE WORKFLOWS', 52, 242);
  ctx.fillText('BLENDER & 3D CRAFT', 52, 280);

  // Small structured annotation card on left bottom
  ctx.strokeStyle = 'rgba(26, 34, 50, 0.24)';
  ctx.lineWidth = 1.6;
  traceRoundedRect(ctx, 52, 322, 404, 282, 8);
  ctx.stroke();

  ctx.fillStyle = '#B87228';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('ENGINEERING DISCIPLINE LOG', 74, 356);

  const noteLines = [
    ['01', 'Inspect architecture before editing'],
    ['02', 'Least-privilege secure boundaries'],
    ['03', 'Automated tests + browser verification'],
    ['04', 'Spatial UX inspired by Blender 3D'],
    ['05', 'Teach SQL fundamentals clearly'],
  ];
  noteLines.forEach(([num, line], idx) => {
    const ny = 398 + idx * 42;
    ctx.fillStyle = '#198B7A';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(num, 74, ny);

    ctx.fillStyle = '#2B3548';
    ctx.font = '16px sans-serif';
    ctx.fillText(line, 112, ny);

    ctx.strokeStyle = 'rgba(32, 41, 56, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(74, ny + 12);
    ctx.lineTo(434, ny + 12);
    ctx.stroke();
  });

  // ===== RIGHT PAGE: ARCHITECTURAL DIAGRAM SKETCH =====
  ctx.fillStyle = '#151B26';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('SYSTEMS BLUEPRINT SKETCH', 574, 88);

  ctx.strokeStyle = '#1E2738';
  ctx.lineWidth = 2.4;
  traceRoundedRect(ctx, 574, 112, 396, 204, 10);
  ctx.stroke();

  // SPEC box
  ctx.fillStyle = 'rgba(198, 130, 50, 0.12)';
  traceRoundedRect(ctx, 600, 152, 102, 118, 6);
  ctx.fill();
  ctx.strokeStyle = '#B87228';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // BUILD box
  ctx.fillStyle = 'rgba(26, 34, 50, 0.08)';
  traceRoundedRect(ctx, 722, 152, 102, 118, 6);
  ctx.fill();
  ctx.strokeStyle = '#2A364B';
  ctx.stroke();

  // VERIFY box
  ctx.fillStyle = 'rgba(25, 139, 122, 0.12)';
  traceRoundedRect(ctx, 844, 152, 102, 118, 6);
  ctx.fill();
  ctx.strokeStyle = '#198B7A';
  ctx.stroke();

  // Connecting arrows
  ctx.strokeStyle = '#1E2738';
  ctx.lineWidth = 2;
  [
    [702, 211, 722, 211],
    [824, 211, 844, 211],
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  ctx.fillStyle = '#18202C';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SPEC', 651, 216);
  ctx.fillText('BUILD', 773, 216);
  ctx.fillText('VERIFY', 895, 216);
  ctx.textAlign = 'left';

  // Lower right technical notes
  ctx.fillStyle = '#198B7A';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('MYSQL WORKBENCH LAB', 574, 368);

  ctx.fillStyle = '#B87228';
  ctx.fillRect(574, 380, 192, 3);

  ctx.strokeStyle = 'rgba(32, 41, 56, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const y = 422 + i * 36;
    ctx.beginPath();
    ctx.moveTo(574, y);
    ctx.lineTo(890 + ((i * 37) % 72), y);
    ctx.stroke();
  }

  // Page index footer
  ctx.fillStyle = 'rgba(44, 54, 70, 0.55)';
  ctx.font = '14px monospace';
  ctx.fillText('KAMPALA // ATELIER', 52, 644);
  ctx.textAlign = 'right';
  ctx.fillText('02 / 05', 970, 644);
  ctx.textAlign = 'left';

  return configureTexture(canvas, { anisotropy: 8 });
}

/**
 * 1024x1024 cinematic Kampala golden-twilight horizon — deep twilight navy zenith
 * transitioning into dusky plum and warm apricot-amber sunset glow behind layered
 * silhouetted hills and softly glowing warm building windows.
 */
export function createSkylineWindowTexture(): THREE.CanvasTexture {
  const size = 1024;
  const [canvas, ctx] = createCanvas(size, size);
  const rand = seededRandom(2026);

  // Cinematic golden-twilight atmospheric sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, size);
  skyGrad.addColorStop(0.0, '#070B16');
  skyGrad.addColorStop(0.28, '#101830');
  skyGrad.addColorStop(0.52, '#2B1F38');
  skyGrad.addColorStop(0.7, '#6D3A3C');
  skyGrad.addColorStop(0.84, '#CC7B46');
  skyGrad.addColorStop(0.94, '#F1B672');
  skyGrad.addColorStop(1.0, '#F7CE92');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, size, size);

  // Luminous golden twilight solar glow centered slightly right on horizon
  const sunGlow = ctx.createRadialGradient(
    size * 0.62,
    size * 0.84,
    18,
    size * 0.62,
    size * 0.84,
    size * 0.56,
  );
  sunGlow.addColorStop(0, 'rgba(255, 220, 160, 0.62)');
  sunGlow.addColorStop(0.32, 'rgba(240, 152, 86, 0.34)');
  sunGlow.addColorStop(0.7, 'rgba(128, 58, 72, 0.12)');
  sunGlow.addColorStop(1, 'rgba(12, 16, 30, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, size, size);

  // Subtle high-altitude twilight clouds catching apricot under-light
  for (let i = 0; i < 8; i += 1) {
    const cx = 80 + rand() * 860;
    const cy = 280 + rand() * 340;
    const cw = 150 + rand() * 240;
    const ch = 12 + rand() * 18;
    const cloudGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, cw * 0.6);
    cloudGrad.addColorStop(0, 'rgba(244, 186, 126, 0.16)');
    cloudGrad.addColorStop(0.55, 'rgba(130, 74, 86, 0.08)');
    cloudGrad.addColorStop(1, 'rgba(43, 31, 56, 0)');
    ctx.fillStyle = cloudGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw * 0.5, ch, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp evening stars in upper twilight navy zenith
  for (let i = 0; i < 68; i += 1) {
    const sx = rand() * size;
    const sy = rand() * 420;
    const starAlpha = (1 - sy / 440) * (0.25 + rand() * 0.65);
    const starSize = rand() > 0.86 ? 2.4 : 1.4;
    ctx.fillStyle = `rgba(245, 241, 234, ${starAlpha.toFixed(3)})`;
    ctx.fillRect(sx, sy, starSize, starSize);
  }

  // Distant Kampala misty plum-indigo hill range
  ctx.fillStyle = '#261E31';
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.lineTo(0, 728);
  ctx.quadraticCurveTo(210, 650, 440, 704);
  ctx.quadraticCurveTo(720, 752, 1024, 668);
  ctx.lineTo(1024, size);
  ctx.closePath();
  ctx.fill();

  // Mid-ground silhouetted hills
  ctx.fillStyle = '#151624';
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.lineTo(0, 774);
  ctx.quadraticCurveTo(180, 712, 390, 762);
  ctx.quadraticCurveTo(640, 816, 860, 746);
  ctx.quadraticCurveTo(960, 722, 1024, 750);
  ctx.lineTo(1024, size);
  ctx.closePath();
  ctx.fill();

  // Warm atmospheric horizon mist between mid hills and foreground skyline
  const mist = ctx.createLinearGradient(0, 720, 0, 860);
  mist.addColorStop(0, 'rgba(241, 178, 108, 0.14)');
  mist.addColorStop(1, 'rgba(10, 13, 21, 0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 720, size, 140);

  // Foreground Kampala skyline architectural silhouettes + softly glowing windows
  const buildings: [number, number, number, number][] = [
    [24, 738, 66, 286],
    [102, 690, 84, 334],
    [198, 756, 78, 268],
    [288, 664, 92, 360],
    [392, 714, 72, 310],
    [478, 636, 104, 388],
    [596, 684, 88, 340],
    [696, 624, 96, 400],
    [806, 702, 86, 322],
    [906, 742, 94, 282],
  ];

  buildings.forEach(([bx, by, bw, bh], idx) => {
    ctx.fillStyle = '#0A0D15';
    ctx.fillRect(bx, by, bw, bh);

    // Subtle warm sunset rim catch-light along rooftop
    ctx.fillStyle = 'rgba(242, 201, 138, 0.22)';
    ctx.fillRect(bx, by, bw, 2);

    // Occasional sleek rooftop spire
    if (idx === 3 || idx === 5 || idx === 7) {
      ctx.fillStyle = '#0A0D15';
      ctx.fillRect(bx + bw * 0.5 - 2, by - 26, 4, 26);
      ctx.fillStyle = 'rgba(242, 201, 138, 0.72)';
      ctx.fillRect(bx + bw * 0.5 - 2, by - 28, 4, 4);
    }

    // Softly glowing warm windows
    for (let wy = by + 18; wy < size - 48; wy += 24) {
      for (let wx = bx + 12; wx < bx + bw - 14; wx += 18) {
        const lit = rand();
        if (lit > 0.38) {
          const isWarmIvory = lit > 0.72;
          const isCoolAccent = lit < 0.43;
          ctx.fillStyle = isCoolAccent
            ? 'rgba(94, 234, 212, 0.34)'
            : isWarmIvory
              ? 'rgba(248, 224, 182, 0.66)'
              : 'rgba(232, 184, 109, 0.54)';
          ctx.fillRect(wx, wy, 7, 10);
        }
      }
    }
  });

  return configureTexture(canvas, { anisotropy: 8 });
}

/**
 * 1024x512 luxury brushed obsidian-and-champagne architectural studio plaque.
 */
export function createPlaqueTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const [canvas, ctx] = createCanvas(w, h);

  // Satin brushed obsidian background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0C1018');
  bg.addColorStop(0.5, '#141A26');
  bg.addColorStop(1, '#0A0D14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Fine horizontal brushed metal grain
  for (let y = 0; y < h; y += 2) {
    const alpha = 0.015 + (Math.sin(y * 0.45) * 0.5 + 0.5) * 0.02;
    ctx.fillStyle = `rgba(245, 241, 234, ${alpha.toFixed(3)})`;
    ctx.fillRect(0, y, w, 1);
  }

  // Soft champagne corner wash
  const wash = ctx.createRadialGradient(w * 0.16, h * 0.18, 20, w * 0.16, h * 0.18, 520);
  wash.addColorStop(0, 'rgba(232, 184, 109, 0.12)');
  wash.addColorStop(1, 'rgba(232, 184, 109, 0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);

  // Double champagne-gold architectural frame
  ctx.strokeStyle = PALETTE.champagne;
  ctx.lineWidth = 6;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  ctx.strokeStyle = 'rgba(232, 184, 109, 0.28)';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(42, 42, w - 84, h - 84);

  // Brushed brass corner mount pins
  [
    [56, 56],
    [w - 56, 56],
    [56, h - 56],
    [w - 56, h - 56],
  ].forEach(([px, py]) => {
    ctx.fillStyle = PALETTE.champagne;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Typography
  ctx.fillStyle = PALETTE.champagne;
  ctx.font = 'bold 28px monospace';
  ctx.fillText('KAMPALA // DIGITAL ATELIER', 84, 134);

  ctx.fillStyle = PALETTE.ivory;
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('BUILD WITH AI.', 84, 244);
  ctx.fillText('SHIP WITH CARE.', 84, 326);

  // Subtle champagne-to-sage accent divider
  const ruleGrad = ctx.createLinearGradient(84, 0, 560, 0);
  ruleGrad.addColorStop(0, PALETTE.champagne);
  ruleGrad.addColorStop(0.65, PALETTE.sageTeal);
  ruleGrad.addColorStop(1, 'rgba(94, 234, 212, 0)');
  ctx.fillStyle = ruleGrad;
  ctx.fillRect(84, 362, 476, 3);

  ctx.fillStyle = PALETTE.sageTeal;
  ctx.font = 'bold 26px monospace';
  ctx.fillText('DESIGN  ·  SECURE  ·  VERIFY', 84, 422);

  return configureTexture(canvas, { anisotropy: 8 });
}

/**
 * 512x896 refined vertical architectural workflow card for the side monitor
 * (6 steps of AI Engineering Workflow with crisp champagne-gold & sage-teal accents).
 */
export function createSideCodeTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 896;
  const [canvas, ctx] = createCanvas(w, h);

  ctx.fillStyle = PALETTE.obsidianPanel;
  ctx.fillRect(0, 0, w, h);

  // Subtle blueprint grid
  ctx.strokeStyle = 'rgba(245, 241, 234, 0.025)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Header panel
  ctx.fillStyle = PALETTE.slateDark;
  ctx.fillRect(0, 0, w, 86);

  const headerLine = ctx.createLinearGradient(0, 0, w, 0);
  headerLine.addColorStop(0, PALETTE.champagne);
  headerLine.addColorStop(0.7, PALETTE.sageTeal);
  headerLine.addColorStop(1, 'rgba(94, 234, 212, 0.2)');
  ctx.fillStyle = headerLine;
  ctx.fillRect(0, 84, w, 2.5);

  ctx.fillStyle = PALETTE.sageTeal;
  ctx.beginPath();
  ctx.arc(34, 36, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.champagne;
  ctx.font = 'bold 19px monospace';
  ctx.fillText('AI ENGINEERING WORKFLOW', 52, 42);

  ctx.fillStyle = PALETTE.mutedText;
  ctx.font = '14px monospace';
  ctx.fillText('STRUCTURED HUMAN-IN-THE-LOOP', 52, 68);

  const steps: [string, string, string][] = [
    ['01', 'INSPECT FIRST', 'Read repo, architecture & constraints'],
    ['02', 'CLEAR SCOPE', 'Define bounded specs & acceptance criteria'],
    ['03', 'SAFE BOUNDARIES', 'Least privilege & zero exposed secrets'],
    ['04', 'IMPLEMENT', 'Focused modular changes with clean types'],
    ['05', 'VERIFY', 'Automated tests, builds & browser QA'],
    ['06', 'DELIVER', 'Small milestone commits pushed to GitHub'],
  ];

  steps.forEach(([num, title, desc], idx) => {
    const cardY = 114 + idx * 116;
    const isGold = idx % 2 === 0;
    const accent = isGold ? PALETTE.champagne : PALETTE.sageTeal;

    traceRoundedRect(ctx, 26, cardY, w - 52, 98, 12);
    ctx.fillStyle = 'rgba(20, 26, 38, 0.92)';
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? 'rgba(232, 184, 109, 0.45)' : 'rgba(245, 241, 234, 0.1)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Left vertical accent pill
    traceRoundedRect(ctx, 38, cardY + 18, 4, 62, 2);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.fillStyle = accent;
    ctx.font = 'bold 17px monospace';
    ctx.fillText(num, 56, cardY + 40);

    ctx.fillStyle = PALETTE.ivory;
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText(title, 96, cardY + 40);

    ctx.fillStyle = PALETTE.softText;
    ctx.font = '16px sans-serif';
    ctx.fillText(desc, 56, cardY + 74, w - 100);
  });

  // Footer band
  ctx.fillStyle = 'rgba(17, 21, 30, 0.92)';
  ctx.fillRect(0, h - 62, w, 62);
  ctx.fillStyle = 'rgba(232, 184, 109, 0.24)';
  ctx.fillRect(0, h - 62, w, 1.5);

  ctx.fillStyle = PALETTE.champagneGlow;
  ctx.font = 'bold 15px monospace';
  ctx.fillText('HUMAN OVERSIGHT ON EVERY STEP', 28, h - 25);

  return configureTexture(canvas, { anisotropy: 8 });
}

/**
 * 1280x640 ultra-sharp luxury dark-atelier monitor display with warm obsidian canvas,
 * champagne-gold & sage-teal accents, rounded screenshot preview frame, crisp metric pills,
 * and smooth scanline project switch transition.
 */
export class DynamicMonitorDisplay {
  public readonly canvas: HTMLCanvasElement;
  public readonly texture: THREE.CanvasTexture;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly imageCache = new Map<string, HTMLImageElement>();
  private content: MonitorDisplayPayload;
  private transitionFlash = 0;

  constructor(initialProject: ProjectRecord) {
    const [canvas, ctx] = createCanvas(1280, 640);
    this.canvas = canvas;
    this.ctx = ctx;
    this.content = projectToMonitorPayload(initialProject);
    this.texture = configureTexture(canvas, { anisotropy: 8 });
    this.preloadPreview(this.content);
    this.render(0);
  }

  private preloadPreview(payload: MonitorDisplayPayload): void {
    const url = payload.previewImageUrl;
    if (!url || this.imageCache.has(url) || typeof Image === 'undefined') return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.imageCache.set(url, img);
      this.render(0);
    };
    img.src = url;
  }

  public setDisplayContent(payload: MonitorDisplayPayload): void {
    this.content = payload;
    this.transitionFlash = 1;
    this.preloadPreview(payload);
    this.render(0);
  }

  public setProject(project: ProjectRecord): void {
    this.setDisplayContent(projectToMonitorPayload(project));
  }

  public update(elapsedTime: number, delta: number): void {
    if (this.transitionFlash > 0) {
      this.transitionFlash = Math.max(0, this.transitionFlash - delta * 2.8);
      this.render(elapsedTime);
    }
  }

  private render(_time: number): void {
    const { ctx, content } = this;
    const w = 1280;
    const h = 640;

    // Warm obsidian base canvas
    ctx.fillStyle = PALETTE.obsidianPanel;
    ctx.fillRect(0, 0, w, h);

    // Subtle luxury ambient corner illumination
    const ambient = ctx.createRadialGradient(180, 120, 40, 180, 120, 760);
    ambient.addColorStop(0, 'rgba(232, 184, 109, 0.08)');
    ambient.addColorStop(0.55, 'rgba(94, 234, 212, 0.03)');
    ambient.addColorStop(1, 'rgba(9, 12, 18, 0)');
    ctx.fillStyle = ambient;
    ctx.fillRect(0, 0, w, h);

    // Fine blueprint coordinate grid
    ctx.strokeStyle = 'rgba(245, 241, 234, 0.028)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Header chrome bar
    ctx.fillStyle = PALETTE.slateDark;
    ctx.fillRect(0, 0, w, 68);

    const barAccent = ctx.createLinearGradient(0, 0, w, 0);
    barAccent.addColorStop(0, content.accent || PALETTE.champagne);
    barAccent.addColorStop(0.55, content.secondary || PALETTE.sageTeal);
    barAccent.addColorStop(1, 'rgba(232, 184, 109, 0.14)');
    ctx.fillStyle = barAccent;
    ctx.fillRect(0, 66, w, 2.5);

    // Status beacon dot
    ctx.fillStyle = content.accent || PALETTE.champagne;
    ctx.beginPath();
    ctx.arc(38, 34, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.champagneGlow;
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`STATION 01 // ${content.badge}`, 58, 41, 860);

    // Right-aligned total badge pill
    traceRoundedRect(ctx, w - 252, 16, 216, 36, 18);
    ctx.fillStyle = 'rgba(24, 30, 43, 0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 184, 109, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = PALETTE.ivory;
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(content.totalLabel, w - 144, 40, 196);
    ctx.textAlign = 'left';

    const previewImg = content.previewImageUrl
      ? this.imageCache.get(content.previewImageUrl)
      : undefined;

    if (previewImg) {
      // Split showcase with genuine live preview screenshot inside crisp rounded frame
      ctx.fillStyle = PALETTE.ivory;
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(truncateText(ctx, content.name.toUpperCase(), 532), 40, 124);

      ctx.fillStyle = PALETTE.softText;
      ctx.font = '19px sans-serif';
      ctx.fillText(truncateText(ctx, content.tagline, 532), 40, 162);

      // Metric pills on left
      content.facts.slice(0, 3).forEach((fact, idx) => {
        const y = 196 + idx * 86;
        traceRoundedRect(ctx, 40, y, 526, 70, 12);
        ctx.fillStyle = 'rgba(20, 26, 38, 0.94)';
        ctx.fill();
        ctx.strokeStyle =
          idx === 0 ? 'rgba(232, 184, 109, 0.55)' : 'rgba(245, 241, 234, 0.11)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Left accent strip inside pill
        traceRoundedRect(ctx, 52, y + 14, 4, 42, 2);
        ctx.fillStyle = idx === 0 ? PALETTE.champagne : PALETTE.sageTeal;
        ctx.fill();

        ctx.fillStyle = PALETTE.mutedText;
        ctx.font = 'bold 14px monospace';
        ctx.fillText(fact.label, 70, y + 28);

        ctx.fillStyle = PALETTE.ivory;
        ctx.font = 'bold 24px monospace';
        ctx.fillText(truncateText(ctx, fact.value, 470), 70, y + 57);
      });

      // Rounded preview frame on right
      const imgX = 598;
      const imgY = 96;
      const imgW = 642;
      const imgH = 354;

      ctx.save();
      traceRoundedRect(ctx, imgX, imgY, imgW, imgH, 16);
      ctx.clip();
      ctx.fillStyle = PALETTE.slateDark;
      ctx.fillRect(imgX, imgY, imgW, imgH);
      drawImageCover(ctx, previewImg, imgX, imgY, imgW, imgH);
      ctx.restore();

      // Subtle champagne frame outline around preview
      traceRoundedRect(ctx, imgX, imgY, imgW, imgH, 16);
      ctx.strokeStyle = 'rgba(232, 184, 109, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Clean bottom verified highlights card
      traceRoundedRect(ctx, 40, 476, w - 80, 130, 14);
      ctx.fillStyle = 'rgba(17, 21, 30, 0.96)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 241, 234, 0.11)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = PALETTE.sageTeal;
      ctx.font = 'bold 16px monospace';
      ctx.fillText('VERIFIED HIGHLIGHTS', 64, 510);

      content.modules.slice(0, 2).forEach((mod, idx) => {
        const mx = 64 + idx * 586;
        ctx.fillStyle = PALETTE.champagne;
        ctx.beginPath();
        ctx.arc(mx + 5, 558, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = PALETTE.ivory;
        ctx.font = '19px sans-serif';
        ctx.fillText(truncateText(ctx, mod, 540), mx + 20, 564);
      });
    } else {
      // Architectural split typography & pill layout for projects without screenshots
      ctx.fillStyle = PALETTE.ivory;
      ctx.font = 'bold 48px sans-serif';
      ctx.fillText(truncateText(ctx, content.name.toUpperCase(), w - 88), 44, 142);

      ctx.fillStyle = PALETTE.softText;
      ctx.font = '22px sans-serif';
      ctx.fillText(truncateText(ctx, content.tagline, w - 88), 44, 186);

      // Three crisp metric pills
      content.facts.slice(0, 3).forEach((fact, index) => {
        const px = 44 + index * 404;
        const py = 220;
        traceRoundedRect(ctx, px, py, 384, 98, 14);
        ctx.fillStyle = 'rgba(20, 26, 38, 0.94)';
        ctx.fill();
        ctx.strokeStyle =
          index === 0 ? 'rgba(232, 184, 109, 0.58)' : 'rgba(245, 241, 234, 0.12)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Top accent indicator line
        traceRoundedRect(ctx, px + 22, py + 12, 48, 3.5, 2);
        ctx.fillStyle = index === 0 ? PALETTE.champagne : PALETTE.sageTeal;
        ctx.fill();

        ctx.fillStyle = PALETTE.mutedText;
        ctx.font = 'bold 15px monospace';
        ctx.fillText(fact.label, px + 22, py + 44);

        ctx.fillStyle = PALETTE.ivory;
        ctx.font = 'bold 26px monospace';
        ctx.fillText(truncateText(ctx, fact.value, 340), px + 22, py + 80);
      });

      // Verified architecture & scope panel
      traceRoundedRect(ctx, 44, 346, w - 88, 258, 16);
      ctx.fillStyle = 'rgba(17, 21, 30, 0.96)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 241, 234, 0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = PALETTE.sageTeal;
      ctx.font = 'bold 18px monospace';
      ctx.fillText('VERIFIED ARCHITECTURE & SCOPE', 72, 388);

      content.modules.slice(0, 4).forEach((mod, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const mx = 72 + col * 576;
        const my = 444 + row * 78;

        traceRoundedRect(ctx, mx, my - 26, 548, 56, 10);
        ctx.fillStyle = 'rgba(24, 30, 43, 0.72)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(245, 241, 234, 0.07)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = idx % 2 === 0 ? PALETTE.champagne : PALETTE.sageTeal;
        ctx.fillRect(mx + 16, my - 5, 10, 10);

        ctx.fillStyle = PALETTE.ivory;
        ctx.font = '20px sans-serif';
        ctx.fillText(truncateText(ctx, mod, 492), mx + 38, my + 7);
      });
    }

    // Smooth champagne scanline transition sweep
    if (this.transitionFlash > 0.01) {
      const bandY = (1 - this.transitionFlash) * h;
      const sweepGrad = ctx.createLinearGradient(0, bandY - 46, 0, bandY + 46);
      sweepGrad.addColorStop(0, 'rgba(232, 184, 109, 0)');
      sweepGrad.addColorStop(0.5, `rgba(242, 201, 138, ${(this.transitionFlash * 0.24).toFixed(3)})`);
      sweepGrad.addColorStop(1, 'rgba(232, 184, 109, 0)');
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(0, bandY - 46, w, 92);
    }

    this.texture.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}

/**
 * 640x320 sleek high-precision glowing sage-teal & champagne-gold signal waveform
 * + live COMMS // OPEN FOR COLLABORATION telemetry.
 */
export class DynamicCommsDisplay {
  public readonly canvas: HTMLCanvasElement;
  public readonly texture: THREE.CanvasTexture;
  private readonly ctx: CanvasRenderingContext2D;

  constructor() {
    const [canvas, ctx] = createCanvas(640, 320);
    this.canvas = canvas;
    this.ctx = ctx;
    this.texture = configureTexture(canvas, { anisotropy: 8 });
    this.update(0);
  }

  public update(time: number): void {
    const { ctx } = this;
    const w = 640;
    const h = 320;

    ctx.fillStyle = '#080B11';
    ctx.fillRect(0, 0, w, h);

    // Subtle precision graticule
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.075)';
    ctx.lineWidth = 1;
    for (let y = 40; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let x = 64; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Top bar
    ctx.fillStyle = 'rgba(17, 21, 30, 0.9)';
    ctx.fillRect(0, 0, w, 58);
    ctx.fillStyle = 'rgba(94, 234, 212, 0.28)';
    ctx.fillRect(0, 57, w, 1.5);

    // Pulsing live beacon
    const pulse = 0.6 + 0.4 * Math.sin(time * 3.2);
    ctx.fillStyle = `rgba(94, 234, 212, ${pulse.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(34, 29, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.sageTeal;
    ctx.font = 'bold 19px monospace';
    ctx.fillText('COMMS // OPEN FOR COLLABORATION', 52, 36);

    ctx.fillStyle = PALETTE.champagne;
    ctx.font = 'bold 15px monospace';
    ctx.fillText('GITHUB @jeiso-n   ·   YT @jeison_muganzi', 30, 88);

    // Center baseline
    ctx.strokeStyle = 'rgba(245, 241, 234, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(28, 184);
    ctx.lineTo(w - 28, 184);
    ctx.stroke();

    // Soft teal glow under-pass
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.22)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (let x = 28; x <= w - 28; x += 6) {
      const norm = (x - 28) / (w - 56);
      const env = Math.sin(norm * Math.PI);
      const y =
        184 +
        Math.sin(x * 0.044 + time * 3.8) * 34 * env +
        Math.cos(x * 0.095 - time * 2.3) * 13 * env;
      if (x === 28) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Primary sharp sage-teal signal wave
    ctx.strokeStyle = PALETTE.sageTeal;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let x = 28; x <= w - 28; x += 5) {
      const norm = (x - 28) / (w - 56);
      const env = Math.sin(norm * Math.PI);
      const y =
        184 +
        Math.sin(x * 0.044 + time * 3.8) * 34 * env +
        Math.cos(x * 0.095 - time * 2.3) * 13 * env;
      if (x === 28) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Secondary champagne-gold harmonic wave
    ctx.strokeStyle = 'rgba(232, 184, 109, 0.78)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 28; x <= w - 28; x += 6) {
      const norm = (x - 28) / (w - 56);
      const env = Math.sin(norm * Math.PI);
      const y =
        184 +
        Math.sin(x * 0.036 - time * 2.6 + 1.1) * 20 * env +
        Math.sin(x * 0.08 + time * 1.9) * 8 * env;
      if (x === 28) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Footer status
    ctx.fillStyle = PALETTE.softText;
    ctx.font = '15px monospace';
    ctx.fillText('KAMPALA, UGANDA  ·  EMAIL / SOCIALS', 30, 290);

    // Subtle live signal level bars
    for (let i = 0; i < 5; i += 1) {
      const barH = 7 + i * 3.5;
      const active = Math.sin(time * 2.4 + i * 0.5) > -0.6;
      ctx.fillStyle = active ? PALETTE.champagne : 'rgba(232, 184, 109, 0.25)';
      ctx.fillRect(w - 76 + i * 10, 292 - barH, 6, barH);
    }

    this.texture.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}

/**
 * 768x144 razor-sharp illuminated crimson-ivory channel lettering plate.
 */
export function createYouTubeSignLabelTexture(): THREE.CanvasTexture {
  const w = 768;
  const h = 144;
  const [canvas, ctx] = createCanvas(w, h);

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0D1018');
  bg.addColorStop(0.5, '#141824');
  bg.addColorStop(1, '#0B0E15');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle crimson inner accent hairlines
  ctx.fillStyle = 'rgba(255, 77, 84, 0.38)';
  ctx.fillRect(24, 14, w - 48, 2);
  ctx.fillRect(24, h - 16, w - 48, 2);

  // Crisp illuminated crimson-ivory channel typography
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 38px monospace';

  const leftText = 'YOUTUBE';
  const dotText = '  ·  ';
  const rightText = '@JEISON_MUGANZI';

  const leftW = ctx.measureText(leftText).width;
  const dotW = ctx.measureText(dotText).width;
  const rightW = ctx.measureText(rightText).width;
  const startX = (w - (leftW + dotW + rightW)) * 0.5;
  const midY = h * 0.5 + 2;

  ctx.save();
  ctx.shadowColor = 'rgba(255, 62, 70, 0.65)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#FF4D54';
  ctx.fillText(leftText, startX, midY);
  ctx.restore();

  ctx.fillStyle = PALETTE.champagne;
  ctx.fillText(dotText, startX + leftW, midY);

  ctx.save();
  ctx.shadowColor = 'rgba(255, 196, 190, 0.35)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#FFF2EE';
  ctx.fillText(rightText, startX + leftW + dotW, midY);
  ctx.restore();

  return configureTexture(canvas, { anisotropy: 8 });
}

function getBadgeMonogram(badge: DeveloperBadge): string {
  if (badge.ecosystem === 'Microsoft / GitHub') return 'CP';
  if (badge.id.includes('devfest')) return 'DF';
  if (badge.id.includes('gemini')) return 'AI';
  if (badge.id.includes('android')) return 'AS';
  if (badge.id.includes('nvidia')) return 'NV';
  if (badge.id.includes('premium')) return 'PRO';
  if (badge.id.includes('gdg')) return 'GDG';
  return 'GDP';
}

function getBadgeShortCaption(badge: DeveloperBadge): string {
  switch (badge.id) {
    case 'microsoft-copilot-proficiency':
      return 'Copilot Pro';
    case 'google-developer-program':
      return 'Google Dev';
    case 'gdg-cloud-kampala':
      return 'GDG Cloud KLA';
    case 'gdg-discovery':
      return 'GDG Discovery';
    case 'gdg-member':
      return 'GDG Member';
    case 'gdg-events':
      return 'GDG Events';
    case 'devfest-2026':
      return 'DevFest 2026';
    case 'google-developer-premium':
      return 'GDP Premium';
    case 'gemini-agent-ready':
      return 'Gemini Agent';
    case 'android-studio-user':
      return 'Android Studio';
    case 'google-cloud-nvidia':
      return 'Cloud + NVIDIA';
    default:
      return badge.name.slice(0, 14);
  }
}

function getBadgeAccentHex(badge: DeveloperBadge): string {
  if (badge.ecosystem === 'Microsoft / GitHub') return '#A78BFA';
  if (badge.id.includes('nvidia')) return '#76B900';
  if (badge.id.includes('gemini')) return PALETTE.sageTeal;
  if (badge.id.includes('devfest') || badge.id.includes('premium')) return PALETTE.champagne;
  return '#60A5FA';
}

/**
 * 1024x640 illuminated Achievements Wall gallery canvas displaying all 11 genuine
 * badge PNGs from DEVELOPER_BADGES in a balanced 4 / 4 / 3 museum grid with
 * pedestal halos, live async image redraws, and crisp fallback medallions.
 */
export function createBadgeGalleryTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 640;
  const [canvas, ctx] = createCanvas(w, h);
  const texture = configureTexture(canvas, { anisotropy: 8 });

  const loadedImages = new Map<string, HTMLImageElement>();
  let isDisposed = false;

  const originalDispose = texture.dispose.bind(texture);
  texture.dispose = () => {
    isDisposed = true;
    originalDispose();
  };

  const rows: DeveloperBadge[][] = [
    DEVELOPER_BADGES.slice(0, 4),
    DEVELOPER_BADGES.slice(4, 8),
    DEVELOPER_BADGES.slice(8, 11),
  ];

  const drawGallery = (): void => {
    if (isDisposed) return;

    // Museum obsidian surface with overhead gallery wash light
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#131926');
    bgGrad.addColorStop(0.42, '#0D111A');
    bgGrad.addColorStop(1, '#080B10');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm gallery ceiling light cone
    const spotlight = ctx.createRadialGradient(w * 0.5, 42, 30, w * 0.5, 220, 580);
    spotlight.addColorStop(0, 'rgba(232, 184, 109, 0.14)');
    spotlight.addColorStop(0.55, 'rgba(232, 184, 109, 0.04)');
    spotlight.addColorStop(1, 'rgba(8, 10, 15, 0)');
    ctx.fillStyle = spotlight;
    ctx.fillRect(0, 0, w, h);

    // Architectural champagne perimeter border
    ctx.strokeStyle = 'rgba(232, 184, 109, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    ctx.strokeStyle = 'rgba(245, 241, 234, 0.08)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(30, 30, w - 60, h - 60);

    // Header title
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.ivory;
    ctx.font = 'bold 24px monospace';
    ctx.fillText(
      `ACHIEVEMENTS & COMMUNITIES  ·  ${DEVELOPER_BADGES.length} VERIFIED BADGES`,
      w * 0.5,
      64,
    );

    // Hairline champagne divider beneath header
    const rule = ctx.createLinearGradient(120, 0, w - 120, 0);
    rule.addColorStop(0, 'rgba(232, 184, 109, 0)');
    rule.addColorStop(0.25, 'rgba(232, 184, 109, 0.58)');
    rule.addColorStop(0.5, 'rgba(94, 234, 212, 0.52)');
    rule.addColorStop(0.75, 'rgba(232, 184, 109, 0.58)');
    rule.addColorStop(1, 'rgba(232, 184, 109, 0)');
    ctx.fillStyle = rule;
    ctx.fillRect(120, 92, w - 240, 2);

    // 4 / 4 / 3 balanced museum grid
    const rowCentersY = [184, 348, 512];
    const colSpacing = 224;
    const medallionRadius = 52;

    rows.forEach((rowBadges, rowIdx) => {
      const cy = rowCentersY[rowIdx];
      const count = rowBadges.length;
      const startX = w * 0.5 - ((count - 1) * colSpacing) * 0.5;

      rowBadges.forEach((badge, colIdx) => {
        const cx = startX + colIdx * colSpacing;
        const accentHex = getBadgeAccentHex(badge);

        // Soft warm pedestal aura halo behind medallion
        const halo = ctx.createRadialGradient(cx, cy, medallionRadius * 0.45, cx, cy, medallionRadius * 1.48);
        halo.addColorStop(0, 'rgba(232, 184, 109, 0.22)');
        halo.addColorStop(0.6, 'rgba(94, 234, 212, 0.05)');
        halo.addColorStop(1, 'rgba(8, 10, 15, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, medallionRadius * 1.48, 0, Math.PI * 2);
        ctx.fill();

        // Dark museum circular recess
        ctx.fillStyle = '#0F141F';
        ctx.beginPath();
        ctx.arc(cx, cy, medallionRadius, 0, Math.PI * 2);
        ctx.fill();

        const loadedImg = loadedImages.get(badge.id);
        if (loadedImg) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, medallionRadius - 4, 0, Math.PI * 2);
          ctx.clip();
          const pad = 6;
          drawImageContain(
            ctx,
            loadedImg,
            cx - (medallionRadius - pad),
            cy - (medallionRadius - pad),
            (medallionRadius - pad) * 2,
            (medallionRadius - pad) * 2,
          );
          ctx.restore();
        } else {
          // Crisp fallback architectural medallion (safe offline / pre-load)
          const fbGrad = ctx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, medallionRadius - 6);
          fbGrad.addColorStop(0, '#1D2638');
          fbGrad.addColorStop(1, '#101520');
          ctx.fillStyle = fbGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, medallionRadius - 6, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = accentHex;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, medallionRadius - 12, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = PALETTE.ivory;
          ctx.font = 'bold 22px monospace';
          ctx.fillText(getBadgeMonogram(badge), cx, cy + 1);
        }

        // Delicate champagne metallic bezel rim
        ctx.strokeStyle = 'rgba(232, 184, 109, 0.62)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, medallionRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp micro-caption under badge
        ctx.fillStyle = PALETTE.softText;
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(truncateText(ctx, getBadgeShortCaption(badge), 192), cx, cy + medallionRadius + 22);
      });
    });

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    texture.needsUpdate = true;
  };

  // Render initial museum state immediately (so frame 1 is always complete)
  drawGallery();

  // Asynchronously load all 11 genuine badge PNGs and redraw cleanly as each arrives
  if (typeof Image !== 'undefined') {
    DEVELOPER_BADGES.forEach((badge) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (isDisposed) return;
        loadedImages.set(badge.id, img);
        drawGallery();
      };
      img.onerror = () => {
        // Keep crisp fallback medallion silently in offline/headless environments
      };
      img.src = badge.imageUrl;
    });
  }

  return texture;
}
