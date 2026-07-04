import { Particle } from './Particle';
import { NoiseField } from './NoiseField';
import { Vector2 } from '../utils/Vector';
import { HSL, lerp, hslToRgb } from '../utils/Color';

export type MoodType = 'serene' | 'fiery' | 'surge' | 'rebirth';

export interface MoodConfig {
  name: string;
  colorStart: HSL;
  colorEnd: HSL;
  noiseScale: number;
  speed: number;
  particleCount: number;
  interactionRadius: number;
  interactionStrength: number;
}

export const MOOD_CONFIGS: Record<MoodType, MoodConfig> = {
  serene: {
    name: '宁静',
    colorStart: { h: 240, s: 70, l: 45 },
    colorEnd: { h: 280, s: 80, l: 55 },
    noiseScale: 0.002,
    speed: 0.3,
    particleCount: 350,
    interactionRadius: 180,
    interactionStrength: 0.03,
  },
  fiery: {
    name: '炽烈',
    colorStart: { h: 340, s: 90, l: 55 },
    colorEnd: { h: 20, s: 100, l: 60 },
    noiseScale: 0.006,
    speed: 1.2,
    particleCount: 450,
    interactionRadius: 120,
    interactionStrength: 0.12,
  },
  surge: {
    name: '暗涌',
    colorStart: { h: 190, s: 80, l: 40 },
    colorEnd: { h: 230, s: 90, l: 50 },
    noiseScale: 0.004,
    speed: 0.6,
    particleCount: 400,
    interactionRadius: 200,
    interactionStrength: 0.06,
  },
  rebirth: {
    name: '新生',
    colorStart: { h: 150, s: 70, l: 45 },
    colorEnd: { h: 190, s: 80, l: 55 },
    noiseScale: 0.003,
    speed: 0.4,
    particleCount: 380,
    interactionRadius: 220,
    interactionStrength: 0.04,
  },
};

export class ParticleSystem {
  private particles: Particle[] = [];
  private noiseField: NoiseField;
  private width: number = 0;
  private height: number = 0;
  private mousePosition: Vector2 = new Vector2(-1000, -1000);
  private prevMousePosition: Vector2 = new Vector2(-1000, -1000);
  private mouseVelocity: number = 0;
  private currentMood: MoodType = 'serene';
  private targetMood: MoodType = 'serene';
  private moodTransitionProgress: number = 0;
  private freezeProgress: number = 0;
  private isFreezing: boolean = false;
  private moodSprites: Record<MoodType, HTMLCanvasElement>;
  private trailAlpha: number = 0.05;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.noiseField = new NoiseField(MOOD_CONFIGS.serene.noiseScale);
    this.moodSprites = this.createMoodSprites();
    this.initParticles(MOOD_CONFIGS.serene.particleCount);
  }

  private createMoodSprites(): Record<MoodType, HTMLCanvasElement> {
    const sprites: Record<MoodType, HTMLCanvasElement> = {} as Record<MoodType, HTMLCanvasElement>;
    
    Object.keys(MOOD_CONFIGS).forEach((key) => {
      const mood = key as MoodType;
      const config = MOOD_CONFIGS[mood];
      sprites[mood] = this.createColoredSprite(config.colorStart, config.colorEnd);
    });
    
    return sprites;
  }

  private createColoredSprite(colorStart: HSL, colorEnd: HSL): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const size = 128;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    
    const rgbStart = hslToRgb(colorStart.h, colorStart.s, colorStart.l);
    const rgbEnd = hslToRgb(colorEnd.h, colorEnd.s, colorEnd.l);
    
    const gradient = ctx.createRadialGradient(
      size / 2, size / 2, 0,
      size / 2, size / 2, size / 2
    );
    gradient.addColorStop(0, `rgba(${rgbStart.r}, ${rgbStart.g}, ${rgbStart.b}, 0.6)`);
    gradient.addColorStop(0.25, `rgba(${rgbStart.r}, ${rgbStart.g}, ${rgbStart.b}, 0.3)`);
    gradient.addColorStop(0.5, `rgba(${rgbEnd.r}, ${rgbEnd.g}, ${rgbEnd.b}, 0.15)`);
    gradient.addColorStop(0.75, `rgba(${rgbEnd.r}, ${rgbEnd.g}, ${rgbEnd.b}, 0.05)`);
    gradient.addColorStop(1, `rgba(${rgbEnd.r}, ${rgbEnd.g}, ${rgbEnd.b}, 0)`);
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
    
    return canvas;
  }

  private initParticles(count: number): void {
    this.particles = [];
    for (let i = 0; i < count; i++) {
      const x = Math.random() * this.width;
      const y = Math.random() * this.height;
      const particle = new Particle(x, y);
      particle.size = 15 + Math.random() * 25;
      particle.alpha = 0.02 + Math.random() * 0.03;
      this.particles.push(particle);
    }
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }

  setMousePosition(position: Vector2): void {
    this.mouseVelocity = position.distance(this.prevMousePosition);
    this.prevMousePosition = new Vector2(position.x, position.y);
    this.mousePosition = position;
  }

  getMousePosition(): Vector2 {
    return this.mousePosition;
  }

  getMouseVelocity(): number {
    return this.mouseVelocity;
  }

  setMood(mood: MoodType): void {
    if (mood !== this.currentMood) {
      this.targetMood = mood;
      this.moodTransitionProgress = 0;
    }
  }

  setFreezing(freezing: boolean): void {
    this.isFreezing = freezing;
  }

  getTrailAlpha(): number {
    return this.trailAlpha;
  }

  private getCurrentMoodConfig(): MoodConfig {
    const current = MOOD_CONFIGS[this.currentMood];
    const target = MOOD_CONFIGS[this.targetMood];

    if (this.currentMood === this.targetMood) {
      return current;
    }

    const t = this.moodTransitionProgress;
    return {
      name: current.name,
      colorStart: {
        h: lerp(current.colorStart.h, target.colorStart.h, t),
        s: lerp(current.colorStart.s, target.colorStart.s, t),
        l: lerp(current.colorStart.l, target.colorStart.l, t),
      },
      colorEnd: {
        h: lerp(current.colorEnd.h, target.colorEnd.h, t),
        s: lerp(current.colorEnd.s, target.colorEnd.s, t),
        l: lerp(current.colorEnd.l, target.colorEnd.l, t),
      },
      noiseScale: lerp(current.noiseScale, target.noiseScale, t),
      speed: lerp(current.speed, target.speed, t),
      particleCount: Math.round(lerp(current.particleCount, target.particleCount, t)),
      interactionRadius: lerp(current.interactionRadius, target.interactionRadius, t),
      interactionStrength: lerp(current.interactionStrength, target.interactionStrength, t),
    };
  }

  update(deltaTime: number): void {
    this.noiseField.update(deltaTime);
    const config = this.getCurrentMoodConfig();
    this.noiseField.setScale(config.noiseScale);

    if (this.moodTransitionProgress < 1 && this.currentMood !== this.targetMood) {
      this.moodTransitionProgress += deltaTime * 0.3;
      if (this.moodTransitionProgress >= 1) {
        this.moodTransitionProgress = 1;
        this.currentMood = this.targetMood;
      }
    }

    if (this.isFreezing) {
      this.freezeProgress = Math.min(this.freezeProgress + deltaTime * 3, 1);
    } else {
      this.freezeProgress = Math.max(this.freezeProgress - deltaTime * 2, 0);
    }

    const freezeFactor = 1 - this.freezeProgress;

    const targetTrailAlpha = this.isFreezing ? 0.15 : 0.04;
    this.trailAlpha = 1 - Math.pow(1 - targetTrailAlpha, deltaTime * 60);

    if (this.particles.length !== config.particleCount) {
      const diff = config.particleCount - this.particles.length;
      if (diff > 0) {
        for (let i = 0; i < diff; i++) {
          const x = Math.random() * this.width;
          const y = Math.random() * this.height;
          const particle = new Particle(x, y);
          particle.size = 15 + Math.random() * 25;
          particle.alpha = 0.02 + Math.random() * 0.03;
          this.particles.push(particle);
        }
      } else {
        this.particles.splice(0, -diff);
      }
    }

    const velocityBoost = 1 + Math.min(this.mouseVelocity * 0.02, 2);

    this.particles.forEach((particle) => {
      const noiseForce = this.noiseField.getForce(particle.position.x, particle.position.y);
      particle.applyForce(noiseForce.multiply(config.speed * freezeFactor));

      const dx = this.mousePosition.x - particle.position.x;
      const dy = this.mousePosition.y - particle.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < config.interactionRadius && distance > 0) {
        const radius = Math.max(distance, 10);
        const normalizedDx = dx / radius;
        const normalizedDy = dy / radius;

        const strengthMultiplier = config.interactionStrength * 8 * velocityBoost;
        const repulsionZone = 40;
        
        if (radius < repulsionZone) {
          const repulsionStrength = (1 - radius / repulsionZone) * strengthMultiplier * 3;
          particle.applyForce(new Vector2(-normalizedDx, -normalizedDy).multiply(repulsionStrength * freezeFactor));
        } else {
          const attractionStrength = (1 - (radius - repulsionZone) / (config.interactionRadius - repulsionZone)) * strengthMultiplier;
          
          const spiralForceX = -normalizedDy * attractionStrength * 0.5;
          const spiralForceY = normalizedDx * attractionStrength * 0.5;
          const attractionForceX = normalizedDx * attractionStrength * 0.3;
          const attractionForceY = normalizedDy * attractionStrength * 0.3;
          
          particle.applyForce(new Vector2(spiralForceX + attractionForceX, spiralForceY + attractionForceY).multiply(freezeFactor));
        }
      }

      particle.update(deltaTime);

      const progress = particle.life / particle.maxLife;
      particle.alpha = (0.01 + (1 - progress) * 0.04) * (1 + Math.sin(particle.life * 0.02) * 0.2);

      if (particle.position.x < -100 || particle.position.x > this.width + 100 ||
          particle.position.y < -100 || particle.position.y > this.height + 100) {
        particle.position.x = Math.random() * this.width;
        particle.position.y = Math.random() * this.height;
        particle.life = 0;
        particle.velocity = Vector2.random(-0.5, 0.5);
      }
    });
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    this.renderMouseGlow(ctx);
    this.renderConnections(ctx);

    const currentSprite = this.moodSprites[this.currentMood];
    const targetSprite = this.moodSprites[this.targetMood];
    const useBlended = this.currentMood !== this.targetMood;

    this.particles.forEach((particle) => {
      ctx.globalAlpha = particle.alpha;
      
      if (useBlended && targetSprite) {
        const t = this.moodTransitionProgress;
        ctx.globalAlpha = particle.alpha * (1 - t);
        ctx.drawImage(
          currentSprite,
          particle.position.x - particle.size,
          particle.position.y - particle.size,
          particle.size * 2,
          particle.size * 2
        );
        
        ctx.globalAlpha = particle.alpha * t;
        ctx.drawImage(
          targetSprite,
          particle.position.x - particle.size,
          particle.position.y - particle.size,
          particle.size * 2,
          particle.size * 2
        );
      } else {
        ctx.drawImage(
          currentSprite,
          particle.position.x - particle.size,
          particle.position.y - particle.size,
          particle.size * 2,
          particle.size * 2
        );
      }
    });

    ctx.restore();
  }

  private renderMouseGlow(ctx: CanvasRenderingContext2D): void {
    if (this.mousePosition.x < 0 || this.mousePosition.y < 0) return;

    const config = MOOD_CONFIGS[this.currentMood];
    const rgb = hslToRgb(config.colorStart.h, config.colorStart.s, config.colorStart.l);
    
    const baseSize = 60;
    const velocityPulse = Math.min(this.mouseVelocity * 0.5, 40);
    const size = baseSize + velocityPulse;
    
    const gradient = ctx.createRadialGradient(
      this.mousePosition.x, this.mousePosition.y, 0,
      this.mousePosition.x, this.mousePosition.y, size
    );
    gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.15)`);
    gradient.addColorStop(0.3, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.08)`);
    gradient.addColorStop(0.6, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.03)`);
    gradient.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);
    
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(this.mousePosition.x, this.mousePosition.y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  private renderConnections(ctx: CanvasRenderingContext2D): void {
    const connectionRadius = 100;
    
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const p1 = this.particles[i];
        const p2 = this.particles[j];
        const distance = p1.position.distance(p2.position);
        
        if (distance < connectionRadius) {
          const opacity = (1 - distance / connectionRadius) * 0.03 * p1.alpha * p2.alpha;
          ctx.globalAlpha = opacity;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(p1.position.x, p1.position.y);
          ctx.lineTo(p2.position.x, p2.position.y);
          ctx.stroke();
        }
      }
    }
  }
}
