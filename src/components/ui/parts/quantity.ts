/* Numbers the way engineers write them: 4.7 kΩ, 220 nF, 16 MHz. */

const STEPS = ["p", "n", "µ", "m", "", "k", "M", "G", "T"];
const power = (letter: string) => (STEPS.indexOf(letter) - 4) * 3;

/** Writes a number with the prefix that keeps it between 1 and 1,000. */
export function writeQuantity(value: number, unit = "", digits = 3) {
  if (!Number.isFinite(value)) return "–";
  let step = value === 0 ? 4 : Math.floor(Math.log10(Math.abs(value)) / 3 + 1e-9) + 4;
  step = Math.max(0, Math.min(STEPS.length - 1, step));
  let short = Number((value / 10 ** ((step - 4) * 3)).toPrecision(digits));
  // 999.9 becomes 1,000 once it is rounded, and that is 1 of the next.
  if (Math.abs(short) >= 1000 && step < STEPS.length - 1) {
    step += 1;
    short /= 1000;
  }
  const end = `${STEPS[step]}${unit}`;
  return `${short}${end && ` ${end}`}`.replace("-", "−");
}

/** Reads `4.7k`, `4k7`, `4,700` as in 4.7, `10 uF` or `1e3`. Nothing it cannot read becomes a number. */
export function readQuantity(text: string, unit = ""): number | null {
  let rest = text.trim().replace("−", "-");
  const names = [unit, ...(unit === "Ω" ? ["Ω", "ohms", "ohm"] : [])].filter(Boolean);
  for (const name of names)
    if (rest.toLowerCase().endsWith(name.toLowerCase())) {
      rest = rest.slice(0, -name.length).trim();
      break;
    }
  const plain = (letter: string) => ({ u: "µ", μ: "µ", K: "k", R: "", r: "" })[letter] ?? letter;
  const inside = /^([+-]?\d+)([pnuµμmkKMGTRr])(\d+)$/.exec(rest);
  if (inside) return Number(`${inside[1]}.${inside[3]}e${power(plain(inside[2]))}`);
  const after = /^([+-]?(?:\d+[.,]?\d*|[.,]\d+))(e[+-]?\d+)?\s*([pnuµμmkKMGTRr]?)$/.exec(rest);
  if (!after) return null;
  const value = Number(`${after[1].replace(",", ".")}${after[2] ?? ""}`);
  return Number(`${value}e0`) * 10 ** power(plain(after[3]));
}
