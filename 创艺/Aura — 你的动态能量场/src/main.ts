import { Engine } from './core/Engine';
import { ParticleSystem, MoodType, MOOD_CONFIGS } from './particles/ParticleSystem';
import { AudioEngine } from './audio/AudioEngine';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const audioToggle = document.getElementById('audioToggle') as HTMLElement;
const audioIcon = document.getElementById('audioIcon') as HTMLElement;
const audioIconMuted = document.getElementById('audioIconMuted') as HTMLElement;
const freezeOverlay = document.getElementById('freezeOverlay') as HTMLElement;
const loadingScreen = document.getElementById('loadingScreen') as HTMLElement;
const moodButtons = document.querySelectorAll('.mood-btn') as NodeListOf<HTMLElement>;

const engine = new Engine(canvas);
const particleSystem = new ParticleSystem(window.innerWidth, window.innerHeight);
const audioEngine = new AudioEngine(window.innerWidth, window.innerHeight);

engine.addSubsystem({
  update: (deltaTime) => {
    particleSystem.setMousePosition(engine.getMousePosition());
    particleSystem.update(deltaTime);
    engine.setTrailAlpha(particleSystem.getTrailAlpha());
    audioEngine.setMousePosition(engine.getMousePosition());
    audioEngine.update();
  },
  render: (ctx) => {
    particleSystem.render(ctx);
  },
  resize: (width, height) => {
    particleSystem.resize(width, height);
    audioEngine.resize(width, height);
  },
});

audioToggle.addEventListener('click', () => {
  audioEngine.toggle();
  if (audioEngine.isActive()) {
    audioIcon.style.display = 'none';
    audioIconMuted.style.display = 'block';
  } else {
    audioIcon.style.display = 'block';
    audioIconMuted.style.display = 'none';
  }
});

moodButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const mood = button.dataset.mood as MoodType;
    particleSystem.setMood(mood);
    
    moodButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');
  });
});

let isFreezing = false;
let touchStartPos = { x: 0, y: 0 };
let touchStartTime = 0;
let touchMoved = false;

async function freezeAndCapture() {
  if (isFreezing) return;
  isFreezing = true;

  freezeOverlay.classList.add('active');
  engine.setFrozen(true);
  particleSystem.setFreezing(true);

  await new Promise((resolve) => setTimeout(resolve, 800));

  const link = document.createElement('a');
  link.download = `aura-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();

  try {
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/png');
    });
    if (blob) {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
    }
  } catch {
  }

  await new Promise((resolve) => setTimeout(resolve, 500));

  freezeOverlay.classList.remove('active');
  engine.setFrozen(false);
  particleSystem.setFreezing(false);
  isFreezing = false;
}

canvas.addEventListener('dblclick', freezeAndCapture);

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    freezeAndCapture();
  }
});

const freezeButton = document.createElement('button');
freezeButton.innerHTML = 'FREEZE';
freezeButton.style.cssText = `
  position: fixed;
  bottom: 40px;
  right: 20px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(0, 0, 0, 0.3);
  color: rgba(255, 255, 255, 0.6);
  font-size: 10px;
  letter-spacing: 1px;
  cursor: pointer;
  opacity: 0.5;
  transition: all 0.3s ease;
  backdrop-filter: blur(8px);
  display: none;
`;
freezeButton.addEventListener('click', (e) => {
  e.stopPropagation();
  freezeAndCapture();
});
freezeButton.addEventListener('mouseenter', () => {
  freezeButton.style.opacity = '1';
  freezeButton.style.transform = 'scale(1.1)';
});
freezeButton.addEventListener('mouseleave', () => {
  freezeButton.style.opacity = '0.5';
  freezeButton.style.transform = 'scale(1)';
});
document.body.appendChild(freezeButton);

function updateFreezeButtonVisibility() {
  if ('ontouchstart' in window) {
    freezeButton.style.display = 'flex';
    freezeButton.style.alignItems = 'center';
    freezeButton.style.justifyContent = 'center';
  }
}
updateFreezeButtonVisibility();
window.addEventListener('resize', updateFreezeButtonVisibility);

window.addEventListener('load', () => {
  setTimeout(() => {
    loadingScreen.style.opacity = '0';
    setTimeout(() => {
      loadingScreen.style.display = 'none';
    }, 500);
  }, 500);
  
  engine.start();
});
