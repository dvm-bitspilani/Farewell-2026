type Point = { x: number; y: number; color: string };

const SAMPLE_SIZE = 112;
const MAX_DPR = 1.5;

export const portraitTiming = {
  scanStart: .16,
  scanEnd: .72,
  revealStart: .27,
  revealEnd: .85,
  smokeEnd: 1.14,
};

function sample(image: HTMLImageElement | null, width: number, height: number): Point[] {
  if (!image?.naturalWidth) return [];
  const surface = document.createElement("canvas");
  surface.width = SAMPLE_SIZE;
  surface.height = SAMPLE_SIZE;
  const context = surface.getContext("2d", { willReadFrequently: true });
  if (!context) return [];

  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const w = image.naturalWidth * scale / width * SAMPLE_SIZE;
  const h = image.naturalHeight * scale / height * SAMPLE_SIZE;
  try {
    context.drawImage(image, (SAMPLE_SIZE - w) / 2, SAMPLE_SIZE - h, w, h);
    const { data } = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
    const points: Point[] = [];
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 160) continue;
      const pixel = i / 4;
      points.push({
        x: (pixel % SAMPLE_SIZE + .5) / SAMPLE_SIZE,
        y: (Math.floor(pixel / SAMPLE_SIZE) + .5) / SAMPLE_SIZE,
        color: `rgb(${data[i]}, ${data[i + 1]}, ${data[i + 2]})`,
      });
    }
    return points;
  } catch {
    return [];
  }
}

let sprites: HTMLCanvasElement[] | undefined;
function smokeSprites() {
  sprites ??= Array.from({ length: 4 }, (_, variant) => {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 48;
    const brush = sprite.getContext("2d");
    if (!brush) return sprite;
    for (let i = 0; i < 6; i++) {
      const angle = i * 2.4 + variant;
      const x = 24 + Math.cos(angle) * (5 + i);
      const y = 24 + Math.sin(angle) * (4 + i);
      const radius = 8 + (i * 3 + variant) % 7;
      const gradient = brush.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, "#d0e1ef44");
      gradient.addColorStop(.45, "#aebdce24");
      gradient.addColorStop(1, "#abbccc00");
      brush.fillStyle = gradient;
      brush.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    return sprite;
  });
  return sprites;
}

const clamp = (value: number) => Math.max(0, Math.min(value, 1));
const interpolate = (a: number, b: number, t: number) => a + (b - a) * t;

export function createSmoke(
  canvas: HTMLCanvasElement, outgoing: HTMLImageElement | null,
  incoming: HTMLImageElement | null, direction: number,
) {
  const context = canvas.getContext("2d");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!context || !width || !height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  context.scale(dpr, dpr);

  const start = sample(outgoing, width, height);
  const samePortrait = !!outgoing && !!incoming && outgoing.currentSrc === incoming.currentSrc;
  const end = samePortrait ? start : sample(incoming, width, height);
  const fallback = (): Point => ({
    x: .2 + Math.random() * .6,
    y: .18 + Math.random() * .72,
    color: "#afd9e9",
  });
  const count = Math.min(width < 240 ? 540 : 1250, Math.max(start.length, end.length, 260));
  const particles = Array.from({ length: count }, () => {
    // Match comparable rows so reconstruction follows the portrait instead of scattering.
    const rank = Math.random();
    const from = start[Math.floor(rank * start.length)] ?? fallback();
    const targetRank = samePortrait ? rank : clamp(rank + (Math.random() - .5) * .09);
    const to = end[Math.min(end.length - 1, Math.floor(targetRank * end.length))] ?? from;
    return {
      from, to, drift: .08 + Math.random() * .24, lift: .025 + Math.random() * .17,
      phase: Math.random() * Math.PI * 2, size: .6 + Math.random() * 1.9,
    };
  });
  const textures = smokeSprites();
  const { scanStart, scanEnd, revealStart, revealEnd, smokeEnd } = portraitTiming;

  return (seconds: number) => {
    context.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const { from, to, drift, lift, phase, size } = particles[i];
      const birth = interpolate(scanStart, scanEnd, from.y);
      const age = seconds - birth;
      if (age < 0 || seconds >= smokeEnd) continue;
      const returnStart = Math.max(birth + .07, revealStart + to.y * .28);
      const arrival = Math.max(returnStart + .17, revealEnd + to.y * .13);
      const progress = clamp((seconds - returnStart) / (arrival - returnStart));
      const settle = progress * progress * (3 - 2 * progress);
      const flow = clamp(age / .26);
      const curl = Math.sin(age * 11 + phase) * .026 * flow;
      const x = interpolate(from.x - direction * drift * flow + curl, to.x, settle);
      const y = interpolate(from.y - lift * flow + curl, to.y, settle);
      const fade = clamp(age / .065) * (1 - clamp((seconds - arrival + .045) / (smokeEnd - arrival + .045)));
      const fragment = 1 - clamp(age / .2);
      const grain = Math.max(fragment * .8, settle * .6);
      context.globalAlpha = fade * grain;
      context.fillStyle = settle < .5 ? from.color : to.color;
      const dot = size * (1 - settle * .42);
      context.fillRect(x * width, y * height, dot, dot);

      if (i % 3 === 0) {
        const spread = size * (4 + flow * 13) * (1 - settle * .8);
        context.globalAlpha = fade * (.25 + .4 * flow) * (1 - settle * .68);
        context.save();
        context.translate(x * width, y * height);
        context.rotate(phase + flow * direction);
        context.drawImage(textures[i % textures.length], -spread, -spread * .6, spread * 2, spread * 1.2);
        context.restore();
      }
    }
    context.globalAlpha = 1;
  };
}
