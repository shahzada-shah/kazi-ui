import { expect, it } from "vitest";
import { changes, compare, hunks } from "@/components/ui/parts/text-diff";

const back = (before: string, after: string) => {
  const all = changes(before, after);
  const pick = (kind: string) =>
    all
      .filter((line) => line.kind === "same" || line.kind === kind)
      .map(({ text }) => text)
      .join("\n");
  return [pick("removed"), pick("added")];
};

it("finds the way from one text to the other, and back", () => {
  let seed = 7;
  const next = (most: number) => (seed = (seed * 16807) % 2147483647) % most;
  for (let round = 0; round < 300; round++) {
    const text = () => Array.from({ length: next(14) }, () => "abcd"[next(4)]).join("\n");
    const [before, after] = [text(), text()];
    expect(back(before, after)).toEqual([before, after]);
  }
});

it("takes the shortest way", () => {
  const ways = compare([..."abcabba"], [..."cbabac"]);
  expect(ways.filter((way) => way !== "same")).toHaveLength(5);
  expect(changes("one\ntwo\nthree", "one\n2\nthree")).toEqual([
    { kind: "same", text: "one", was: 1, is: 1 },
    { kind: "removed", text: "two", was: 2 },
    { kind: "added", text: "2", is: 2 },
    { kind: "same", text: "three", was: 3, is: 3 },
  ]);
});

it("stays quick when nothing is shared", () => {
  const long = (letter: string) => Array.from({ length: 20000 }, (_, index) => letter + index).join("\n");
  const start = performance.now();
  expect(changes(long("a"), long("b"))).toHaveLength(40000);
  expect(performance.now() - start).toBeLessThan(2000);
});

it("groups changes with the lines around them", () => {
  const before = Array.from({ length: 40 }, (_, index) => `line ${index}`);
  const after = before.map((line, index) => (index === 10 || index === 30 ? "new" : line));
  const { hunks: found, rest } = hunks(changes(before.join("\n"), after.join("\n")), 2);
  expect(found.map(({ skipped, lines }) => [skipped.length, lines.length])).toEqual([
    [8, 6],
    [15, 6],
  ]);
  expect(rest).toHaveLength(7);
});
