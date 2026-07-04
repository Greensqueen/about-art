import { Vector2 } from '../utils/Vector';

export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private oscillators: OscillatorNode[] = [];
  private gainNodes: GainNode[] = [];
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private delayGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying: boolean = false;
  private mousePosition: Vector2 = new Vector2(0, 0);
  private width: number = 0;
  private height: number = 0;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }

  setMousePosition(position: Vector2): void {
    this.mousePosition = position;
  }

  init(): void {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
  }

  start(): void {
    if (this.isPlaying || !this.audioContext) return;

    this.isPlaying = true;

    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = 0.3;
    this.masterGain.connect(this.audioContext.destination);

    this.delayNode = this.audioContext.createDelay(1);
    this.delayNode.delayTime.value = 0.4;

    this.delayFeedback = this.audioContext.createGain();
    this.delayFeedback.gain.value = 0.3;

    this.delayGain = this.audioContext.createGain();
    this.delayGain.gain.value = 0.2;

    this.delayNode.connect(this.delayFeedback);
    this.delayFeedback.connect(this.delayNode);
    this.delayNode.connect(this.delayGain);
    this.delayGain.connect(this.masterGain);

    const pentatonicFreqs = [
      261.63,
      329.63,
      392.00,
      523.25,
      659.25,
    ];

    for (let i = 0; i < pentatonicFreqs.length; i++) {
      const oscillator = this.audioContext!.createOscillator();
      const gainNode = this.audioContext!.createGain();

      oscillator.type = 'sine';
      const detune = (Math.random() - 0.5) * 4;
      oscillator.frequency.value = pentatonicFreqs[i] + detune;

      gainNode.gain.value = 0.008 + Math.random() * 0.004;

      oscillator.connect(gainNode);
      gainNode.connect(this.masterGain);
      gainNode.connect(this.delayNode);

      oscillator.start();

      this.oscillators.push(oscillator);
      this.gainNodes.push(gainNode);
    }

    const subOscillator = this.audioContext.createOscillator();
    const subGain = this.audioContext.createGain();

    subOscillator.type = 'sine';
    subOscillator.frequency.value = 65.41 + (Math.random() - 0.5) * 2;

    subGain.gain.value = 0.015;

    subOscillator.connect(subGain);
    subGain.connect(this.masterGain);

    subOscillator.start();

    this.oscillators.push(subOscillator);
    this.gainNodes.push(subGain);
  }

  stop(): void {
    if (!this.isPlaying) return;

    this.isPlaying = false;

    this.oscillators.forEach((oscillator) => {
      oscillator.stop();
      oscillator.disconnect();
    });

    this.gainNodes.forEach((gainNode) => {
      gainNode.disconnect();
    });

    if (this.delayNode) this.delayNode.disconnect();
    if (this.delayFeedback) this.delayFeedback.disconnect();
    if (this.delayGain) this.delayGain.disconnect();
    if (this.masterGain) this.masterGain.disconnect();

    this.oscillators = [];
    this.gainNodes = [];
    this.delayNode = null;
    this.delayFeedback = null;
    this.delayGain = null;
    this.masterGain = null;
  }

  toggle(): void {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.init();
      this.start();
    }
  }

  isActive(): boolean {
    return this.isPlaying;
  }

  update(): void {
    if (!this.isPlaying || !this.audioContext) return;

    const normalizedX = this.mousePosition.x / this.width;
    const normalizedY = this.mousePosition.y / this.height;

    const baseFreqs = [261.63, 329.63, 392.00, 523.25, 659.25];

    this.oscillators.forEach((oscillator, index) => {
      if (index < baseFreqs.length) {
        const freqVariation = normalizedY * 30;
        oscillator.frequency.value = baseFreqs[index] + freqVariation;
      }
    });

    this.gainNodes.forEach((gainNode, index) => {
      if (index < baseFreqs.length) {
        const baseGain = 0.008;
        const gainVariation = normalizedX * 0.006;
        gainNode.gain.value = baseGain + gainVariation;
      }
    });

    if (this.delayNode) {
      this.delayNode.delayTime.value = 0.3 + normalizedY * 0.3;
    }

    if (this.masterGain) {
      this.masterGain.gain.value = 0.2 + normalizedX * 0.2;
    }
  }
}
