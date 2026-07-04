import { Vector2 } from '../utils/Vector';
import { HSL, hslToRgb } from '../utils/Color';

export class Particle {
  position: Vector2;
  velocity: Vector2;
  acceleration: Vector2;
  hue: number;
  saturation: number;
  lightness: number;
  alpha: number;
  size: number;
  life: number;
  maxLife: number;

  constructor(x: number, y: number) {
    this.position = new Vector2(x, y);
    this.velocity = Vector2.random(-1, 1);
    this.acceleration = Vector2.zero();
    this.hue = Math.random() * 360;
    this.saturation = 70 + Math.random() * 30;
    this.lightness = 50 + Math.random() * 20;
    this.alpha = 0.3 + Math.random() * 0.5;
    this.size = 1 + Math.random() * 3;
    this.life = 0;
    this.maxLife = 100 + Math.random() * 200;
  }

  update(deltaTime: number, damping: number = 0.98): void {
    this.velocity = this.velocity.add(this.acceleration);
    this.velocity = this.velocity.multiply(damping);
    this.position = this.position.add(this.velocity.multiply(deltaTime * 60));
    this.acceleration = Vector2.zero();
    this.life++;
  }

  applyForce(force: Vector2): void {
    this.acceleration = this.acceleration.add(force);
  }

  setColor(hsl: HSL): void {
    this.hue = hsl.h;
    this.saturation = hsl.s;
    this.lightness = hsl.l;
  }

  lerpColor(targetHsl: HSL, factor: number): void {
    this.hue += (targetHsl.h - this.hue) * factor;
    this.saturation += (targetHsl.s - this.saturation) * factor;
    this.lightness += (targetHsl.l - this.lightness) * factor;
  }

  getColorString(): string {
    const rgb = hslToRgb(this.hue, this.saturation, this.lightness);
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${this.alpha})`;
  }

  isDead(): boolean {
    return this.life > this.maxLife;
  }
}
