import { Vector2 } from '../utils/Vector';
import { createNoise2D, createNoise3D } from 'simplex-noise';

export class NoiseField {
  private noise2D: (x: number, y: number) => number;
  private noise3D: (x: number, y: number, z: number) => number;
  private scale: number;
  private time: number = 0;

  constructor(scale: number = 0.005) {
    this.scale = scale;
    this.noise2D = createNoise2D();
    this.noise3D = createNoise3D();
  }

  setScale(scale: number): void {
    this.scale = scale;
  }

  update(deltaTime: number): void {
    this.time += deltaTime * 0.1;
  }

  getValue(x: number, y: number): number {
    return this.noise2D(x * this.scale, y * this.scale);
  }

  getValueWithTime(x: number, y: number): number {
    return this.noise3D(x * this.scale, y * this.scale, this.time);
  }

  getForce(x: number, y: number): Vector2 {
    const angle = this.getValueWithTime(x, y) * Math.PI * 2;
    return new Vector2(Math.cos(angle), Math.sin(angle));
  }

  getTime(): number {
    return this.time;
  }
}
