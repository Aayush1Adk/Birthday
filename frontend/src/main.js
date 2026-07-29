import confetti from 'canvas-confetti';
import {
  initFaceLandmarker,
  detectFace,
  getMouthAspectRatio,
  getHatTransform,
} from './utils/mediaPipe.js';
import { AudioAnalyzer } from './utils/audioAnalyzer.js';
import { CanvasOverlay } from './components/canvasOverlay.js';
import { StarParticles } from './components/starParticles.js';

const STATES = {
  INIT: 0,
  HARDWARE: 1,
  TRACKING: 2,
  CANDLE: 3,
  BLOW_DETECT: 4,
  FLICKER_DIE: 5,
  NIGHT: 6,
};

let state = STATES.INIT;
let stream = null;
let blowAccumulatorMs = 0;
let dieStart = 0;
let hatRemoved = false;

const video = document.getElementById('camera');
const overlayCanvas = document.getElementById('overlay-canvas');
const starCanvas = document.getElementById('star-canvas');
const authOverlay = document.getElementById('auth-overlay');
const authForm = document.getElementById('auth-form');
const authError = document.getElementById('auth-error');
const statusBanner = document.getElementById('status-banner');
const birthdayMessage = document.getElementById('birthday-message');
const nightMusic = document.getElementById('night-music');

const overlay = new CanvasOverlay(overlayCanvas, video);
const stars = new StarParticles(starCanvas);
const audioAnalyzer = new AudioAnalyzer(0.03);

const BLOW_MAR_THRESHOLD = 0.15;
const BLOW_HOLD_MS = 500;

function setState(next) {
  state = next;
}

function showStatus(text) {
  statusBanner.textContent = text;
  statusBanner.classList.remove('hidden');
}

function hideStatus() {
  statusBanner.classList.add('hidden');
}

// STATE 0 — Auth
authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authError.classList.add('hidden');

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
try {
    const API_BASE = import.meta.env.VITE_API_URL || '';
    const res = await fetch(`${API_BASE}/api/auth/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      authError.textContent = data.message || 'Login failed';
      authError.classList.remove('hidden');
      return;
    }

    authOverlay.classList.add('hidden');
    setState(STATES.HARDWARE);
    await initHardware();
  } catch {
    authError.textContent = 'Could not reach server';
    authError.classList.remove('hidden');
  }
});

// STATE 1 — Camera & mic
async function initHardware() {
  showStatus('Allow camera & microphone access…');

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user' },
      audio: true,
    });

    video.srcObject = stream;
    await video.play();

    await initFaceLandmarker();
    await audioAnalyzer.init(stream);

    overlay.resize();
    stars.resize();

    hideStatus();
    setState(STATES.TRACKING);
    requestAnimationFrame(loop);
  } catch (err) {
    showStatus('Permission denied or device unavailable.');
    console.error(err);
  }
}

function triggerConfetti() {
  confetti({
    particleCount: 180,
    spread: 90,
    origin: { y: 0.65 },
  });
}

function startNightTransition() {
  document.body.classList.add('dark-theme');
  document.getElementById('blow-hint')?.classList.add('hidden');
  stars.start();
  birthdayMessage.classList.remove('hidden');
  setTimeout(() => {
    birthdayMessage.classList.add('at-top');
  }, 4000);

  document.getElementById('remove-hat-btn')?.classList.remove('hidden');
  document.getElementById('side-photos-left').classList.remove('hidden');
  document.getElementById('side-photos-right').classList.remove('hidden');
  nightMusic.volume = 0;
  nightMusic.play().catch(() => {});

  const fadeSteps = 30;
  let step = 0;
  const fadeInterval = setInterval(() => {
    step++;
    nightMusic.volume = Math.min(0.6, (step / fadeSteps) * 0.6);
    if (step >= fadeSteps) clearInterval(fadeInterval);
  }, 100);
}

function handleBlowTriggered(now) {
  setState(STATES.FLICKER_DIE);
  dieStart = now;
  overlay.extinguishFlame();
}


function loop(timestamp) {
  overlay.clear();

  let landmarks = null;

  if (video.readyState >= 2) {
    const result = detectFace(video, performance.now());
    landmarks = result?.faceLandmarks?.[0] ?? null;
  }

  // STATE 2–4 rendering & logic
  if (state >= STATES.TRACKING && state <= STATES.BLOW_DETECT) {
    if (landmarks) {
const hatTransform = getHatTransform(
  landmarks,
  overlayCanvas.width,
  overlayCanvas.height,
  video
);
      overlay.drawHat(hatTransform);
    }

    if (state >= STATES.CANDLE) {
      overlay.drawCupcake();
    }

    if (state === STATES.TRACKING) {
      setState(STATES.CANDLE);
    }

    if (state >= STATES.CANDLE) {
      setState(STATES.BLOW_DETECT);
    }

    if (state === STATES.BLOW_DETECT && landmarks) {
      const mar = getMouthAspectRatio(landmarks);
      const audioHit = audioAnalyzer.isBlowing();

      if (mar > BLOW_MAR_THRESHOLD && audioHit) {
        blowAccumulatorMs += 16;
      } else {
        blowAccumulatorMs = 0;
      }
      if (audioHit && mar > 0.08) {  // audio main signal, low MAR bar
  blowAccumulatorMs += 16;
}

      if (blowAccumulatorMs >= BLOW_HOLD_MS) {
         hideStatus();
        handleBlowTriggered(timestamp);
      }
    }
  }

  // STATE 5 — flicker & die
  if (state === STATES.FLICKER_DIE) {
    overlay.drawCupcake();
    const elapsed = timestamp - dieStart;
    overlay.updateFlameDie(elapsed / 500);

    if (elapsed >= 500) {
      triggerConfetti();
      setState(STATES.NIGHT);
      startNightTransition();
    }
  }

  if (state === STATES.NIGHT) {
    if (!hatRemoved && landmarks) {
      const hatTransform = getHatTransform(
        landmarks,
        overlayCanvas.width,
        overlayCanvas.height,
        video
      );
      overlay.drawHat(hatTransform);
    }
  }

  stars.draw();
  requestAnimationFrame(loop);
}

window.addEventListener('resize', () => {
  overlay.resize();
  stars.resize();
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'b' && state === STATES.BLOW_DETECT) {
    handleBlowTriggered(performance.now());
  }
});

document.getElementById('remove-hat-btn')?.addEventListener('click', () => {
  hatRemoved = true;
  document.getElementById('remove-hat-btn')?.classList.add('hidden');
});