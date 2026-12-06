import * as THREE from 'three';

const PHASES = [
  { hour: 0.0,  sky: '#070b1a', fog: '#0b1126', hemiSky: '#38bdf8', hemiGnd: '#0f172a', hemiInt: 0.55, dirCol: '#cbd5e1', dirInt: 0.85, stars: 1.0, label: '🌙 Night' },
  { hour: 6.0,  sky: '#7c2d12', fog: '#c2410c', hemiSky: '#fdba74', hemiGnd: '#29180d', hemiInt: 0.75, dirCol: '#fb923c', dirInt: 1.25, stars: 0.35, label: '🌅 Dawn' },
  { hour: 9.0,  sky: '#38bdf8', fog: '#7dd3fc', hemiSky: '#e0f2fe', hemiGnd: '#3f6212', hemiInt: 1.05, dirCol: '#fffbeb', dirInt: 1.95, stars: 0.0, label: '☀️ Morning' },
  { hour: 14.5, sky: '#0ea5e9', fog: '#bae6fd', hemiSky: '#f0f9ff', hemiGnd: '#4d7c0f', hemiInt: 1.1,  dirCol: '#ffffff', dirInt: 2.05, stars: 0.0, label: '🌤️ Afternoon' },
  { hour: 17.8, sky: '#2d1b12', fog: '#7c2d12', hemiSky: '#fde68a', hemiGnd: '#29180d', hemiInt: 0.88, dirCol: '#fbbf24', dirInt: 1.75, stars: 0.15, label: '🌇 Golden Hour' },
  { hour: 19.5, sky: '#1e1b4b', fog: '#312e81', hemiSky: '#818cf8', hemiGnd: '#1e1b4b', hemiInt: 0.62, dirCol: '#a5b4fc', dirInt: 0.9,  stars: 0.85, label: '🌆 Dusk' },
  { hour: 24.0, sky: '#070b1a', fog: '#0b1126', hemiSky: '#38bdf8', hemiGnd: '#0f172a', hemiInt: 0.55, dirCol: '#cbd5e1', dirInt: 0.85, stars: 1.0, label: '🌙 Night' },
];

const _cA = new THREE.Color();
const _cB = new THREE.Color();

export class SkyTimeSystem {
  public hour = 17.6; // Start in surreal Golden Hour
  private speed = 0.12; // Natural visible Day -> Evening -> Night cycle
  private scene: THREE.Scene;
  private hemi: THREE.HemisphereLight;
  private dirLight: THREE.DirectionalLight;
  private sunMesh: THREE.Mesh;
  private moonMesh: THREE.Mesh;
  private stars: THREE.Points;
  private starMat: THREE.PointsMaterial;

  constructor(scene: THREE.Scene, hemi: THREE.HemisphereLight, dirLight: THREE.DirectionalLight) {
    this.scene = scene;
    this.hemi = hemi;
    this.dirLight = dirLight;

    // Visible 3D Sun & Moon in the sky
    this.sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(8, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#fde047' })
    );
    scene.add(this.sunMesh);

    this.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(5.5, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#e2e8f0' })
    );
    scene.add(this.moonMesh);

    // 3D Starfield dome
    const count = 450;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45;
      const r = 185;
      pos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
      pos[i * 3 + 1] = Math.sin(phi) * r + 15;
      pos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.starMat = new THREE.PointsMaterial({ color: '#f8fafc', size: 1.4, transparent: true, opacity: 0.2 });
    this.stars = new THREE.Points(geo, this.starMat);
    scene.add(this.stars);
  }

  cyclePreset(): string {
    const presets = [9.0, 14.5, 17.8, 22.0];
    const next = presets.find((h) => h > this.hour + 0.5) ?? presets[0];
    this.hour = next;
    return this.getLabel();
  }

  getLabel(): string {
    let best = PHASES[0];
    for (const p of PHASES) {
      if (this.hour >= p.hour) best = p;
    }
    return best.label;
  }

  update(dt: number) {
    this.hour = (this.hour + dt * this.speed) % 24;

    let a = PHASES[0];
    let b = PHASES[PHASES.length - 1];
    for (let i = 0; i < PHASES.length - 1; i++) {
      if (this.hour >= PHASES[i].hour && this.hour <= PHASES[i + 1].hour) {
        a = PHASES[i];
        b = PHASES[i + 1];
        break;
      }
    }
    const t = (this.hour - a.hour) / Math.max(0.001, b.hour - a.hour);

    _cA.set(a.sky); _cB.set(b.sky);
    (this.scene.background as THREE.Color).copy(_cA).lerp(_cB, t);

    if (this.scene.fog instanceof THREE.FogExp2) {
      _cA.set(a.fog); _cB.set(b.fog);
      this.scene.fog.color.copy(_cA).lerp(_cB, t);
    }

    _cA.set(a.hemiSky); _cB.set(b.hemiSky);
    this.hemi.color.copy(_cA).lerp(_cB, t);
    _cA.set(a.hemiGnd); _cB.set(b.hemiGnd);
    this.hemi.groundColor.copy(_cA).lerp(_cB, t);
    this.hemi.intensity = a.hemiInt + (b.hemiInt - a.hemiInt) * t;

    _cA.set(a.dirCol); _cB.set(b.dirCol);
    this.dirLight.color.copy(_cA).lerp(_cB, t);
    this.dirLight.intensity = a.dirInt + (b.dirInt - a.dirInt) * t;

    const starOp = a.stars + (b.stars - a.stars) * t;
    this.starMat.opacity = starOp;
    this.stars.visible = starOp > 0.03;

    // Sun & Moon positions across sky dome
    const sunAngle = ((this.hour - 6) / 12) * Math.PI;
    const sunR = 165;
    this.sunMesh.position.set(Math.cos(sunAngle) * sunR, Math.sin(sunAngle) * sunR, -55);
    this.sunMesh.visible = this.sunMesh.position.y > -12;

    const moonAngle = sunAngle + Math.PI;
    this.moonMesh.position.set(Math.cos(moonAngle) * sunR, Math.sin(moonAngle) * sunR, -55);
    this.moonMesh.visible = this.moonMesh.position.y > -12;

    if (this.sunMesh.position.y > 10) {
      this.dirLight.position.copy(this.sunMesh.position).multiplyScalar(0.7);
    } else {
      this.dirLight.position.set(
        this.moonMesh.position.x * 0.7,
        Math.max(25, this.moonMesh.position.y * 0.7),
        this.moonMesh.position.z * 0.7
      );
    }
  }
}
