/*
 * Where every dot goes. Thinking Orbs draws what this file works out.
 */

/** Where a dot is, from -1 to 1 on each axis with z toward you, and how bright it is, from 0 to 1. */
export type Dot = [x: number, y: number, z: number, glow: number];

/** Places dot `i` of `n` at `t` seconds. */
export type Shape = (i: number, n: number, t: number) => Dot;

export const TURN = Math.PI * 2;
export const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export const wrap = (value: number) => value - Math.floor(value);

/** Leans a shape toward you, so it reads as solid. */
export function tilt([x, y, z, glow]: Dot, angle: number): Dot {
  return [x, y * Math.cos(angle) - z * Math.sin(angle), y * Math.sin(angle) + z * Math.cos(angle), glow];
}

/** Dots spread evenly over a ball. */
export function ball(i: number, n: number, spin: number): [number, number, number] {
  const y = 1 - (2 * (i + 0.5)) / n;
  const ring = Math.sqrt(1 - y * y);
  const angle = i * GOLDEN + spin;
  return [ring * Math.cos(angle), y, ring * Math.sin(angle)];
}

/** A ball that turns while slow swells roll through it. */
const thinking: Shape = (i, n, t) => {
  const [x, y, z] = ball(i, n, t * 0.35);
  const swell =
    (Math.sin(x * 2.7 + t * 1.3) + Math.sin(y * 3.1 - t * 1.1 + z * 1.4) + Math.sin(z * 2.3 + t * 0.9 + x * 1.7)) / 3;
  const r = 0.87 + swell * 0.13;
  return tilt([x * r, y * r, z * r, Math.max(0, swell) * 1.3], 0.35);
};

/** A ball that breathes in and out, for when it is a person's turn. */
const waiting: Shape = (i, n, t) => {
  const breath = (1 - Math.cos(t * 1.25)) / 2;
  const [x, y, z] = ball(i, n, t * 0.12);
  const r = 0.62 + 0.3 * breath;
  return tilt([x * r, y * r, z * r, 0.1 + 0.4 * (1 - breath)], 0.3);
};

/** Three rings that tumble inside each other, with a bright run of dots along each. */
const working: Shape = (i, n, t) => {
  const ring = i % 3;
  const along = Math.floor(i / 3) / Math.ceil(n / 3);
  const angle = along * TURN;
  const r = 0.98 - ring * 0.2;
  const x = Math.cos(angle) * r;
  const flat = Math.sin(angle) * r;
  const lean = t * (0.5 + ring * 0.22) + ring * 1.1;
  const y = flat * Math.cos(lean);
  const z = flat * Math.sin(lean);
  const turn = ring * 1.05 + t * 0.2;
  const lead = wrap(t * (0.45 - ring * 0.07) - along);
  return [
    x * Math.cos(turn) - y * Math.sin(turn),
    x * Math.sin(turn) + y * Math.cos(turn),
    z,
    0.12 + 0.88 * Math.exp(-lead * 4),
  ];
};

/** A ring around a check mark. */
const done: Shape = (i, n, t) => {
  const breath = 1 + Math.sin(t * 1.6) * 0.015;
  const edge = Math.round(n * 0.66);
  if (i < edge) {
    // Three rows deep, so the ring keeps the weight of the other shapes.
    const deep = i % 3;
    const angle = ((Math.floor(i / 3) + deep / 3) / Math.ceil(edge / 3)) * TURN + t * 0.12;
    const r = (0.93 - deep * 0.075) * breath;
    return [Math.cos(angle) * r, Math.sin(angle) * r, 0.1, 0.35];
  }
  const j = i - edge;
  const deep = (j % 3) - 1;
  const along = (Math.floor(j / 3) + 0.5) / Math.ceil((n - edge) / 3);
  const [x, y] =
    along < 0.34
      ? [-0.36 + (along / 0.34) * 0.26, 0.04 + (along / 0.34) * 0.26]
      : [-0.1 + ((along - 0.34) / 0.66) * 0.48, 0.3 - ((along - 0.34) / 0.66) * 0.54];
  return [x * breath, (y + deep * 0.075) * breath, 0.6, 1];
};

export const shapes = { thinking, working, waiting, done };

/* ---------- Motion ---------- */

/** How long a dot takes to reach the next shape, and how much later the last one sets off. */
const FLOW_SECONDS = 0.85;
const SPREAD_SECONDS = 0.3;
const ARRIVE_SECONDS = 0.6;
/** How long a ripple takes to cross the orb. */
const RIPPLE_SECONDS = 1.1;

/** One orb between frames. */
export type Orb = {
  state: string;
  clock: number;
  /** How fast the clock runs. It eases to a new speed. */
  rate: number;
  /** Seconds since the state changed, and since the orb first appeared. */
  since: number;
  age: number;
  from: Dot[];
  dots: Dot[];
  /** Seconds since the last ripple set off. Set it to 0 to start one. */
  ripple: number;
  /** How far it is turned from where it would be, sideways and up. */
  turned: { x: number; y: number };
};

export function createOrb(state: string): Orb {
  return {
    state,
    clock: 2,
    rate: 1,
    since: 0,
    age: 0,
    from: [],
    dots: [],
    ripple: RIPPLE_SECONDS,
    turned: { x: 0, y: 0 },
  };
}

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** Starts and ends at rest, with no sudden change in between. */
const glide = (p: number) => p * p * p * (p * (p * 6 - 15) + 10);

/** Moves an orb on by `seconds` and gives its dots. Hold it `still` for people who ask for less movement. */
export function advance(
  orb: Orb,
  seconds: number,
  { state, place, count, speed, still }: { state: string; place: Shape; count: number; speed: number; still: boolean },
): Dot[] {
  // A tab coming back, or a slow frame, should not make it jump.
  const dt = Math.min(0.05, Math.max(0, seconds));
  orb.rate += (speed - orb.rate) * (1 - Math.exp(-dt * 6));
  orb.clock += still ? 0 : dt * orb.rate;
  orb.age += dt;
  const before = orb.since;
  orb.since += dt;
  orb.ripple += dt;

  // A new orb grows out of its middle, and a new state starts from wherever the dots are.
  if (orb.state !== state) {
    orb.from = orb.dots;
    orb.state = state;
    orb.since = 0;
  } else if (orb.from.length === 0) {
    orb.from = Array.from({ length: count }, () => [0, 0, 0, 0]);
  }

  // Finishing sends one ripple out, as the check mark lands.
  if (state === "done" && orb.from.length > 0 && before < 0.7 && orb.since >= 0.7 && orb.age > orb.since)
    orb.ripple = 0;

  const flowing = !still && orb.from.length === count && orb.since < FLOW_SECONDS + SPREAD_SECONDS;
  const dots: Dot[] = [];
  for (let i = 0; i < count; i++) {
    let [x, y, z, glow] = place(i, count, orb.clock);
    if (flowing) {
      const [fromX, fromY, fromZ, fromGlow] = orb.from[i];
      // The change passes through from one side to the other, and the dots turn as they go.
      const start = clamp((fromX - fromY * 0.4 + 1) / 2) * SPREAD_SECONDS;
      const mix = glide(clamp((orb.since - start) / FLOW_SECONDS));
      const air = 4 * mix * (1 - mix);
      const mx = fromX + (x - fromX) * mix;
      const my = fromY + (y - fromY) * mix;
      const angle = air * 0.45;
      const wide = 1 + air * 0.07;
      x = (mx * Math.cos(angle) - my * Math.sin(angle)) * wide;
      y = (mx * Math.sin(angle) + my * Math.cos(angle)) * wide;
      z = fromZ + (z - fromZ) * mix;
      glow = fromGlow + (glow - fromGlow) * mix + air * 0.12;
    }
    dots.push([x, y, z, glow]);
  }
  orb.dots = dots;
  if (still) return dots;

  // The whole orb sways a little.
  const yaw = Math.sin(orb.clock * 0.55) * 0.1 + orb.turned.x;
  const pitch = Math.sin(orb.clock * 0.43 + 1) * 0.07 + orb.turned.y;
  const [cosYaw, sinYaw, cosPitch, sinPitch] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  const wave = orb.ripple / RIPPLE_SECONDS;

  return dots.map(([x0, y0, z0, glow0]) => {
    const z1 = z0 * cosYaw - x0 * sinYaw;
    let x = x0 * cosYaw + z0 * sinYaw;
    let y = y0 * cosPitch - z1 * sinPitch;
    const z = y0 * sinPitch + z1 * cosPitch;
    let glow = glow0;
    if (wave < 1) {
      const out = Math.hypot(x, y);
      const crest = Math.exp(-(((out - wave * 1.5) * 4.2) ** 2)) * (1 - wave);
      x *= 1 + crest * 0.16;
      y *= 1 + crest * 0.16;
      glow += crest * 0.85;
    }
    return [x, y, z, Math.min(1, glow)];
  });
}

/* ---------- Color ---------- */

const PALETTE = 48;

/** Blends hex colors into a loop of steps, for `tone` to pick from. */
export function palette(colors: readonly string[]): string[] {
  const parts = colors.map((color) => {
    const hex = color.length === 4 ? color.replace(/[^#]/g, "$&$&") : color;
    return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  });
  return Array.from({ length: PALETTE }, (_, step) => {
    const at = (step / PALETTE) * parts.length;
    const from = parts[Math.floor(at)];
    const to = parts[Math.ceil(at) % parts.length];
    const mix = at % 1;
    return `#${from
      .map((value, i) =>
        Math.round(value + (to[i] - value) * mix)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")}`;
  });
}

/** Which step of the palette a dot takes. The colors drift slowly across the orb. */
export const tone = ([x, y]: Dot, orb: Orb) =>
  Math.floor(wrap(x * 0.26 + y * 0.2 + orb.clock * 0.05) * PALETTE) % PALETTE;

/** How big a dot is, for an orb `reach` from its middle to its edge. */
export const dotSize = (reach: number, count: number) => (reach * 0.46) / Math.sqrt(count);

/** How many dots suit an orb this wide. */
export const dotCount = (size: number) => Math.round(Math.min(420, Math.max(40, 10 + size * 2.3)));

/** What to draw for a dot: across, down and radius as parts of the reach and dot size, then opacity and bloom. */
export function appearance(
  [x, y, z, glow]: Dot,
  orb: Orb,
): [x: number, y: number, radius: number, opacity: number, bloom: number] {
  const near = (z + 1) / 2;
  const perspective = 0.9 + near * 0.12;
  const arrived = clamp(orb.age / ARRIVE_SECONDS);
  // A small orb has few dots, so each has to carry more.
  const few = clamp((150 - orb.dots.length) / 90) * 0.24;
  return [
    x * perspective,
    y * perspective,
    0.55 + near * 0.4 + glow * 0.45,
    Math.min(1, 0.1 + few * (0.4 + near) + near * near * 0.46 + glow * (0.25 + near * 0.62)) * arrived,
    Math.max(0, glow - 0.45) * near * 0.12 * arrived,
  ];
}
