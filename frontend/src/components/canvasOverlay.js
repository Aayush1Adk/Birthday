const hatImage = new Image();
hatImage.src = '/assets/hat.png';

export class CanvasOverlay {
  constructor(canvas, video) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.video = video;

    this.flameAlive = true;
    this.flameIntensity = 1;
    this.smokeParticles = [];
    this.flickerPhase = 0;
  }

  resize() {
  const frame = document.getElementById('camera-frame');
  const rect = frame.getBoundingClientRect();
  this.canvas.width = rect.width;
  this.canvas.height = rect.height;
}

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawHat(transform) {
    if (!hatImage.complete || !transform) return;

    const { x, y, scale, angle } = transform;

    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(angle);
    this.ctx.drawImage(hatImage, -scale / 2, -scale, scale, scale);
    this.ctx.restore();
  }

  drawCupcake() {
    const cx = this.canvas.width / 2;
    const cy = this.canvas.height * 0.78;
    const w = Math.min(this.canvas.width * 0.22, 180);

    // Wrapper
    this.ctx.fillStyle = '#f4c2c2';
    this.ctx.beginPath();
    this.ctx.moveTo(cx - w * 0.55, cy);
    this.ctx.lineTo(cx + w * 0.55, cy);
    this.ctx.lineTo(cx + w * 0.45, cy + w * 0.55);
    this.ctx.lineTo(cx - w * 0.45, cy + w * 0.55);
    this.ctx.closePath();
    this.ctx.fill();

    // Frosting
    this.ctx.fillStyle = '#fff0f5';
    this.ctx.beginPath();
    this.ctx.arc(cx, cy - w * 0.05, w * 0.5, Math.PI, 0);
    this.ctx.fill();

    // Candle
    this.ctx.fillStyle = '#ffd166';
    this.ctx.fillRect(cx - w * 0.04, cy - w * 0.45, w * 0.08, w * 0.35);

    if (this.flameAlive || this.flameIntensity > 0.05) {
      this.drawFlame(cx, cy - w * 0.48, w);
    }

    this.drawSmoke();
  }

  drawFlame(x, y, w) {
    this.flickerPhase += 0.25;
    const flicker = 0.75 + Math.sin(this.flickerPhase) * 0.15 + Math.random() * 0.1;
    const h = w * 0.22 * this.flameIntensity * flicker;

    const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, h);
    gradient.addColorStop(0, 'rgba(255,255,200,1)');
    gradient.addColorStop(0.5, 'rgba(255,140,0,0.9)');
    gradient.addColorStop(1, 'rgba(255,0,0,0)');

    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.ellipse(x, y - h / 2, w * 0.08, h, 0, 0, Math.PI * 2);
    this.ctx.fill();
  }

  extinguishFlame() {
    this.flameAlive = false;
    const cx = this.canvas.width / 2;
    const cy = this.canvas.height * 0.78;
    for (let i = 0; i < 20; i++) {
      this.smokeParticles.push({
        x: cx + (Math.random() - 0.5) * 20,
        y: cy - 80,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -1 - Math.random(),
        life: 1,
      });
    }
  }

  drawSmoke() {
    this.smokeParticles = this.smokeParticles.filter((p) => p.life > 0);

    for (const p of this.smokeParticles) {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.015;

      this.ctx.fillStyle = `rgba(180,180,180,${p.life * 0.4})`;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, 8 * p.life, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  updateFlameDie(progress) {
    // progress 0 → 1 over 500ms
    this.flameIntensity = Math.max(0, 1 - progress * 1.2);
  }
}