/*
 * Makes a QR code from text, after ISO/IEC 18004: UTF-8 bytes, and enough spare to read it
 * with up to 15 percent of it covered. Versions 1 to 20, which is up to 666 bytes.
 */

/** Check words in each block, and how many blocks there are, for each version. */
const CHECKS = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];
const BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];

// Numbers in the field QR codes calculate in.
const POWER: number[] = [];
const LOG: number[] = [];
for (let index = 0, value = 1; index < 255; index++) {
  POWER[index] = value;
  LOG[value] = index;
  value = value < 128 ? value * 2 : (value * 2) ^ 0x11d;
}
const times = (a: number, b: number) => (a && b ? POWER[(LOG[a] + LOG[b]) % 255] : 0);

/** The check words for a block of data. */
function checksFor(data: number[], count: number) {
  let base = [1];
  for (let index = 0; index < count; index++) {
    const next = Array<number>(base.length + 1).fill(0);
    base.forEach((each, at) => {
      next[at] ^= each;
      next[at + 1] ^= times(each, POWER[index]);
    });
    base = next;
  }
  const rest = [...data, ...Array<number>(count).fill(0)];
  data.forEach((_, at) => {
    const lead = rest[at];
    base.forEach((each, index) => (rest[at + index] ^= times(each, lead)));
  });
  return rest.slice(data.length);
}

/** Where the small squares have their middle, on both sides. */
function smallSquares(version: number) {
  if (version === 1) return [];
  const size = version * 4 + 17;
  const count = Math.floor(version / 7) + 2;
  const step = Math.ceil((size - 13) / (count * 2 - 2)) * 2;
  return [6, ...Array.from({ length: count - 1 }, (_, index) => size - 7 - step * (count - 2 - index))];
}

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** Rows of dark and light, or null when the text is too long. */
export function qrCode(text: string): boolean[][] | null {
  const bytes = [...new TextEncoder().encode(text)];
  for (let version = 1; version <= CHECKS.length; version++) {
    const { size, dark, fixed } = frame(version);
    const words = Math.floor(fixed.flat().filter((each) => !each).length / 8);
    const [checks, blocks] = [CHECKS[version - 1], BLOCKS[version - 1]];
    const room = words - checks * blocks;
    const lengthBits = version < 10 ? 8 : 16;
    if (4 + lengthBits + bytes.length * 8 > room * 8) continue;

    // The kind of data, how much, the data, an end, and words that only fill.
    const bits: number[] = [];
    const push = (value: number, count: number) => {
      for (let bit = count - 1; bit >= 0; bit--) bits.push((value >> bit) & 1);
    };
    push(4, 4);
    push(bytes.length, lengthBits);
    bytes.forEach((byte) => push(byte, 8));
    push(0, Math.min(4, room * 8 - bits.length));
    push(0, (8 - (bits.length % 8)) % 8);
    for (let fill = 0xec; bits.length < room * 8; fill ^= 0xfd) push(fill, 8);
    const data = Array.from({ length: room }, (_, at) =>
      bits.slice(at * 8, at * 8 + 8).reduce((sum, bit) => sum * 2 + bit, 0),
    );

    // The first blocks may be a word shorter than the last.
    const short = Math.floor(room / blocks);
    const longer = room % blocks;
    let from = 0;
    const parts = Array.from({ length: blocks }, (_, index) => {
      const part = data.slice(from, (from += short + (index >= blocks - longer ? 1 : 0)));
      return { part, check: checksFor(part, checks) };
    });
    const mixed: number[] = [];
    for (let at = 0; at <= short; at++) for (const { part } of parts) if (at < part.length) mixed.push(part[at]);
    for (let at = 0; at < checks; at++) for (const { check } of parts) mixed.push(check[at]);

    // Up and down in pairs of columns, from the right.
    let bit = 0;
    for (let right = size - 1; right > 0; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step++) {
        const y = ((right + 1) & 2) === 0 ? size - 1 - step : step;
        for (const x of [right, right - 1]) {
          if (fixed[y][x]) continue;
          dark[y][x] = Boolean(((mixed[bit >> 3] ?? 0) >> (7 - (bit & 7))) & 1);
          bit++;
        }
      }
    }

    // The mask with the fewest patterns that could confuse a camera.
    let best: { cost: number; rows: boolean[][] } | undefined;
    MASKS.forEach((mask, kind) => {
      const rows = dark.map((row, y) => row.map((on, x) => (fixed[y][x] ? on : on !== mask(x, y))));
      sign(rows, kind);
      const cost = costOf(rows);
      if (!best || cost < best.cost) best = { cost, rows };
    });
    return best!.rows;
  }
  return null;
}

/** All that is the same for every text of a size, and where it is. */
function frame(version: number) {
  const size = version * 4 + 17;
  const dark = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const fixed = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const put = (x: number, y: number, on: boolean) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    dark[y][x] = on;
    fixed[y][x] = true;
  };
  for (let at = 0; at < size; at++) {
    put(6, at, at % 2 === 0);
    put(at, 6, at % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ])
    for (let y = -4; y <= 4; y++)
      for (let x = -4; x <= 4; x++) {
        const far = Math.max(Math.abs(x), Math.abs(y));
        put(cx + x, cy + y, far !== 2 && far !== 4);
      }
  const middles = smallSquares(version);
  middles.forEach((cx, column) =>
    middles.forEach((cy, row) => {
      const last = middles.length - 1;
      if ((!column && !row) || (!column && row === last) || (column === last && !row)) return;
      for (let y = -2; y <= 2; y++)
        for (let x = -2; x <= 2; x++) put(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
    }),
  );
  // Room for the sign, which comes with the mask.
  for (let at = 0; at < 9; at++) {
    if (!fixed[8][at]) put(at, 8, false);
    if (!fixed[at][8]) put(8, at, false);
  }
  for (let at = 0; at < 8; at++) {
    put(size - 1 - at, 8, false);
    put(8, size - 1 - at, at === 7);
  }
  if (version >= 7) {
    let rest = version;
    for (let index = 0; index < 12; index++) rest = (rest << 1) ^ ((rest >> 11) * 0x1f25);
    const code = (version << 12) | rest;
    for (let index = 0; index < 18; index++) {
      const on = Boolean((code >> index) & 1);
      const [a, b] = [size - 11 + (index % 3), Math.floor(index / 3)];
      put(a, b, on);
      put(b, a, on);
    }
  }
  return { size, dark, fixed };
}

/** Says which mask it has, twice. */
function sign(rows: boolean[][], mask: number) {
  const size = rows.length;
  // Medium checks are 0, so only the mask is in it.
  let rest = mask;
  for (let index = 0; index < 10; index++) rest = (rest << 1) ^ ((rest >> 9) * 0x537);
  const code = ((mask << 10) | rest) ^ 0x5412;
  const on = (index: number) => Boolean((code >> index) & 1);
  for (let index = 0; index < 15; index++) {
    const near = index < 6 ? index : index < 8 ? index + 1 : 0;
    if (index < 8) rows[near][8] = on(index);
    else rows[8][index === 8 ? 7 : 14 - index] = on(index);
    if (index < 8) rows[8][size - 1 - index] = on(index);
    else rows[size - 15 + index][8] = on(index);
  }
  rows[size - 8][8] = true;
}

function costOf(rows: boolean[][]) {
  const size = rows.length;
  let cost = 0;
  const lines = [...rows, ...rows.map((_, x) => rows.map((row) => row[x]))];
  for (const line of lines) {
    let run = 1;
    for (let at = 1; at <= size; at++) {
      if (at < size && line[at] === line[at - 1]) run++;
      else {
        if (run >= 5) cost += run - 2;
        run = 1;
      }
    }
    const text = line.map((on) => (on ? "1" : "0")).join("");
    for (const each of ["10111010000", "00001011101"])
      for (let at = text.indexOf(each); at >= 0; at = text.indexOf(each, at + 1)) cost += 40;
  }
  for (let y = 1; y < size; y++)
    for (let x = 1; x < size; x++)
      if (rows[y][x] === rows[y][x - 1] && rows[y][x] === rows[y - 1][x] && rows[y][x] === rows[y - 1][x - 1])
        cost += 3;
  const share = rows.flat().filter(Boolean).length / size ** 2;
  return cost + Math.floor(Math.abs(share * 20 - 10)) * 10;
}
