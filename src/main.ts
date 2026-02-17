import {
  type Particle,
  type EmitterMode,
  createParticle,
  updateParticle,
  drawParticle,
  nextMode,
} from "./particles";

const canvas = document.getElementById("canvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const ui = document.getElementById("ui")!;

let width = 0;
let height = 0;

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

// --- state ---
let mode: EmitterMode = "fountain";
let particles: Particle[] = [];
let mouseX = width / 2;
let mouseY = height / 2;
let mouseDown = false;
let hueBase = 0;
const gravity = 0.1;
const spawnRate = 8; // particles per frame while emitting
const maxParticles = 4000;

// --- input ---
canvas.addEventListener("mousemove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});
canvas.addEventListener("mousedown", () => (mouseDown = true));
canvas.addEventListener("mouseup", () => (mouseDown = false));
canvas.addEventListener("touchmove", (e) => {
  e.preventDefault();
  mouseX = e.touches[0].clientX;
  mouseY = e.touches[0].clientY;
}, { passive: false });
canvas.addEventListener("touchstart", (e) => {
  e.preventDefault();
  mouseDown = true;
  mouseX = e.touches[0].clientX;
  mouseY = e.touches[0].clientY;
}, { passive: false });
canvas.addEventListener("touchend", () => (mouseDown = false));

window.addEventListener("keydown", (e) => {
  if (e.key === " " || e.key === "m") {
    mode = nextMode(mode);
  }
});

// --- loop ---
let lastTime = 0;

function frame(time: number) {
  const dt = Math.min((time - lastTime) / 16.667, 3); // normalise to ~60fps
  lastTime = time;

  // fade trail
  ctx.globalAlpha = 0.15;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 1;

  // spawn
  if (mouseDown && particles.length < maxParticles) {
    for (let i = 0; i < spawnRate; i++) {
      particles.push(createParticle(mouseX, mouseY, mode, hueBase));
    }
  }

  // auto-emit a gentle stream from center when idle
  if (!mouseDown && particles.length < 200) {
    for (let i = 0; i < 2; i++) {
      particles.push(
        createParticle(width / 2, height / 2, mode, hueBase),
      );
    }
  }

  hueBase = (hueBase + 0.3) % 360;

  // update + draw
  particles = particles.filter((p) => {
    const alive = updateParticle(p, mode, gravity, dt);
    if (alive) drawParticle(ctx, p, mode);
    return alive;
  });

  // HUD
  ui.textContent = `mode: ${mode}  |  particles: ${particles.length}  |  click & drag to emit  |  space to switch mode`;

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
