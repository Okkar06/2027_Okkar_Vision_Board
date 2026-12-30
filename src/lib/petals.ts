const COLORS = [
  "#b79ce6",
  "#f3a5bf",
  "#cdb8f1",
  "#f9bfd2",
  "#a9cba0",
  "#f2cd6b",
];

type Petal = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  turn: number;
  spin: number;
  color: string;
  life: number;
};

let canvas: HTMLCanvasElement | null = null;
let petals: Petal[] = [];

export function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function tick(context: CanvasRenderingContext2D, previous: number) {
  requestAnimationFrame((now) => {
    if (!canvas) return;
    const step = Math.min(32, now - previous) / 16;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    petals = petals.filter(
      ({ life, y }) => life > 0 && y < window.innerHeight + 40,
    );
    for (const petal of petals) {
      petal.vx *= 0.985 ** step;
      petal.vy = Math.min(petal.vy + 0.13 * step, 3.4);
      petal.x += (petal.vx + Math.sin(petal.life / 14) * 0.7) * step;
      petal.y += petal.vy * step;
      petal.turn += petal.spin * step;
      petal.life -= step;
      context.save();
      context.globalAlpha = Math.min(1, petal.life / 30);
      context.translate(petal.x, petal.y);
      context.rotate(petal.turn);
      context.scale(1, 0.55 + Math.sin(petal.life / 11) * 0.35);
      context.fillStyle = petal.color;
      context.beginPath();
      context.moveTo(0, -petal.size);
      context.bezierCurveTo(
        petal.size,
        -petal.size,
        petal.size * 0.7,
        petal.size * 0.6,
        0,
        petal.size,
      );
      context.bezierCurveTo(
        -petal.size * 0.7,
        petal.size * 0.6,
        -petal.size,
        -petal.size,
        0,
        -petal.size,
      );
      context.fill();
      context.restore();
    }
    if (petals.length > 0) {
      tick(context, now);
    } else {
      canvas.remove();
      canvas = null;
    }
  });
}

function add(count: number, make: () => Partial<Petal>) {
  for (let index = 0; index < count; index += 1) {
    petals.push({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4 + Math.random() * 5,
      turn: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]!,
      life: 90 + Math.random() * 50,
      ...make(),
    });
  }
}

/** A small puff from a point, or a long shower across the page. */
export function scatterPetals(
  size: "burst" | "shower",
  origin: { x: number; y: number },
) {
  if (prefersReducedMotion()) return;
  const isRunning = canvas !== null;
  canvas ??= document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    canvas = null;
    return;
  }

  add(size === "burst" ? 18 : 36, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * (size === "burst" ? 3.5 : 7);
    return {
      ...origin,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.5,
    };
  });
  if (size === "shower") {
    add(90, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * window.innerHeight * 0.7,
      vy: 1 + Math.random() * 1.5,
      size: 6 + Math.random() * 7,
      life: 230 + Math.random() * 120,
    }));
  }

  if (isRunning) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;z-index:40;pointer-events:none";
  context.scale(ratio, ratio);
  document.body.append(canvas);
  tick(context, performance.now());
}
