export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: number;
}

export type EmitterMode = "fountain" | "explosion" | "vortex" | "rain" | "firefly";

const MODES: EmitterMode[] = ["fountain", "explosion", "vortex", "rain", "firefly"];

export function nextMode(current: EmitterMode): EmitterMode {
  const i = MODES.indexOf(current);
  return MODES[(i + 1) % MODES.length];
}

export function createParticle(
  x: number,
  y: number,
  mode: EmitterMode,
  hueBase: number,
): Particle {
  const angle = Math.random() * Math.PI * 2;
  const speed = Math.random() * 3 + 1;
  let vx: number;
  let vy: number;

  switch (mode) {
    case "fountain":
      vx = (Math.random() - 0.5) * 3;
      vy = -(Math.random() * 5 + 3);
      break;
    case "explosion":
      vx = Math.cos(angle) * (speed * 2.5);
      vy = Math.sin(angle) * (speed * 2.5);
      break;
    case "vortex":
      vx = Math.cos(angle) * speed;
      vy = Math.sin(angle) * speed;
      break;
    case "rain":
      vx = (Math.random() - 0.5) * 0.5;
      vy = Math.random() * 2 + 2;
      break;
    case "firefly":
      vx = (Math.random() - 0.5) * 1.5;
      vy = (Math.random() - 0.5) * 1.5;
      break;
  }

  const maxLife = 60 + Math.random() * 80;
  return {
    x,
    y,
    vx,
    vy,
    life: maxLife,
    maxLife,
    size: Math.random() * 3 + 1,
    hue: hueBase + Math.random() * 40 - 20,
  };
}

export function updateParticle(
  p: Particle,
  mode: EmitterMode,
  gravity: number,
  dt: number,
): boolean {
  p.life -= dt;
  if (p.life <= 0) return false;

  if (mode === "vortex") {
    // apply a tangential force toward a slow spiral
    const drag = 0.98;
    p.vx = p.vx * drag - p.vy * 0.02;
    p.vy = p.vy * drag + p.vx * 0.02;
  } else if (mode === "firefly") {
    // random wandering with gentle drift
    p.vx += (Math.random() - 0.5) * 0.4;
    p.vy += (Math.random() - 0.5) * 0.4;
    p.vx *= 0.95;
    p.vy *= 0.95;
  } else {
    p.vy += gravity * dt;
  }

  p.x += p.vx * dt;
  p.y += p.vy * dt;
  return true;
}

export function drawParticle(
  ctx: CanvasRenderingContext2D,
  p: Particle,
  mode: EmitterMode,
): void {
  const alpha = p.life / p.maxLife;

  if (mode === "firefly") {
    // pulsing glow effect
    const pulse = 0.5 + 0.5 * Math.sin(p.life * 0.15);
    const glowAlpha = alpha * pulse;
    const radius = p.size * alpha;

    // outer glow
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 4);
    grad.addColorStop(0, `hsla(${p.hue}, 100%, 70%, ${glowAlpha * 0.6})`);
    grad.addColorStop(1, `hsla(${p.hue}, 100%, 70%, 0)`);
    ctx.globalAlpha = 1;
    ctx.fillStyle = grad;
    ctx.fillRect(p.x - radius * 4, p.y - radius * 4, radius * 8, radius * 8);

    // bright core
    ctx.globalAlpha = glowAlpha;
    ctx.fillStyle = `hsl(${p.hue}, 100%, 90%)`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = `hsl(${p.hue}, 100%, ${50 + (1 - alpha) * 30}%)`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
    ctx.fill();
  }
}
