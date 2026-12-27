export type Change = {
  kind: "same" | "added" | "removed";
  text: string;
  /** Its line in the text as it was, and as it is. */ was?: number;
  is?: number;
};

/**
 * The shortest way from one list to another. It walks along the diagonals of the
 * grid between them, so two texts that are nearly the same are quick however long they are.
 */
export function compare(from: readonly string[], to: readonly string[]): Change["kind"][] {
  const most = from.length + to.length;
  // Past this many changes nobody reads them one by one, and the page would wait.
  const limit = Math.min(most, 2000);
  const reach = new Int32Array(2 * limit + 3);
  const middle = limit + 1;
  const trail: Int32Array[] = [];
  let ends = false;
  for (let steps = 0; steps <= limit && !ends; steps++) {
    trail.push(reach.slice(middle - steps - 1, middle + steps + 2));
    for (let line = -steps; line <= steps; line += 2) {
      const down = line === -steps || (line !== steps && reach[middle + line - 1] < reach[middle + line + 1]);
      let x = down ? reach[middle + line + 1] : reach[middle + line - 1] + 1;
      while (x < from.length && x - line < to.length && from[x] === to[x - line]) x++;
      reach[middle + line] = x;
      if (x >= from.length && x - line >= to.length) {
        ends = true;
        break;
      }
    }
  }
  if (!ends) return [...from.map(() => "removed" as const), ...to.map(() => "added" as const)];
  // Back the way it came.
  const path: Change["kind"][] = [];
  let [x, y] = [from.length, to.length];
  for (let steps = trail.length - 1; steps >= 0; steps--) {
    const at = (line: number) => trail[steps][line + steps + 1];
    const line = x - y;
    const down = line === -steps || (line !== steps && at(line - 1) < at(line + 1));
    const [oldX, oldY] =
      steps === 0
        ? [0, 0]
        : [at(down ? line + 1 : line - 1), at(down ? line + 1 : line - 1) - (down ? line + 1 : line - 1)];
    while (x > oldX && y > oldY) {
      path.push("same");
      x--;
      y--;
    }
    if (steps > 0) path.push(down ? "added" : "removed");
    [x, y] = [oldX, oldY];
  }
  return path.reverse();
}

/** What changed, line by line. In a run of changes the old lines come first. */
export function changes(before: string, after: string): Change[] {
  const [from, to] = [before, after].map((text) => (text === "" ? [] : text.split("\n")));
  const out: Change[] = [];
  let [x, y] = [0, 0];
  let waiting: Change[] = [];
  const flush = () => {
    out.push(...waiting);
    waiting = [];
  };
  for (const kind of compare(from, to)) {
    if (kind === "same") {
      flush();
      out.push({ kind, text: to[y], was: ++x, is: ++y });
    } else if (kind === "removed") out.push({ kind, text: from[x], was: ++x });
    else waiting.push({ kind, text: to[y], is: ++y });
  }
  flush();
  return out;
}

/** Changes that belong together, with the lines around them that did not change, and what is left out between. */
export type Hunk = { lines: Change[]; /** Lines before it that are left out. */ skipped: Change[] };

export function hunks(all: readonly Change[], around: number): { hunks: Hunk[]; rest: Change[] } {
  const near = all.map(() => false);
  all.forEach(({ kind }, index) => {
    if (kind !== "same")
      for (let at = Math.max(0, index - around); at <= Math.min(all.length - 1, index + around); at++) near[at] = true;
  });
  const found: Hunk[] = [];
  let skipped: Change[] = [];
  all.forEach((change, index) => {
    if (!near[index]) return void skipped.push(change);
    if (!near[index - 1]) {
      // One line is not worth a button.
      if (skipped.length === 1) {
        const last = found.at(-1);
        if (last) last.lines.push(skipped[0]);
        else found.push({ lines: [skipped[0]], skipped: [] });
        skipped = [];
      }
      if (skipped.length || !found.length) {
        found.push({ lines: [], skipped });
        skipped = [];
      }
    }
    found.at(-1)!.lines.push(change);
  });
  const end = found.at(-1);
  if (skipped.length === 1 && end) end.lines.push(...skipped.splice(0));
  return { hunks: found, rest: skipped };
}
