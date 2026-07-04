import { Vector2 } from '../utils/Vector';

export interface Subsystem {
  update?(deltaTime: number): void;
  render?(ctx: CanvasRenderingContext2D): void;
  resize?(width: number, height: number): void;
}

export class Engine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private subsystems: Subsystem[] = [];
  private animationId: number | null = null;
  private lastTime: number = 0;
  private width: number = 0;
  private height: number = 0;
  private mousePosition: Vector2 = new Vector2(-1000, -1000);
  private isFrozen: boolean = false;
  private trailAlpha: number = 0.05;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.resize();
    this.bindEvents();
  }

  private resize(): void {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.subsystems.forEach((s) => s.resize?.(this.width, this.height));
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      this.mousePosition = new Vector2(e.clientX, e.clientY);
    });
    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        this.mousePosition = new Vector2(
          e.touches[0].clientX,
          e.touches[0].clientY
        );
      }
    });
    window.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        this.mousePosition = new Vector2(
          e.touches[0].clientX,
          e.touches[0].clientY
        );
      }
    });
    window.addEventListener('touchend', () => {
      this.mousePosition = new Vector2(-1000, -1000);
    });
  }

  addSubsystem(subsystem: Subsystem): void {
    this.subsystems.push(subsystem);
  }

  getMousePosition(): Vector2 {
    return this.mousePosition;
  }

  getWidth(): number {
    return this.width;
  }

  getHeight(): number {
    return this.height;
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }

  setFrozen(frozen: boolean): void {
    this.isFrozen = frozen;
  }

  isFrozenState(): boolean {
    return this.isFrozen;
  }

  setTrailAlpha(alpha: number): void {
    this.trailAlpha = alpha;
  }

  start(): void {
    this.lastTime = performance.now();
    this.loop();
  }

  stop(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  private loop(): void {
    const currentTime = performance.now();
    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    if (!this.isFrozen) {
      this.update(deltaTime);
    }
    this.render();

    this.animationId = requestAnimationFrame(() => this.loop());
  }

  private update(deltaTime: number): void {
    this.subsystems.forEach((s) => s.update?.(deltaTime));
  }

  private render(): void {
    this.ctx.fillStyle = `rgba(10, 10, 15, ${this.trailAlpha})`;
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.subsystems.forEach((s) => s.render?.(this.ctx));
  }
}
