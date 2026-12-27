/** Round numbers from under the lowest value to over the highest, with 0 among them unless `free`. */
export function ticks(low: number, high: number, count = 4) {
  if (!Number.isFinite(low) || !Number.isFinite(high)) return [0, 1];
  if (low === high) high = low + (Math.abs(low) || 1);
  const rough = (high - low) / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = power * ([1, 2, 2.5, 5, 10].find((each) => each * power >= rough * 0.999) ?? 10);
  const from = Math.floor(low / step + 1e-9);
  const to = Math.ceil(high / step - 1e-9);
  return Array.from({ length: to - from + 1 }, (_, index) => Number(((from + index) * step).toPrecision(12)));
}

/** From dark to light, and each line with a dash of its own, so they are told apart without colors. */
export const shades = [1, 0.62, 0.4, 0.24];
export const dashes = [undefined, "5 4", "1.5 4", "9 3 2 3"];
