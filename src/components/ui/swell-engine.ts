/**
 * Draws a ball of glass with ripples that travel across it, one pixel at a time on
 * the graphics card. Every swell on a page shares one WebGL canvas, since
 * browsers only allow a few, and copies its picture from there.
 */

export type Rgb = [number, number, number];

export type Palette = {
  body: Rgb;
  /** What the film on a ripple goes through as it gets thicker. */
  first: Rgb;
  second: Rgb;
  third: Rgb;
  /** What the light that gathers in the glass drifts between. */
  warm: Rgb;
  cool: Rgb;
  deep: Rgb;
  /** The edge, where glass is thickest. */
  rim: Rgb;
  /** How strong the lamps are. */
  light: number;
  /** A wide lamp from above. */
  sky: number;
};

export const grey = (level: number): Rgb => [level, level, level + 0.006];

/** Black glass, for a dark page. */
const black: Palette = {
  body: grey(0.062),
  first: grey(0.5),
  second: grey(0.2),
  third: grey(0.015),
  warm: grey(0.17),
  cool: grey(0.22),
  deep: grey(0.12),
  rim: grey(0.46),
  light: 0.9,
  sky: 0.3,
};

/** Clear glass, for a light page. */
const white: Palette = {
  body: grey(0.885),
  first: grey(0.985),
  second: grey(0.8),
  third: grey(0.42),
  warm: grey(0.97),
  cool: grey(1),
  deep: grey(0.93),
  rim: grey(0.66),
  light: 1,
  sky: 0.75,
};

export const mix = (from: Rgb, to: Rgb, amount: number) =>
  from.map((channel, i) => channel + (to[i] - channel) * amount) as Rgb;

/** Between two palettes, for a page that goes from light to dark. */
const between = (from: Palette, to: Palette, amount: number) =>
  Object.fromEntries(
    (Object.keys(from) as (keyof Palette)[]).map((name) => {
      const [a, b] = [from[name], to[name]];
      return [name, typeof a === "number" ? a + ((b as number) - a) * amount : mix(a, b as Rgb, amount)];
    }),
  ) as Palette;

/** Black on a dark page and clear on a light one. */
export const glassFor = (dark: number) => between(white, black, dark);

export type SwellPicture = {
  palette: Palette;
  /** How far the ripples have traveled, in ripples. */
  travel: number;
  /** Seconds, for the light inside. */
  time: number;
  /** How tall the ripples are. 1 is the usual height. */
  depth: number;
  /** The side the ripples come from, in degrees around from the top. */
  from: number;
  /** 1 when they come from the middle instead, and spread as rings. */
  center: number;
};

const vertex = `
attribute vec2 corner;
varying vec2 at;
void main() { at = corner; gl_Position = vec4(corner, 0.0, 1.0); }`;

/** Lines another finish adds to the glass, each in its place, and how it hands over what they need. */
export type Glass = {
  uniforms?: string;
  /** Gives `touched(vec3)`, how far something lifts or dents the glass. */
  touched?: string;
  /** Changes `color` where the film splits light. */
  film?: string;
  /** Changes `color` once the shape is lit. */
  form?: string;
  /** Changes `color` under the lamps. */
  lamps?: string;
};

const fragment = ({
  uniforms = "",
  touched = "float touched(vec3 d) { return 0.0; }",
  film = "",
  form = "",
  lamps = "",
}: Glass) => `
precision highp float;
varying vec2 at;
uniform float pixels, travel, time, depth, from, center, light, sky;
uniform vec3 body, first, second, third, warm, cool, deep, rim;
${uniforms}

const float RADIUS = 0.9;
const float SPACING = 0.9;
/* The light and the wander of the ripples repeat every 200 seconds. */
const float BEAT = 0.0314159265;

/* Along a crest, the way the ripples travel, and the way they travel at this pixel. */
vec2 along;
vec3 flow;
vec3 across;

float bell(float x) { return exp(-x * x); }
float chance(float n) { return fract(sin(n * 12.9898) * 43758.5453); }

/* The ripples that travel across on their own. */
float ripples(vec3 d) {
  float v = dot(d.xy, along);
  /* A crest is never quite straight, and it bends a little as it goes. */
  float turned = acos(clamp(d.z, -1.0, 1.0));
  float u = mix(dot(d, flow), sqrt(turned * turned + 0.03), center)
    + 0.042 * sin(v * 2.1 + time * BEAT * 21.0)
    + 0.012 * sin(v * 5.1 - time * BEAT * 34.0 + 1.3);
  float place = u / SPACING - travel;
  float nearest = floor(place + 0.5);
  float sum = 0.0;
  /* The ripple here, and what is left of the ones beside it. */
  for (int i = -1; i <= 1; i++) {
    float number = nearest + float(i);
    float own = chance(mod(number, 64.0));
    float w = (place - number - 0.10 * (own - 0.5)) * SPACING;
    /* The front of a ripple is steeper than its back. */
    float lead = w / 0.09;
    float q = w / (0.094 - 0.020 * lead / sqrt(1.0 + lead * lead));
    /* Water that rises in the crest is missing beside it. */
    float shape = exp(-0.5 * q * q) - 0.20 * exp(-0.10 * q * q);
    /* Each one drags two smaller ones behind it, the way a drop does. */
    shape += 0.13 * bell((w + 0.29) / 0.095) + 0.05 * bell((w + 0.48) / 0.085);
    sum += shape * (0.92 + 0.16 * sin(v * 2.0 + own * 6.283 - time * BEAT * 27.0));
  }
  return sum;
}
${touched}
/* How high the water stands at a point of the ball. */
float swell(vec3 d, float tall) { return ripples(d) * tall + touched(d); }
float surface(vec3 p) {
  float r = length(p);
  return r - RADIUS * (0.995 + 0.056 * swell(p / r, depth));
}
vec3 facing(vec3 p) {
  vec2 e = vec2(0.006, -0.006);
  return normalize(
    e.xyy * surface(p + e.xyy) + e.yyx * surface(p + e.yyx) +
    e.yxy * surface(p + e.yxy) + e.xxx * surface(p + e.xxx));
}

/* The colors a thin film goes through as it gets thicker, around and around. */
vec3 film(float phase) {
  float t = fract(phase);
  vec3 c = mix(first, third, 0.86 * smoothstep(0.10, 0.25, t));
  c = mix(c, second, smoothstep(0.27, 0.42, t));
  return mix(c, first, smoothstep(0.50, 0.80, t));
}

void main() {
  along = vec2(cos(from), -sin(from));
  flow = normalize(vec3(along.y, -along.x, -0.2));

  /* Straight in, until it meets the glass. */
  vec3 p = vec3(at, 1.0);
  float near = 1.0;
  vec3 nearest = p;
  for (int i = 0; i < 60; i++) {
    float d = surface(p);
    if (d < near) { near = d; nearest = p; }
    if (d < 0.00002 || p.z < -0.35) break;
    p.z -= d * 0.9;
  }
  float cover = 1.0 - smoothstep(0.0, 2.6 / pixels, near);
  if (cover <= 0.0) { gl_FragColor = vec4(0.0); return; }

  /* Beside the edge, a pixel takes the color of the glass it all but touches. */
  p = nearest;
  vec3 n = facing(p);
  vec3 ball = normalize(p);
  across = normalize(mix(flow, vec3(ball.xy / max(length(ball.xy), 0.12), 0.05), center));
  float high = ripples(ball) * min(depth, 1.0);
  /* What the film mirrors: straight back in the middle, sideways near the rim. */
  vec3 eased = normalize(mix(ball, n, 0.5));
  vec2 mirror = 2.0 * eased.z * eased.xy;
  float edge = 1.0 - clamp(n.z, 0.0, 1.0);

  /* Through the glass to the far side, where the same ripples pass. */
  vec3 inward = refract(vec3(0.0, 0.0, -1.0), n, 0.74);
  vec3 far = normalize(p / RADIUS - 2.0 * dot(p / RADIUS, inward) * inward);
  float behind = ripples(far) * min(depth, 1.0);

  float hue = time * BEAT * 100.0;
  vec3 drift = mix(warm, cool, 0.5 + 0.5 * sin(hue + far.x * 1.2));
  drift = mix(drift, deep, 0.5 + 0.5 * sin(hue * 0.5 + far.y * 1.5 + 2.0));

  vec3 color = body * (1.0 + 0.05 * ball.y);
  color = mix(color, drift, 0.08 + 0.20 * smoothstep(-0.15, 0.9, behind));
  /* The crest of a far ripple bends light into a soft streak. */
  float streak = pow(clamp(behind, 0.0, 1.0), 3.0) * smoothstep(0.92, 0.45, length(p.xy));
  color = mix(color, mix(drift, vec3(1.0), 0.35 * light), streak * 0.55);

  /* Light from the upper left gathers at the lower right, and the ripples break it up. */
  vec2 pool = p.xy - vec2(0.44, -0.46) + 0.16 * across.xy * behind;
  float gather = exp(-dot(pool, pool) / 0.13);
  color = mix(color, mix(drift, vec3(1.0), 0.45 * light * gather), gather * (0.72 + 0.28 * clamp(behind, -0.3, 1.0)));

  /* Where the water rises, the film on it is thick enough to split light. */
  float thick = smoothstep(0.0, 0.62, high);
  /* Its color turns with the slope, so it runs along a ripple in long, slanted streaks. */
  float phase = 0.60 * dot(mirror, along) - 2.2 * dot(eased.xy - ball.xy, across.xy) + 0.10 * ball.x
    + 0.06 + 0.07 * sin(time * BEAT * 17.0);
  vec3 split = film(phase);
  /* It pales where the glass turns away, so no color draws a hard line. */
  split = mix(split, mix(first, vec3(1.0), 0.25 * light), 0.65 * smoothstep(0.22, 0.62, edge));
  color = mix(color, split, thick * 0.88);
${film}
  /* Form: the side of a ripple that faces the light is brighter. */
  vec3 lean = n - ball;
  color *= 1.0 + 0.22 * dot(lean, vec3(-0.45, 0.8, 0.2));
${form}
  /* The lamps and the sky above, mirrored by the surface as it moves. */
  float r = length(n.xy);
  float a = atan(n.x, n.y);
  float arc = (1.0 - smoothstep(0.030, 0.056, abs(r - 0.845))) * smoothstep(0.62, 0.22, abs(a - 0.02));
  color = mix(color, vec3(1.0), light * 0.50 * arc);
  /* A wide lamp from above lays a clean edge across the glass, and every ripple bends it. */
  float above = dot(n.xy, normalize(vec2(-0.42, 1.0)));
  float sheet = smoothstep(0.30, 0.335, above) * (1.0 - smoothstep(0.70, 0.76, r)) * (0.30 + 0.70 * smoothstep(0.30, 0.76, above));
  /* Only the side that faces the lamp, so no loose piece of it shows past a ripple. */
  sheet *= smoothstep(0.26, 0.50, dot(ball.xy, normalize(vec2(-0.62, 1.0))));
  color = mix(color, vec3(1.0), sky * sheet);
${lamps}
  float side = bell((r - 0.92) / 0.03) * smoothstep(0.75, 0.2, abs(a - 1.75));
  color = mix(color, vec3(1.0), light * 0.26 * side);

  /* Light runs along each crest, where it turns past a lamp, and gathers in one place. */
  float slope = dot(n.xy, across.xy) - dot(ball.xy, across.xy);
  float run = dot(ball.xy, along);
  float crest = smoothstep(0.35, 0.85, high);
  float bright = bell((slope + 0.12) / 0.15) * crest;
  float shine = bright * (0.16 + 0.84 * bell((run - 0.02) / 0.15));
  color = mix(color, vec3(1.0), light * shine * 0.85);

  /* The rim, where glass is thickest. */
  color = mix(color, rim, smoothstep(0.50, 1.0, edge) * 0.62);
  vec2 way = n.xy / max(r, 0.001);
  float corner = smoothstep(0.80, 1.0, dot(way, vec2(0.38, -0.925))) + smoothstep(0.88, 1.0, dot(way, vec2(-0.83, 0.557)));
  color = mix(color, third, corner * (1.0 - thick) * smoothstep(0.40, 0.90, edge) * 0.5);

  gl_FragColor = vec4(clamp(color, 0.0, 1.0) * cover, cover);
}`;

type Studio = {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  at: (name: string) => WebGLUniformLocation | null;
};

/** One for each kind of glass. Null where there is no WebGL. */
const studios = new Map<Glass, Studio | null>();

function open(glass: Glass): Studio | null {
  const canvas = document.createElement("canvas");
  // A new canvas is 300 by 150. This one has to stay square.
  canvas.width = canvas.height = 1;
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, depth: false });
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment(glass)],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "corner");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const places = new Map<string, WebGLUniformLocation | null>();
  return {
    canvas,
    gl,
    at(name) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      return places.get(name)!;
    },
  };
}

const plainGlass: Glass = {};

/** Draws a swell that fills the canvas. False when this browser cannot. `extra` holds the numbers a kind of glass adds. */
export function drawSwell(
  pen: CanvasRenderingContext2D,
  { palette, travel, time, depth, from, center }: SwellPicture,
  glass = plainGlass,
  extra: Record<string, number | number[]> = {},
) {
  // The graphics card can be taken away, such as after sleep. Then it starts over.
  if (!studios.has(glass) || studios.get(glass)?.gl.isContextLost()) studios.set(glass, open(glass));
  const studio = studios.get(glass);
  if (!studio) return false;
  const { canvas, gl, at } = studio;
  const pixels = pen.canvas.width;
  // It only grows, so swells of different sizes do not keep resizing it.
  if (canvas.width < pixels) canvas.width = canvas.height = pixels;

  gl.viewport(0, canvas.height - pixels, pixels, pixels);
  const values = {
    pixels,
    // Both start over where the shader repeats, since small numbers stay exact.
    travel: travel % 64,
    time: time % 200,
    depth,
    from: (from * Math.PI) / 180,
    center,
    ...palette,
    ...extra,
  };
  for (const [name, value] of Object.entries(values)) {
    if (typeof value === "number") gl.uniform1f(at(name), value);
    else if (value.length === 3) gl.uniform3fv(at(name), value);
    else gl.uniform4fv(at(name), value);
  }
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  pen.clearRect(0, 0, pixels, pixels);
  pen.drawImage(canvas, 0, 0, pixels, pixels, 0, 0, pixels, pixels);
  return true;
}
