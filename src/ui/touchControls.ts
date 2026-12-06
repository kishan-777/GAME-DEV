export interface TouchInputState {
  moveX: number;
  moveZ: number;
  sprint: boolean;
  jump: boolean;
}

export class TouchControls {
  public state: TouchInputState = { moveX: 0, moveZ: 0, sprint: false, jump: false };
  public isTouchDevice: boolean;

  private root: HTMLElement;
  private zone: HTMLElement;
  private knob: HTMLElement;
  private joyTouchId: number | null = null;
  private joyCenter = { x: 0, y: 0 };
  private maxRadius = 44;

  constructor(callbacks: { onAttack: () => void; onInteract: () => void }) {
    this.isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    this.root = document.getElementById('touch-controls')!;
    this.zone = document.getElementById('joy-zone')!;
    this.knob = document.getElementById('joy-knob')!;

    this.zone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.joyTouchId !== null) return;
      const t = e.changedTouches[0];
      this.joyTouchId = t.identifier;
      const rect = this.zone.getBoundingClientRect();
      this.joyCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      this._updateJoystick(t.clientX, t.clientY);
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
      if (this.joyTouchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this.joyTouchId) {
          this._updateJoystick(t.clientX, t.clientY);
          break;
        }
      }
    }, { passive: false });

    const endJoy = (e: TouchEvent) => {
      if (this.joyTouchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === this.joyTouchId) {
          this.joyTouchId = null;
          this.state.moveX = 0;
          this.state.moveZ = 0;
          this.state.sprint = false;
          this.knob.style.transform = 'translate(0px, 0px)';
          break;
        }
      }
    };
    window.addEventListener('touchend', endJoy);
    window.addEventListener('touchcancel', endJoy);

    document.getElementById('touch-attack-btn')!.addEventListener('touchstart', (e) => {
      e.preventDefault();
      callbacks.onAttack();
    }, { passive: false });

    document.getElementById('touch-interact-btn')!.addEventListener('touchstart', (e) => {
      e.preventDefault();
      callbacks.onInteract();
    }, { passive: false });

    const jumpBtn = document.getElementById('touch-jump-btn')!;
    jumpBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.state.jump = true;
    }, { passive: false });
    jumpBtn.addEventListener('touchend', () => {
      this.state.jump = false;
    });
  }

  private _updateJoystick(clientX: number, clientY: number) {
    let dx = clientX - this.joyCenter.x;
    let dy = clientY - this.joyCenter.y;
    const dist = Math.hypot(dx, dy);
    if (dist > this.maxRadius) {
      dx = (dx / dist) * this.maxRadius;
      dy = (dy / dist) * this.maxRadius;
    }
    this.knob.style.transform = `translate(${dx}px, ${dy}px)`;
    this.state.moveX = dx / this.maxRadius;
    this.state.moveZ = -dy / this.maxRadius; // Up on joystick = forward (+moveZ)
    this.state.sprint = dist > this.maxRadius * 0.85;
  }

  setVisible(visible: boolean) {
    const show = visible && (this.isTouchDevice || window.innerWidth <= 900);
    this.root.classList.toggle('hidden', !show);
  }
}
