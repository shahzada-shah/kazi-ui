/**
 * Draws thousands of points that gather into a shape, lit from the side like
 * something you could hold. The graphics card moves them, so the page stays
 * quick. Every flock on a page shares one WebGL canvas, since browsers only
 * allow a few, and copies its picture from there.
 */

export type Point = [x: number, y: number, z: number];

export type FlockShape = {
  /** Where each point goes, in a space where 1 is about half the height. */
  points: Float32Array;
  /** The way the surface faces at each point, for the light. */
  facing: Float32Array;
  /** Half its width and height, with room to turn. */
  reach: [wide: number, tall: number];
  /** How it is turned after so many seconds, around x, y and z. */
  turn: (time: number) => Point;
  /** How much its surface gives, from 0 to 1. */
  soft: number;
  /** 1 for a sheet, which light meets on both sides. */
  sheet?: number;
  /** How many points it needs, when each one counts, and how wide they are in its own space. */
  count?: number;
  dot?: number;
};

/** Every shape has this many. Drawing fewer leaves some out evenly. */
export const MOST = 24000;

/** Chance that comes out the same every time, so a shape does too. */
export function dice(seed: number) {
  let now = seed;
  return () => (now = (now * 16807) % 2147483647) / 2147483647;
}

/** Two numbers for each point that spread evenly, however many of the points are drawn. */
const spread = (index: number) =>
  [(0.5 + index * 0.7548776662466927) % 1, (0.5 + index * 0.5698402909980532) % 1] as const;

/** Works something out the first time it is asked for. */
export function once<T>(make: () => T) {
  let made: T | undefined;
  return () => (made ??= make());
}

/** The points from left to right. They keep that order in every shape, so they flow from one to the next. */
export const leftToRight = once(() =>
  Uint32Array.from({ length: MOST }, (_, index) => index).sort((a, b) => spread(a)[0] - spread(b)[0]),
);

/** Where a point is, and the way the surface faces there. */
export type Place = [point: Point, facing: Point];

function lay(place: (index: number) => Place) {
  const [points, facing] = [new Float32Array(MOST * 3), new Float32Array(MOST * 3)];
  for (let index = 0; index < MOST; index++) {
    const [at, way] = place(index);
    points.set(at, index * 3);
    facing.set(way, index * 3);
  }
  return { points, facing };
}

/** Makes a shape from a way to place a point by chance. */
export function gather(place: (random: () => number) => Place) {
  const random = dice(7);
  const places = Array.from({ length: MOST }, () => place(random)).sort(([a], [b]) => a[0] - b[0]);
  const sorted: Place[] = [];
  leftToRight().forEach((index, rank) => (sorted[index] = places[rank]));
  return lay((index) => sorted[index]);
}

const TURN = Math.PI * 2;

export const shapes = {
  sphere: once<FlockShape>(() => ({
    ...lay((index) => {
      const [u, v] = spread(index);
      const x = u * 2 - 1;
      const wide = Math.sqrt(1 - x * x);
      const at: Point = [x, wide * Math.cos(v * TURN), wide * Math.sin(v * TURN)];
      return [at, at];
    }),
    reach: [1.06, 1.06],
    turn: (time) => [0.3 + time * 0.05, time * 0.16, 0.35],
    soft: 1,
  })),
  ribbon: once<FlockShape>(() => ({
    ...lay((index) => {
      const [u, v] = spread(index);
      const x = (u * 2 - 1) * 1.5;
      // A few keep to the edges, so they stay crisp.
      const across = (v < 0.05 ? -1 : v > 0.95 ? 1 : (v - 0.5) / 0.45) * 0.56;
      const [twist, tight] = [x * 1.35, 1.35 * across];
      const long = Math.hypot(1, tight);
      return [
        [x, across * Math.cos(twist), across * Math.sin(twist)],
        [tight / long, -Math.sin(twist) / long, Math.cos(twist) / long],
      ];
    }),
    reach: [1.55, 0.95],
    turn: (time) => [0.5 + time * 0.2, 0.3 * Math.sin(time * 0.23), 0.12 * Math.sin(time * 0.31)],
    soft: 0.7,
    sheet: 1,
  })),
};

/** Dust: points all around, before they have somewhere to be. */
const dust = once<FlockShape>(() => ({
  ...gather((random) => {
    const [around, up, far] = [random() * TURN, random() * 2 - 1, 0.5 + 1.1 * Math.sqrt(random())];
    const wide = Math.sqrt(1 - up * up);
    return [
      [wide * Math.cos(around) * far * 1.25, up * far * 0.85, wide * Math.sin(around) * far * 0.8],
      [0, 0, 0],
    ];
  }),
  reach: [1, 1],
  turn: (time) => [0, time * 0.12, 0],
  soft: 0.5,
}));

export type Flock = {
  from: Pick<FlockShape, "points" | "facing">;
  to: FlockShape;
  /** What it left, while that still turns. */
  left?: FlockShape;
  /** From 0 when it leaves one shape to 1 when it has reached the next. */
  along: number;
  /** 1 when it fills from the bottom up, and 0 when points leave in any order. */
  rise: number;
};

export const newFlock = (to: FlockShape, along = 0): Flock => ({ from: dust(), left: dust(), to, along, rise: 0 });

/** Sends the points to another shape from wherever they are. */
export function send(flock: Flock, to: FlockShape, time: number) {
  if (flock.along >= 1) Object.assign(flock, { from: flock.to, left: flock.to });
  else Object.assign(flock, { from: whereNow(flock, time), left: undefined });
  Object.assign(flock, { to, along: 0, rise: 0 });
}

/** Gets ready to build the shape from dust, or to let it fall apart again. */
export function build(flock: Flock) {
  if (flock.along >= 1) Object.assign(flock, { from: dust(), left: dust() });
  flock.rise = 1;
}

/** Three numbers of chance for each point. */
const luck = once(() => Float32Array.from({ length: MOST * 3 }, dice(3)));

/** The columns of the matrix that turns a point around x, then y, then z. */
function matrix([x, y, z]: Point) {
  const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  return [c * e, c * f, -d, b * d * e - a * f, b * d * f + a * e, b * c, a * d * e + b * f, a * d * f - b * e, a * c];
}
const straight = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const turned = (shape: FlockShape | undefined, time: number) => (shape ? matrix(shape.turn(time)) : straight);
const turnBy = (m: number[], from: Float32Array, i: number) =>
  [0, 1, 2].map((axis) => m[axis] * from[i] + m[axis + 3] * from[i + 1] + m[axis + 6] * from[i + 2]);

/** The part of the way each point has come: some leave later than others. The shader does the same. */
function part(along: number, late: number, rise = 0) {
  const each = rise ? 0.22 : 0.6;
  const k = Math.min(1, Math.max(0, (along - late * (1 - each)) / each));
  return k * k * k * (k * (k * 6 - 15) + 10);
}

function whereNow({ from, to, left, along, rise }: Flock, time: number) {
  const [a, b, chance] = [turned(left, time), turned(to, time), luck()];
  const now = { points: new Float32Array(MOST * 3), facing: new Float32Array(MOST * 3) };
  for (let i = 0; i < MOST * 3; i += 3) {
    const [start, end] = [turnBy(a, from.points, i), turnBy(b, to.points, i)];
    const [was, will] = [turnBy(a, from.facing, i), turnBy(b, to.facing, i)];
    const late = rise ? Math.min(1, Math.max(0, end[1] * 0.42 + 0.42 + chance[i] * 0.16)) : chance[i];
    const k = part(along, late, rise);
    const loose = Math.sin(k * Math.PI) * 0.5 * Math.min(1, Math.hypot(...end.map((to, axis) => to - start[axis])));
    for (let axis = 0; axis < 3; axis++) {
      now.points[i + axis] = start[axis] + (end[axis] - start[axis]) * k + (chance[i + axis] - 0.5) * loose;
      now.facing[i + axis] = was[axis] + (will[axis] - was[axis]) * k;
    }
  }
  return now;
}

/** Something about the shape, between what it leaves and what it becomes. */
export function between({ to, left, along, rise }: Flock, read: (shape: FlockShape) => number) {
  // Dust has no size of its own.
  const from = left && left !== dust() ? read(left) : read(to);
  return from + (read(to) - from) * (rise ? 1 : part(along, 0.5));
}

/** Lines another flock adds, to move its points and light them. */
export type Force = {
  uniforms: string;
  /** Gives `bend(vec3 point, vec3 luck)`, where a point goes instead. */
  bend: string;
  /** Gives `lit(vec3 point)`, how much of its light a point keeps. */
  lit: string;
};
const noForce: Force = {
  uniforms: "",
  bend: "vec3 bend(vec3 p, vec3 luck) { return p; }",
  lit: "float lit(vec3 p) { return 1.0; }",
};

const vertex = ({ uniforms, bend, lit }: Force) => `
precision highp float;
attribute vec3 from, to, luck, fromFacing, toFacing;
uniform mat3 turnFrom, turnTo, lean;
uniform float along, rise, time, broad, wave, sheet;
uniform vec3 lamp;
uniform vec2 unit, middle;
varying float size, seen, blur;
${uniforms}
${bend}
${lit}
void main() {
  vec3 start = turnFrom * from;
  vec3 end = turnTo * to;
  float late = mix(luck.x, clamp(end.y * 0.42 + 0.42 + luck.x * 0.16, 0.0, 1.0), rise);
  float each = mix(0.6, 0.22, rise);
  float k = clamp((along - late * (1.0 - each)) / each, 0.0, 1.0);
  k = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
  vec3 p = mix(start, end, k) + (luck - 0.5) * sin(k * 3.14159) * 0.5 * min(1.0, distance(start, end));
  vec3 n = mix(turnFrom * fromFacing, turnTo * toFacing, k);
  float keeps = lit(p);

  /* The surface breathes, and the light follows every rise and fall of it. */
  vec3 swing = vec3(p.x * 3.1 + time * 0.9, p.y * 3.7 - time * 0.7, p.z * 3.3 + time * 0.8);
  p += n * wave * (sin(swing.x) + sin(swing.y) + sin(swing.z)) * 0.45;
  n -= wave * vec3(3.1, 3.7, 3.3) * cos(swing) * 0.45;
  p += 0.004 * sin(time * (0.5 + luck.yzx) + luck * 40.0);

  p = bend(lean * p, luck);
  n = lean * n;
  float solid = min(1.0, length(n) * 1.6);
  n = normalize(n + vec3(0.0, 0.0, 0.0001));
  /* Light meets a sheet on the side you see. */
  n *= mix(1.0, sign(n.z + 0.0001), sheet);
  float light = 0.5 + 0.5 * dot(n, normalize(lamp));
  light = mix(0.45, light * light, solid);
  float ink = light;
  /* A thin line of it catches the edge. */
  float edge = 1.0 - abs(n.z);
  ink = mix(ink, 1.0, 0.45 * edge * edge * edge * solid);

  float near = 4.0 / max(4.0 - p.z, 0.5);
  gl_Position = vec4(p.xy * near * unit + middle, 0.0, 1.0);
  /* What is far from the front is a little out of focus, as in a photograph. */
  blur = clamp((0.35 - p.z) * 0.55, 0.0, 1.0) + 1.4 * max(0.0, p.z - 1.15);
  size = broad * near * (0.93 + 0.14 * luck.z) * (1.0 + 0.7 * blur);
  seen = mix(0.18, 1.0, ink) * mix(1.0, 0.34, min(1.0, blur)) * mix(0.55, 1.0, k) * keeps;
  /* One smaller than a pixel is drawn as a pixel, and fainter. */
  seen *= min(1.0, size * size);
  size = max(size, 1.0) + 1.0;
  gl_PointSize = size;
}`;

const fragment = `
precision highp float;
varying float size, seen, blur;
uniform vec4 color;
void main() {
  float inside = clamp(size * (0.5 - length(gl_PointCoord - 0.5)) / (1.0 + 1.2 * blur), 0.0, 1.0);
  gl_FragColor = vec4(color.rgb, 1.0) * color.a * seen * inside;
}`;

type Studio = {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  at: (name: string) => WebGLUniformLocation | null;
  buffers: WeakMap<Float32Array, WebGLBuffer>;
};

/** One for each kind of force. Null where there is no WebGL. */
const studios = new Map<Force, Studio | null>();

function open(force: Force): Studio | null {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, depth: false });
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex(force)],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  ["from", "to", "luck", "fromFacing", "toFacing"].forEach((name, index) =>
    gl.bindAttribLocation(program, index, name),
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const places = new Map<string, WebGLUniformLocation | null>();
  return {
    canvas,
    gl,
    buffers: new WeakMap(),
    at(name) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      return places.get(name)!;
    },
  };
}

export type FlockPicture = {
  time: number;
  /** How many points. */
  count: number;
  /** How wide a point is, in pixels of the canvas. */
  dot: number;
  /** How many pixels of the canvas 1 is. */
  unit: number;
  /** Red, green, blue and how solid, from 0 to 1. */
  color: number[];
  /** Where the light comes from. */
  lamp?: Point;
  /** How far the surface moves in and out. */
  wave: number;
  /** Turned further, around x and y. */
  lean?: [number, number];
  /** How far it is moved down, where 1 is half the height. */
  down?: number;
};

/** Draws a flock that fills the canvas. False when this browser cannot. `extra` holds the numbers a force adds. */
export function drawFlock(
  pen: CanvasRenderingContext2D,
  flock: Flock,
  { time, count, dot, unit, color, wave, lamp = [-0.55, 0.8, 0.45], lean = [0, 0], down = 0 }: FlockPicture,
  force = noForce,
  extra: Record<string, number[]> = {},
) {
  // The graphics card can be taken away, such as after sleep. Then it starts over.
  if (!studios.has(force) || studios.get(force)?.gl.isContextLost()) studios.set(force, open(force));
  const studio = studios.get(force);
  if (!studio) return false;
  const { canvas, gl, at, buffers } = studio;
  const { width, height } = pen.canvas;
  // It only grows, so flocks of different sizes do not keep resizing it.
  if (canvas.width < width) canvas.width = width;
  if (canvas.height < height) canvas.height = height;

  gl.viewport(0, canvas.height - height, width, height);
  gl.clear(gl.COLOR_BUFFER_BIT);
  [flock.from.points, flock.to.points, luck(), flock.from.facing, flock.to.facing].forEach((numbers, index) => {
    const known = buffers.get(numbers);
    const buffer = known ?? gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    if (!known) {
      gl.bufferData(gl.ARRAY_BUFFER, numbers, gl.STATIC_DRAW);
      buffers.set(numbers, buffer);
    }
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, 3, gl.FLOAT, false, 0, 0);
  });
  gl.uniformMatrix3fv(at("turnFrom"), false, turned(flock.left, time));
  gl.uniformMatrix3fv(at("turnTo"), false, turned(flock.to, time));
  gl.uniformMatrix3fv(at("lean"), false, matrix([lean[0], lean[1], 0]));
  const numbers = {
    along: flock.along,
    rise: flock.rise,
    time,
    broad: dot,
    wave: wave * between(flock, ({ soft }) => soft),
    sheet: between(flock, ({ sheet = 0 }) => sheet),
  };
  for (const [name, value] of Object.entries(numbers)) gl.uniform1f(at(name), value);
  gl.uniform3fv(at("lamp"), lamp);
  gl.uniform2f(at("unit"), (unit * 2) / width, (unit * 2) / height);
  gl.uniform2f(at("middle"), 0, -down);
  for (const [name, value] of Object.entries({ color, ...extra })) gl.uniform4fv(at(name), value);
  gl.drawArrays(gl.POINTS, 0, count);

  pen.clearRect(0, 0, width, height);
  pen.drawImage(canvas, 0, 0, width, height, 0, 0, width, height);
  return true;
}
