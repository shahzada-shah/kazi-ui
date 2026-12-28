/* Reads logic written in words or signs, such as `A AND NOT (B OR C)` or `!(A & B) ^ C`. */

export type Logic = { inputs: string[]; at: (on: Readonly<Record<string, boolean>>) => boolean };
type Read = Logic["at"];

const words: Record<string, string> = {
  AND: "AND",
  "&": "AND",
  "&&": "AND",
  "·": "AND",
  "*": "AND",
  "∧": "AND",
  OR: "OR",
  "|": "OR",
  "||": "OR",
  "+": "OR",
  "∨": "OR",
  XOR: "XOR",
  "^": "XOR",
  "⊕": "XOR",
  NAND: "NAND",
  NOR: "NOR",
  XNOR: "XNOR",
  NOT: "NOT",
  "!": "NOT",
  "~": "NOT",
  "¬": "NOT",
};
/** From what is worked out last to what is worked out first. */
const levels: Record<string, (a: boolean, b: boolean) => boolean>[] = [
  { OR: (a, b) => a || b, NOR: (a, b) => !(a || b) },
  { XOR: (a, b) => a !== b, XNOR: (a, b) => a === b },
  { AND: (a, b) => a && b, NAND: (a, b) => !(a && b) },
];

/** Nothing comes back when it cannot be read. */
export function readLogic(text: string): Logic | null {
  const tokens = text.match(/[A-Za-z_][\w]*|[01]|&&|\|\||[&|·*∧+∨^⊕!~¬()]|\S/g) ?? [];
  const inputs: string[] = [];
  let at = 0;
  const sign = () => words[tokens[at]?.toUpperCase()];
  function one(): Read {
    const token = tokens[at];
    if (sign() === "NOT") {
      at++;
      const inside = one();
      return (on) => !inside(on);
    }
    at++;
    if (token === "(") {
      const inside = level(0);
      if (tokens[at++] !== ")") throw new Error("open");
      return inside;
    }
    if (token === "0" || token === "1") return () => token === "1";
    if (!token || !/^[A-Za-z_]/.test(token) || words[token.toUpperCase()]) throw new Error("name");
    if (!inputs.includes(token)) inputs.push(token);
    return (on) => Boolean(on[token]);
  }
  function level(index: number): Read {
    if (index === levels.length) return one();
    let left = level(index + 1);
    while (sign() && levels[index][sign()]) {
      const join = levels[index][sign()];
      at++;
      const [before, right] = [left, level(index + 1)];
      left = (on) => join(before(on), right(on));
    }
    return left;
  }
  try {
    const read = level(0);
    return at === tokens.length ? { inputs, at: read } : null;
  } catch {
    return null;
  }
}
