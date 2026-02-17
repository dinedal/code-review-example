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

export type EmitterMode = "fountain" | "explosion" | "vortex" | "rain";

const MODES: EmitterMode[] = ["fountain", "explosion", "vortex", "rain"];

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
): void {
  const alpha = p.life / p.maxLife;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = `hsl(${p.hue}, 100%, ${50 + (1 - alpha) * 30}%)`;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
  ctx.fill();
}
