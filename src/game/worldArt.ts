export type BiomeType = 'cosmic' | 'lanka' | 'ayodhya' | 'chitrakoot' | 'panchavati';

interface Palette {
  skyTop: string;
  skyBot: string;
  sunColor: string;
  farMtn: string;
  midMtn: string;
  groundTop: string;
  groundBot: string;
  accent: string;
}

const PALETTES: Record<BiomeType, Palette> = {
  cosmic: {
    skyTop: '#090d1f',
    skyBot: '#3b1d4a',
    sunColor: '#fde68a',
    farMtn: '#1e293b',
    midMtn: '#334155',
    groundTop: '#475569',
    groundBot: '#0f172a',
    accent: '#38bdf8',
  },
  lanka: {
    skyTop: '#1f0c07',
    skyBot: '#7c2d12',
    sunColor: '#fbbf24',
    farMtn: '#451a03',
    midMtn: '#78350f',
    groundTop: '#b45309',
    groundBot: '#291509',
    accent: '#f59e0b',
  },
  ayodhya: {
    skyTop: '#1e293b',
    skyBot: '#d97706',
    sunColor: '#fef08a',
    farMtn: '#7c2d12',
    midMtn: '#9a3412',
    groundTop: '#a16207',
    groundBot: '#451a03',
    accent: '#fbbf24',
  },
  chitrakoot: {
    skyTop: '#062c24',
    skyBot: '#365314',
    sunColor: '#fde047',
    farMtn: '#14532d',
    midMtn: '#166534',
    groundTop: '#3f6212',
    groundBot: '#1a2e05',
    accent: '#a3e635',
  },
  panchavati: {
    skyTop: '#1a1025',
    skyBot: '#9a3412',
    sunColor: '#fb923c',
    farMtn: '#431407',
    midMtn: '#7c2d12',
    groundTop: '#65a30d',
    groundBot: '#27272a',
    accent: '#fb923c',
  },
};

export function drawParallaxWorld(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  camX: number,
  groundY: number,
  biome: BiomeType,
  time: number
) {
  const pal = PALETTES[biome];

  // 1. Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, pal.skyTop);
  skyGrad.addColorStop(1, pal.skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, groundY);

  // 2. Celestial Sun / Moon Halo
  const sunX = w * 0.72 - camX * 0.03;
  const sunY = groundY * 0.34;
  const halo = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 170);
  halo.addColorStop(0, pal.sunColor);
  halo.addColorStop(0.25, 'rgba(251, 191, 36, 0.35)');
  halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 170, 0, Math.PI * 2);
  ctx.fill();

  // 3. Far Parallax Mountains
  drawMountainLayer(ctx, w, groundY, camX * 0.12, 145, 220, pal.farMtn);

  // 4. Midground Silhouettes (Lanka Spires, Sandstone Palaces, or Banyan Forest)
  drawMountainLayer(ctx, w, groundY, camX * 0.28, 85, 160, pal.midMtn);
  drawLandmarks(ctx, w, groundY, camX, biome, time, pal);

  // 5. Shimmering Godavari River Strip in Panchavati / Chitrakoot
  if (biome === 'panchavati' || biome === 'chitrakoot') {
    const riverGrad = ctx.createLinearGradient(0, groundY - 18, 0, groundY);
    riverGrad.addColorStop(0, 'rgba(14, 116, 144, 0.75)');
    riverGrad.addColorStop(1, 'rgba(21, 94, 117, 0.92)');
    ctx.fillStyle = riverGrad;
    ctx.fillRect(0, groundY - 16, w, 16);

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.38)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) {
      const rx = ((i * 140 - camX * 0.55 + time * 24) % (w + 160)) - 80;
      ctx.beginPath();
      ctx.moveTo(rx, groundY - 8 + Math.sin(time * 2 + i) * 2);
      ctx.lineTo(rx + 48, groundY - 8 + Math.sin(time * 2 + i) * 2);
      ctx.stroke();
    }
  }

  // 6. Ground Plane
  const gGrad = ctx.createLinearGradient(0, groundY, 0, h);
  gGrad.addColorStop(0, pal.groundTop);
  gGrad.addColorStop(1, pal.groundBot);
  ctx.fillStyle = gGrad;
  ctx.fillRect(0, groundY, w, h - groundY);

  // Top ground rim highlight
  ctx.fillStyle = pal.accent;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(0, groundY, w, 3);
  ctx.globalAlpha = 1;

  // Stone tiles / grass tufts scrolling at 1.0x camera
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  const step = 90;
  const offset = -((camX % step) + step) % step;
  for (let x = offset; x < w + step; x += step) {
    ctx.fillRect(x, groundY + 10, 44, 4);
    ctx.fillRect(x + 25, groundY + 26, 36, 3);
  }
}

function drawMountainLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  groundY: number,
  scroll: number,
  baseH: number,
  segW: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  const startIdx = Math.floor(scroll / segW) - 1;
  const count = Math.ceil(w / segW) + 3;
  for (let i = 0; i <= count; i++) {
    const idx = startIdx + i;
    const px = idx * segW - scroll;
    const peak = baseH + Math.sin(idx * 1.7) * (baseH * 0.45) + Math.cos(idx * 0.7) * 24;
    ctx.lineTo(px, groundY - peak);
  }
  ctx.lineTo(w, groundY);
  ctx.closePath();
  ctx.fill();
}

function drawLandmarks(
  ctx: CanvasRenderingContext2D,
  w: number,
  groundY: number,
  camX: number,
  biome: BiomeType,
  time: number,
  pal: Palette
) {
  const spacing = 360;
  const scroll = camX * 0.65;
  const start = Math.floor(scroll / spacing) - 1;
  const end = start + Math.ceil(w / spacing) + 3;

  for (let i = start; i <= end; i++) {
    const x = i * spacing - scroll;

    if (biome === 'lanka' || biome === 'ayodhya') {
      // Ancient Carved Pillar / Palace Arch with Flickering Torch
      ctx.fillStyle = '#451a03';
      ctx.fillRect(x - 14, groundY - 150, 28, 150);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(x - 18, groundY - 156, 36, 10);
      ctx.fillRect(x - 18, groundY - 12, 36, 12);

      // Flickering flame
      const flicker = 8 + Math.sin(time * 12 + i) * 3;
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(x, groundY - 166, flicker, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Sacred Banyan / Sal Tree with Hanging Roots
      ctx.fillStyle = '#3b1d0a';
      ctx.fillRect(x - 10, groundY - 120, 20, 120);
      ctx.fillStyle = biome === 'chitrakoot' ? '#14532d' : '#365314';
      ctx.beginPath();
      ctx.ellipse(x, groundY - 135, 68, 42, 0, 0, Math.PI * 2);
      ctx.fill();

      // Panchavati Kutia every 3rd landmark
      if (biome === 'panchavati' && Math.abs(i) % 3 === 1) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x + 65, groundY - 68, 96, 68);
        ctx.fillStyle = '#ca8a04';
        ctx.beginPath();
        ctx.moveTo(x + 50, groundY - 68);
        ctx.lineTo(x + 113, groundY - 118);
        ctx.lineTo(x + 176, groundY - 68);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
}
