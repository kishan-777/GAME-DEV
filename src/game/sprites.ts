export type SpriteRole =
  | 'ravana'
  | 'rama'
  | 'lakshmana'
  | 'sita'
  | 'kubera'
  | 'vibhishana'
  | 'dasharatha'
  | 'vashistha'
  | 'bharata'
  | 'agastya'
  | 'shurpanakha'
  | 'ravana_sadhu'
  | 'lanka_guard'
  | 'rakshasa_warrior'
  | 'viradha_giant'
  | 'war_beast'
  | 'golden_deer'
  | 'jatayu';

export type AnimState = 'idle' | 'run' | 'jump' | 'dodge' | 'attack' | 'hit';

export interface RenderActor {
  role: SpriteRole;
  name: string;
  x: number;
  y: number;
  vx: number;
  facing: 1 | -1;
  anim: AnimState;
  animTimer: number;
  comboStep?: number;
  hp?: number;
  maxHp?: number;
  telegraphing?: boolean;
}

interface RoleStyle {
  skin: string;
  upper: string;
  lower: string;
  accent: string;
  crown?: boolean;
  beard?: boolean;
  saree?: boolean;
  weapon?: 'sword' | 'bow' | 'club' | 'spear' | 'staff';
  scale?: number;
}

const STYLES: Partial<Record<SpriteRole, RoleStyle>> = {
  ravana: { skin: '#c29b70', upper: '#1e1b4b', lower: '#eab308', accent: '#f59e0b', crown: true, weapon: 'sword', scale: 1.08 },
  rama: { skin: '#a67c52', upper: '#ea580c', lower: '#f59e0b', accent: '#fde047', crown: true, weapon: 'bow', scale: 1.0 },
  lakshmana: { skin: '#d6a47a', upper: '#0f766e', lower: '#b45309', accent: '#fde047', weapon: 'bow', scale: 0.98 },
  sita: { skin: '#e6be9a', upper: '#dc2626', lower: '#f59e0b', accent: '#fef08a', saree: true, scale: 0.94 },
  kubera: { skin: '#d4a373', upper: '#334155', lower: '#eab308', accent: '#fbbf24', crown: true, weapon: 'spear', scale: 1.04 },
  vibhishana: { skin: '#c29b70', upper: '#0f766e', lower: '#eab308', accent: '#fbbf24', crown: true, scale: 1.0 },
  dasharatha: { skin: '#d4a373', upper: '#92400e', lower: '#fef3c7', accent: '#fbbf24', crown: true, beard: true, scale: 1.0 },
  vashistha: { skin: '#d4a373', upper: '#ea580c', lower: '#fef3c7', accent: '#fde68a', beard: true, weapon: 'staff', scale: 0.98 },
  bharata: { skin: '#d4a373', upper: '#ea580c', lower: '#fef3c7', accent: '#ec4899', scale: 0.98 },
  agastya: { skin: '#c29b70', upper: '#c2410c', lower: '#92400e', accent: '#fde68a', beard: true, weapon: 'staff', scale: 0.96 },
  shurpanakha: { skin: '#a16207', upper: '#166534', lower: '#ca8a04', accent: '#fde047', saree: true, scale: 0.96 },
  ravana_sadhu: { skin: '#c29b70', upper: '#ea580c', lower: '#9a3412', accent: '#fef3c7', beard: true, weapon: 'staff', scale: 1.04 },
  lanka_guard: { skin: '#b08968', upper: '#334155', lower: '#1e293b', accent: '#fbbf24', crown: true, weapon: 'spear', scale: 0.98 },
  rakshasa_warrior: { skin: '#44403c', upper: '#7f1d1d', lower: '#18181b', accent: '#ef4444', weapon: 'sword', scale: 1.06 },
  viradha_giant: { skin: '#4d5d42', upper: '#365314', lower: '#1a2e05', accent: '#ef4444', weapon: 'club', scale: 1.75 },
};

export function drawActor(
  ctx: CanvasRenderingContext2D,
  actor: RenderActor,
  screenX: number,
  screenY: number,
  time: number
) {
  ctx.save();
  ctx.translate(screenX, screenY);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Special non-humanoid creatures
  if (actor.role === 'golden_deer') {
    drawGoldenDeer(ctx, actor.facing, time);
    drawLabel(ctx, actor.name, 0, -68);
    ctx.restore();
    return;
  }
  if (actor.role === 'jatayu') {
    drawJatayu(ctx, actor.facing, time);
    drawLabel(ctx, actor.name, 0, -64);
    ctx.restore();
    return;
  }
  if (actor.role === 'war_beast') {
    drawWarBeast(ctx, actor.facing, time);
    drawLabel(ctx, actor.name, 0, -90);
    ctx.restore();
    return;
  }

  const st = STYLES[actor.role] ?? STYLES.rama!;
  const sc = st.scale ?? 1;

  ctx.save();
  ctx.scale(actor.facing * sc, sc);

  // Telegraph glow for enemy wind-up
  if (actor.telegraphing) {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 18;
  }

  // Dodge roll rotation
  if (actor.anim === 'dodge') {
    ctx.translate(0, -34);
    ctx.rotate(actor.animTimer * 18);
    ctx.translate(0, 34);
  }

  const breathe = Math.sin(time * 3.5) * 1.6;
  const runCycle = actor.anim === 'run' ? Math.sin(time * 14) : 0;
  const lean = actor.anim === 'run' ? 0.16 : actor.anim === 'attack' ? 0.22 : 0;
  ctx.rotate(lean);

  // Flowing Angavastram / Cape
  const capeWave = Math.sin(time * 8) * 5 - Math.min(18, Math.abs(actor.vx) * 0.05);
  ctx.fillStyle = st.accent;
  ctx.beginPath();
  ctx.moveTo(-6, -74 + breathe);
  ctx.quadraticCurveTo(-24 + capeWave, -48, -18 + capeWave, -16);
  ctx.lineTo(-4, -22);
  ctx.closePath();
  ctx.fill();

  // Legs / Dhoti / Saree
  if (st.saree) {
    ctx.fillStyle = st.lower;
    ctx.beginPath();
    ctx.moveTo(-12, -46 + breathe);
    ctx.lineTo(12, -46 + breathe);
    ctx.lineTo(17 + runCycle * 4, -2);
    ctx.lineTo(-17 - runCycle * 4, -2);
    ctx.closePath();
    ctx.fill();
  } else {
    drawLimb(ctx, -6, -42, -8 - runCycle * 14, -2, 8, st.lower);
    drawLimb(ctx, 6, -42, 8 + runCycle * 14, -2, 8, st.lower);
  }

  // Torso (sculpted shoulders & waist)
  ctx.fillStyle = st.upper;
  ctx.beginPath();
  ctx.moveTo(-14, -76 + breathe);
  ctx.lineTo(14, -76 + breathe);
  ctx.lineTo(10, -42 + breathe);
  ctx.lineTo(-10, -42 + breathe);
  ctx.closePath();
  ctx.fill();

  // Gold Sash
  ctx.strokeStyle = st.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-12, -74 + breathe);
  ctx.lineTo(10, -48 + breathe);
  ctx.stroke();

  // Head & Face
  ctx.fillStyle = st.skin;
  ctx.beginPath();
  ctx.ellipse(0, -90 + breathe, 10, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair / Jata
  ctx.fillStyle = st.beard ? '#e7e5e4' : '#1c1917';
  ctx.beginPath();
  ctx.arc(-2, -94 + breathe, 10.5, Math.PI * 0.85, Math.PI * 2.1);
  ctx.fill();

  if (st.beard) {
    ctx.beginPath();
    ctx.moveTo(2, -84 + breathe);
    ctx.lineTo(10, -68 + breathe);
    ctx.lineTo(-4, -78 + breathe);
    ctx.closePath();
    ctx.fill();
  }

  if (st.crown) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-8, -101 + breathe);
    ctx.lineTo(0, -118 + breathe);
    ctx.lineTo(8, -101 + breathe);
    ctx.closePath();
    ctx.fill();
  }

  // Expressive Eye
  ctx.fillStyle = actor.role === 'viradha_giant' ? '#ef4444' : '#0f172a';
  ctx.fillRect(4, -92 + breathe, 3, 2.5);

  // Attacking Arm & Weapon
  const swing =
    actor.anim === 'attack'
      ? -1.4 + Math.min(1, actor.animTimer * 6) * 2.4
      : runCycle * 0.5;
  ctx.save();
  ctx.translate(6, -70 + breathe);
  ctx.rotate(swing);
  drawLimb(ctx, 0, 0, 4, 24, 6, st.skin);

  if (st.weapon === 'sword') {
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(4, 22);
    ctx.lineTo(10, 56);
    ctx.lineTo(2, 52);
    ctx.closePath();
    ctx.fill();
  } else if (st.weapon === 'bow') {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(8, 16, 20, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
  } else if (st.weapon === 'club') {
    ctx.fillStyle = '#57534e';
    ctx.fillRect(2, 18, 9, 34);
  } else if (st.weapon === 'spear' || st.weapon === 'staff') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(3, -12, 3.5, 58);
  }
  ctx.restore();

  ctx.restore(); // undo facing & scale

  // Nameplate & Enemy HP bar
  drawLabel(ctx, actor.name, 0, -124 * sc);
  if (actor.hp !== undefined && actor.maxHp !== undefined && actor.hp < actor.maxHp && actor.hp > 0) {
    const bw = 52;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(-bw / 2, -118 * sc, bw, 6);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-bw / 2, -118 * sc, bw * (actor.hp / actor.maxHp), 6);
  }

  ctx.restore();
}

function drawLimb(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  color: string
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawLabel(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
  ctx.font = '600 11px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillText(text, x + 1, y + 1);
  ctx.fillStyle = '#fde68a';
  ctx.fillText(text, x, y);
}

function drawGoldenDeer(ctx: CanvasRenderingContext2D, facing: number, time: number) {
  ctx.save();
  ctx.scale(facing, 1);
  const hop = Math.abs(Math.sin(time * 4)) * 8;
  ctx.translate(0, -hop);
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.ellipse(0, -28, 22, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  drawLimb(ctx, 14, -32, 22, -48, 5, '#fbbf24');
  ctx.beginPath();
  ctx.arc(24, -50, 7, 0, Math.PI * 2);
  ctx.fill();
  // Antlers
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(22, -56);
  ctx.lineTo(16, -68);
  ctx.moveTo(24, -56);
  ctx.lineTo(28, -68);
  ctx.stroke();
  drawLimb(ctx, -12, -22, -14, -2, 4, '#d97706');
  drawLimb(ctx, 12, -22, 14, -2, 4, '#d97706');
  ctx.restore();
}

function drawJatayu(ctx: CanvasRenderingContext2D, facing: number, time: number) {
  ctx.save();
  ctx.scale(facing, 1);
  const flap = Math.sin(time * 7) * 22;
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.ellipse(0, -30, 26, 12, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-34, -56 + flap);
  ctx.lineTo(10, -32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(24, -34);
  ctx.lineTo(36, -30);
  ctx.lineTo(24, -26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWarBeast(ctx: CanvasRenderingContext2D, facing: number, time: number) {
  ctx.save();
  ctx.scale(facing, 1);
  const stomp = Math.sin(time * 5) * 2;
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.ellipse(0, -40 + stomp, 42, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(38, -42 + stomp, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(46, -46 + stomp);
  ctx.lineTo(66, -68 + stomp);
  ctx.lineTo(52, -38 + stomp);
  ctx.closePath();
  ctx.fill();
  drawLimb(ctx, -22, -24, -24, -2, 10, '#1e293b');
  drawLimb(ctx, 20, -24, 22, -2, 10, '#1e293b');
  ctx.restore();
}
