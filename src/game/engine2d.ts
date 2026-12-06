import { drawParallaxWorld, type BiomeType } from './worldArt';
import { drawActor, type AnimState, type SpriteRole } from './sprites';
import { SoundEngine } from '../audio/soundEngine';

export interface WorldNPC {
  id: string;
  role: SpriteRole;
  name: string;
  x: number;
  y: number;
  facing: 1 | -1;
}

export interface Enemy2D {
  id: string;
  role: SpriteRole;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  range: number;
  anim: AnimState;
  animTimer: number;
  windupTimer: number;
  cooldown: number;
  alive: boolean;
}

interface SlashVFX {
  x: number;
  y: number;
  facing: 1 | -1;
  life: number;
  color: string;
  radius: number;
}

interface Arrow2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface Particle2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
}

export class Engine2D {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sound: SoundEngine;

  public biome: BiomeType = 'lanka';
  public time = 0;
  public camX = 0;
  public shakeTimer = 0;
  public hitStopTimer = 0;

  // Player state
  public player: {
    role: 'ravana' | 'rama';
    name: string;
    x: number;
    y: number;
    vx: number;
    vy: number;
    facing: 1 | -1;
    grounded: boolean;
    jumpsLeft: number;
    anim: AnimState;
    animTimer: number;
    dodgeTimer: number;
    attackCooldown: number;
    comboStep: number;
    hp: number;
    maxHp: number;
    weapon: 'sword' | 'bow';
  };

  public npcs: WorldNPC[] = [];
  public enemies: Enemy2D[] = [];
  public targetX = 900;
  public showBeacon = true;

  private slashes: SlashVFX[] = [];
  private arrows: Arrow2D[] = [];
  private particles: Particle2D[] = [];
  private texts: FloatingText[] = [];
  private ambientMotes: { x: number; y: number; s: number; sp: number }[] = [];

  constructor(canvas: HTMLCanvasElement, sound: SoundEngine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.sound = sound;

    this.player = {
      role: 'ravana',
      name: 'Ravana',
      x: 200,
      y: 0,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: true,
      jumpsLeft: 2,
      anim: 'idle',
      animTimer: 0,
      dodgeTimer: 0,
      attackCooldown: 0,
      comboStep: 0,
      hp: 100,
      maxHp: 100,
      weapon: 'sword',
    };

    for (let i = 0; i < 45; i++) {
      this.ambientMotes.push({
        x: Math.random() * 2000,
        y: Math.random() * 500,
        s: 1.5 + Math.random() * 2.5,
        sp: 12 + Math.random() * 22,
      });
    }
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(window.innerWidth * dpr);
    this.canvas.height = Math.floor(window.innerHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setupScene(opts: {
    biome: BiomeType;
    role: 'ravana' | 'rama';
    weapon: 'sword' | 'bow';
    spawnX: number;
    targetX: number;
    npcs: WorldNPC[];
    enemies: Omit<Enemy2D, 'vx' | 'vy' | 'anim' | 'animTimer' | 'windupTimer' | 'cooldown' | 'alive'>[];
  }) {
    this.biome = opts.biome;
    this.player.role = opts.role;
    this.player.name = opts.role === 'ravana' ? 'Ravana' : 'Shri Rama';
    this.player.weapon = opts.weapon;
    this.player.x = opts.spawnX;
    this.player.y = 0;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.hp = 100;
    this.player.facing = 1;
    this.targetX = opts.targetX;
    this.showBeacon = true;
    this.camX = opts.spawnX - window.innerWidth * 0.35;

    this.npcs = opts.npcs;
    this.enemies = opts.enemies.map((e) => ({
      ...e,
      vx: 0,
      vy: 0,
      anim: 'idle',
      animTimer: 0,
      windupTimer: 0,
      cooldown: 0.4,
      alive: true,
    }));
    this.slashes = [];
    this.arrows = [];
    this.particles = [];
    this.texts = [];
  }

  triggerJump() {
    if (this.player.jumpsLeft > 0) {
      this.player.vy = this.player.jumpsLeft === 2 ? -560 : -490;
      this.player.grounded = false;
      this.player.jumpsLeft--;
      this.player.anim = 'jump';
      this._spawnDust(this.player.x, 0, 6);
    }
  }

  triggerDodge() {
    if (this.player.dodgeTimer > 0) return;
    this.player.dodgeTimer = 0.32;
    this.player.anim = 'dodge';
    this.player.animTimer = 0;
    this.player.vx = this.player.facing * 540;
    this.sound.playDodge();
    this._spawnDust(this.player.x, 0, 8);
  }

  triggerAttack() {
    if (this.player.attackCooldown > 0 || this.player.dodgeTimer > 0) return;
    this.player.comboStep = (this.player.comboStep % 3) + 1;
    this.player.anim = 'attack';
    this.player.animTimer = 0;

    if (this.player.weapon === 'sword') {
      this.player.attackCooldown = 0.28;
      this.player.vx = this.player.facing * 180;
      this.sound.playSwordSlash(this.player.comboStep);
      this.slashes.push({
        x: this.player.x + this.player.facing * 52,
        y: this.player.y - 52,
        facing: this.player.facing,
        life: 0.18,
        color: this.player.comboStep === 3 ? '#f43f5e' : '#fbbf24',
        radius: this.player.comboStep === 3 ? 64 : 48,
      });

      const dmg = this.player.comboStep === 3 ? 42 : 28;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        const dx = e.x - this.player.x;
        if (Math.abs(dx) < 110 && Math.sign(dx || this.player.facing) === this.player.facing) {
          this._damageEnemy(e, dmg, this.player.facing * 260);
        }
      }
    } else {
      this.player.attackCooldown = 0.26;
      this.sound.playBowShot();
      this.arrows.push({
        x: this.player.x + this.player.facing * 24,
        y: this.player.y - 68,
        vx: this.player.facing * 880,
        vy: -15,
        life: 1.4,
      });
    }
  }

  private _damageEnemy(e: Enemy2D, dmg: number, knockVx: number) {
    e.hp = Math.max(0, e.hp - dmg);
    e.vx = knockVx;
    e.vy = -140;
    e.anim = 'hit';
    e.animTimer = 0;
    this.hitStopTimer = dmg >= 35 ? 0.055 : 0.03;
    this.shakeTimer = dmg >= 35 ? 0.18 : 0.1;
    this.sound.playHit(dmg >= 35);

    this.texts.push({
      x: e.x,
      y: e.y - 110,
      text: `-${dmg}`,
      life: 0.65,
      color: '#fde047',
    });

    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x: e.x,
        y: e.y - 55,
        vx: (Math.random() - 0.5) * 320,
        vy: -Math.random() * 240,
        life: 0.35 + Math.random() * 0.2,
        color: '#fb923c',
        size: 3 + Math.random() * 3,
      });
    }

    if (e.hp <= 0) {
      e.alive = false;
    }
  }

  private _spawnDust(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y - 4,
        vx: (Math.random() - 0.5) * 90,
        vy: -20 - Math.random() * 50,
        life: 0.3,
        color: '#fde68a',
        size: 3,
      });
    }
  }

  allEnemiesDefeated(): boolean {
    return this.enemies.length === 0 || this.enemies.every((e) => !e.alive);
  }

  update(dt: number, moveDir: number, onHpChange: (hp: number) => void) {
    this.time += dt;
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.hitStopTimer > 0) {
      this.hitStopTimer -= dt;
      return;
    }

    const p = this.player;
    if (p.attackCooldown > 0) p.attackCooldown -= dt;
    p.animTimer += dt;

    if (p.dodgeTimer > 0) {
      p.dodgeTimer -= dt;
      if (p.dodgeTimer <= 0) p.anim = 'idle';
    } else {
      const targetVx = moveDir * 310;
      p.vx += (targetVx - p.vx) * Math.min(1, dt * 16);
      if (moveDir !== 0) p.facing = moveDir > 0 ? 1 : -1;

      if (p.grounded && p.attackCooldown <= 0.05) {
        p.anim = Math.abs(p.vx) > 25 ? 'run' : 'idle';
      }
    }

    // Gravity & Ground Physics
    p.vy += 1550 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.x = Math.max(40, Math.min(2200, p.x));

    if (p.y >= 0) {
      p.y = 0;
      p.vy = 0;
      p.grounded = true;
      p.jumpsLeft = 2;
    }

    // Update Arrows
    for (let i = this.arrows.length - 1; i >= 0; i--) {
      const a = this.arrows[i];
      a.life -= dt;
      a.vy += 120 * dt;
      a.x += a.vx * dt;
      a.y += a.vy * dt;

      let hit = false;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (Math.abs(a.x - e.x) < 36 && Math.abs(a.y - (e.y - 60)) < 68) {
          this._damageEnemy(e, 34, Math.sign(a.vx) * 160);
          hit = true;
          break;
        }
      }
      if (hit || a.life <= 0 || a.y > 0) {
        this.arrows.splice(i, 1);
      }
    }

    // Enemy AI & Wind-up Telegraphing
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.animTimer += dt;
      if (e.cooldown > 0) e.cooldown -= dt;

      // Physics
      e.vy += 1550 * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vx *= Math.max(0, 1 - dt * 8);
      if (e.y >= 0) {
        e.y = 0;
        e.vy = 0;
      }

      const dx = p.x - e.x;
      const dist = Math.abs(dx);
      if (e.windupTimer > 0) {
        e.windupTimer -= dt;
        e.anim = 'attack';
        if (e.windupTimer <= 0) {
          if (dist < e.range + 24 && p.dodgeTimer <= 0) {
            p.hp = Math.max(15, p.hp - e.damage);
            onHpChange(p.hp);
            this.shakeTimer = 0.15;
            this.sound.playHit(true);
            this.texts.push({ x: p.x, y: p.y - 105, text: `-${e.damage}`, life: 0.6, color: '#ef4444' });
          }
          e.cooldown = 1.3;
          e.anim = 'idle';
        }
      } else if (dist < 480 && dist > e.range) {
        e.facing = dx >= 0 ? 1 : -1;
        e.x += e.facing * e.speed * dt;
        e.anim = 'run';
      } else if (dist <= e.range && e.cooldown <= 0) {
        e.facing = dx >= 0 ? 1 : -1;
        e.windupTimer = 0.45; // Clear telegraph before strike!
      } else {
        e.anim = 'idle';
      }
    }

    // VFX & Particles
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.vy += 500 * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.texts.length - 1; i >= 0; i--) {
      this.texts[i].y -= 45 * dt;
      this.texts[i].life -= dt;
      if (this.texts[i].life <= 0) this.texts.splice(i, 1);
    }

    // Smooth camera follow
    const targetCamX = p.x - window.innerWidth * 0.4;
    this.camX += (targetCamX - this.camX) * Math.min(1, dt * 7);
  }

  render(cinematicPanX?: number) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const groundY = Math.floor(h * 0.76);
    const ctx = this.ctx;

    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 8 : 0;
    const activeCamX = (cinematicPanX ?? this.camX) + shakeX;

    ctx.save();
    ctx.translate(0, shakeY);

    drawParallaxWorld(ctx, w, h, activeCamX, groundY, this.biome, this.time);

    // Floating sacred embers
    ctx.fillStyle = 'rgba(251, 191, 36, 0.55)';
    for (const m of this.ambientMotes) {
      const mx = ((m.x - activeCamX * 0.8 + this.time * m.sp) % (w + 40)) - 20;
      const my = (m.y + Math.sin(this.time * 2 + m.x) * 14) % groundY;
      ctx.beginPath();
      ctx.arc(mx, my, m.s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden Quest Beacon
    if (this.showBeacon) {
      const bx = this.targetX - activeCamX;
      const grad = ctx.createLinearGradient(bx - 22, 0, bx + 22, 0);
      grad.addColorStop(0, 'rgba(251,191,36,0)');
      grad.addColorStop(0.5, 'rgba(251,191,36,0.28)');
      grad.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(bx - 22, 0, 44, groundY);
    }

    // Water / Polished Floor Reflections (mirrored alpha pass)
    if (this.biome === 'panchavati' || this.biome === 'lanka' || this.biome === 'chitrakoot') {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.translate(0, groundY * 2 + 4);
      ctx.scale(1, -0.45);
      drawActor(ctx, { ...this.player, animTimer: this.player.animTimer }, this.player.x - activeCamX, groundY + this.player.y, this.time);
      for (const n of this.npcs) {
        drawActor(ctx, { role: n.role, name: '', x: n.x, y: n.y, vx: 0, facing: n.facing, anim: 'idle', animTimer: 0 }, n.x - activeCamX, groundY + n.y, this.time);
      }
      ctx.restore();
    }

    // Draw NPCs
    for (const n of this.npcs) {
      drawActor(
        ctx,
        { role: n.role, name: n.name, x: n.x, y: n.y, vx: 0, facing: n.facing, anim: 'idle', animTimer: 0 },
        n.x - activeCamX,
        groundY + n.y,
        this.time
      );
    }

    // Draw Enemies
    for (const e of this.enemies) {
      if (!e.alive) continue;
      drawActor(
        ctx,
        {
          role: e.role,
          name: e.name,
          x: e.x,
          y: e.y,
          vx: e.vx,
          facing: e.facing,
          anim: e.anim,
          animTimer: e.animTimer,
          hp: e.hp,
          maxHp: e.maxHp,
          telegraphing: e.windupTimer > 0,
        },
        e.x - activeCamX,
        groundY + e.y,
        this.time
      );
    }

    // Draw Protagonist
    drawActor(
      ctx,
      {
        role: this.player.role,
        name: this.player.name,
        x: this.player.x,
        y: this.player.y,
        vx: this.player.vx,
        facing: this.player.facing,
        anim: this.player.anim,
        animTimer: this.player.animTimer,
        comboStep: this.player.comboStep,
      },
      this.player.x - activeCamX,
      groundY + this.player.y,
      this.time
    );

    // Draw Slash Arcs
    for (const s of this.slashes) {
      ctx.save();
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 6;
      ctx.globalAlpha = s.life / 0.18;
      ctx.beginPath();
      const sx = s.x - activeCamX;
      const sy = groundY + s.y;
      ctx.arc(sx, sy, s.radius, s.facing > 0 ? -1.1 : Math.PI - 1.1, s.facing > 0 ? 1.1 : Math.PI + 1.1);
      ctx.stroke();
      ctx.restore();
    }

    // Draw Arrows
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    for (const a of this.arrows) {
      const ax = a.x - activeCamX;
      const ay = groundY + a.y;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax - Math.sign(a.vx) * 24, ay);
      ctx.stroke();
    }

    // Draw Particles & Damage Numbers
    for (const pt of this.particles) {
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.min(1, pt.life * 3);
      ctx.fillRect(pt.x - activeCamX, groundY + pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    ctx.font = 'bold 16px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    for (const t of this.texts) {
      ctx.fillStyle = t.color;
      ctx.globalAlpha = Math.min(1, t.life * 2);
      ctx.fillText(t.text, t.x - activeCamX, groundY + t.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }
}
