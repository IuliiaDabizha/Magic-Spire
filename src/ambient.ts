// Ambient Torchlight Embers & Candlelight Dust Motes (Classic Dark Dungeon Feel)

export function initAmbientParticles() {
  const canvas = document.getElementById('ambient-particles-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    if (!canvas) return;
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  interface Particle {
    x: number;
    y: number;
    radius: number;
    baseAlpha: number;
    alpha: number;
    alphaSpeed: number;
    vy: number;
    swayFreq: number;
    swayAmp: number;
    time: number;
    colorType: 'ember' | 'candle' | 'ash';
  }

  const PARTICLE_COUNT = 38;
  const particles: Particle[] = [];

  function createParticle(randomY: boolean = false): Particle {
    const colorTypes: ('ember' | 'candle' | 'ash')[] = ['ember', 'candle', 'ember', 'ash'];
    const colorType = colorTypes[Math.floor(Math.random() * colorTypes.length)];
    const baseAlpha = 0.2 + Math.random() * 0.45;

    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + Math.random() * 20,
      radius: 0.9 + Math.random() * 1.9,
      baseAlpha,
      alpha: baseAlpha,
      alphaSpeed: 0.015 + Math.random() * 0.025,
      vy: -(0.28 + Math.random() * 0.55),
      swayFreq: 0.006 + Math.random() * 0.012,
      swayAmp: 0.3 + Math.random() * 0.7,
      time: Math.random() * 1000,
      colorType
    };
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(createParticle(true));
  }

  function render() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.time += 1;
      p.y += p.vy;
      p.x += Math.sin(p.time * p.swayFreq) * p.swayAmp;

      // Candlelight flicker alpha
      p.alpha = p.baseAlpha + Math.sin(p.time * p.alphaSpeed) * 0.18;
      p.alpha = Math.max(0.06, Math.min(0.72, p.alpha));

      if (p.y < -20 || p.x < -20 || p.x > width + 20) {
        particles[i] = createParticle(false);
        continue;
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

      let gradColor = '245, 166, 66'; // warm candle amber
      if (p.colorType === 'ember') gradColor = '234, 88, 12';
      else if (p.colorType === 'ash') gradColor = '230, 206, 160';

      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2.6);
      grad.addColorStop(0, `rgba(${gradColor}, ${p.alpha})`);
      grad.addColorStop(0.45, `rgba(${gradColor}, ${p.alpha * 0.55})`);
      grad.addColorStop(1, `rgba(${gradColor}, 0)`);

      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}
