export class StarParticles {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stars = [];
    this.glows = [];
    this.active = false;
    this.resize();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    if (this.stars.length === 0) this.spawn();
  }

  spawn() {
    this.stars = Array.from({ length: 120 }, () => ({
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      r: Math.random() * 1.8 + 0.4,
      twinkle: Math.random() * Math.PI * 2,
      speed: 0.02 + Math.random() * 0.03,
    }));

    this.glows = Array.from({ length: 25 }, () => ({
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      r: 20 + Math.random() * 40,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
    }));
  }

  start() {
    this.active = true;
  }

  draw() {
    if (!this.active) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const s of this.stars) {
      s.twinkle += s.speed;
      const alpha = 0.4 + Math.abs(Math.sin(s.twinkle)) * 0.6;
      this.ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      this.ctx.fill();
    }

    for (const g of this.glows) {
      g.x += g.vx;
      g.y += g.vy;

      if (g.x < 0 || g.x > this.canvas.width) g.vx *= -1;
      if (g.y < 0 || g.y > this.canvas.height) g.vy *= -1;

      const gradient = this.ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
      gradient.addColorStop(0, 'rgba(147,112,219,0.25)');
      gradient.addColorStop(1, 'rgba(147,112,219,0)');

      this.ctx.fillStyle = gradient;
      this.ctx.beginPath();
      this.ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }
}