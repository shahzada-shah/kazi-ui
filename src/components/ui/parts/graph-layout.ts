export type GraphNode = { id: string };
export type GraphEdge = { from: string; to: string };
export type Spot = { x: number; y: number };
export type Drawn<Edge> = {
  edge: Edge;
  path: string;
  /** Where its word goes. */ word: Spot;
  /** It leads back to something before it. */ back: boolean;
};

/**
 * Finds a place for each card, so that lines lead one way. A card stands one step after the last one that leads to it.
 * A line that skips a step gets a place of its own on the way, so it goes around cards and not through them.
 */
export function layOut<Node extends GraphNode, Edge extends GraphEdge>(
  nodes: readonly Node[],
  edges: readonly Edge[],
  {
    wide,
    high,
    along,
    across,
    down,
  }: {
    wide: number;
    high: number;
    /** Between steps. */ along: number;
    /** Between cards of one step. */ across: number;
    down: boolean;
  },
) {
  const known = new Set(nodes.map(({ id }) => id));
  const real = edges.filter(({ from, to }) => known.has(from) && known.has(to) && from !== to);
  const after = (id: string) => real.filter(({ from }) => from === id);
  // What leads back to where it came from would never end.
  const back = new Set<Edge>();
  const seen = new Map<string, "on the way" | "done">();
  const visit = (id: string) => {
    seen.set(id, "on the way");
    for (const edge of after(id)) {
      if (seen.get(edge.to) === "on the way") back.add(edge);
      else if (!seen.has(edge.to)) visit(edge.to);
    }
    seen.set(id, "done");
  };
  const led = new Set(real.map(({ to }) => to));
  for (const { id } of [...nodes.filter(({ id }) => !led.has(id)), ...nodes]) if (!seen.has(id)) visit(id);
  const ahead = real.filter((edge) => !back.has(edge));
  const step = new Map(nodes.map(({ id }) => [id, 0]));
  for (let pass = 0, moved = true; moved && pass < nodes.length; pass++) {
    moved = false;
    for (const { from, to } of ahead)
      if (step.get(to)! <= step.get(from)!) {
        step.set(to, step.get(from)! + 1);
        moved = true;
      }
  }
  type Place = { key: string; id?: string; before: string[] };
  const rows: Place[][] = Array.from({ length: Math.max(0, ...step.values()) + 1 }, () => []);
  for (const { id } of nodes) rows[step.get(id)!].push({ key: id, id, before: [] });
  const ways = new Map<Edge, string[]>();
  for (const [index, edge] of ahead.entries()) {
    let last = edge.from;
    const way: string[] = [];
    for (let at = step.get(edge.from)! + 1; at < step.get(edge.to)!; at++) {
      const key = `way ${index} ${at}`;
      rows[at].push({ key, before: [last] });
      way.push(key);
      last = key;
    }
    ways.set(edge, way);
    rows[step.get(edge.to)!].find(({ id }) => id === edge.to)!.before.push(last);
  }
  // Each stands near what leads to it, which leaves few lines that cross.
  for (let at = 1; at < rows.length; at++) {
    const place = new Map(rows[at - 1].map(({ key }, index) => [key, index]));
    const middle = ({ before }: Place) =>
      before.length ? before.reduce((sum, key) => sum + (place.get(key) ?? 0), 0) / before.length : rows[at - 1].length;
    rows[at] = rows[at]
      .map((each, index) => ({ each, index, want: middle(each) }))
      .sort((a, b) => a.want - b.want || a.index - b.index)
      .map(({ each }) => each);
  }
  const [long, broad] = down ? [high, wide] : [wide, high];
  const size = (place: Place) => (place.id ? broad : 0);
  const lengths = rows.map(
    (row) => row.reduce((sum, place) => sum + size(place), 0) + across * Math.max(0, row.length - 1),
  );
  const most = Math.max(0, ...lengths);
  const spots = new Map<string, { at: number; side: number }>();
  rows.forEach((row, index) => {
    let side = (most - lengths[index]) / 2;
    for (const place of row) {
      spots.set(place.key, { at: index * (long + along), side });
      side += size(place) + across;
    }
  });
  const turn = (at: number, side: number): Spot => (down ? { x: side, y: at } : { x: at, y: side });
  const write = ({ x, y }: Spot) => `${Math.round(x)} ${Math.round(y)}`;
  const lines: Drawn<Edge>[] = real.map((edge) => {
    const [from, to] = [spots.get(edge.from)!, spots.get(edge.to)!];
    if (back.has(edge)) {
      const [start, end] = [turn(from.at + long / 2, from.side + broad), turn(to.at + long / 2, to.side + broad)];
      const far = Math.max(from.side, to.side) + broad + across;
      return {
        edge,
        back: true,
        path: `M${write(start)}C${write(turn(from.at + long / 2, far))} ${write(turn(to.at + long / 2, far))} ${write(end)}`,
        word: turn((from.at + to.at + long) / 2, far - across / 4),
      };
    }
    const stops = [
      { at: from.at + long, side: from.side + broad / 2 },
      ...ways.get(edge)!.flatMap((key) => {
        const { at, side } = spots.get(key)!;
        return [
          { at, side },
          { at: at + long, side },
        ];
      }),
      { at: to.at, side: to.side + broad / 2 },
    ];
    let path = `M${write(turn(stops[0].at, stops[0].side))}`;
    for (let index = 1; index < stops.length; index++) {
      const [one, two] = [stops[index - 1], stops[index]];
      const half = (two.at - one.at) / 2;
      path +=
        one.side === two.side
          ? `L${write(turn(two.at, two.side))}`
          : `C${write(turn(one.at + half, one.side))} ${write(turn(two.at - half, two.side))} ${write(turn(two.at, two.side))}`;
    }
    return {
      edge,
      back: false,
      path,
      word: turn((stops[0].at + stops[1].at) / 2, (stops[0].side + stops[1].side) / 2),
    };
  });
  const length = rows.length * (long + along) - along;
  const extra = back.size > 0 ? across : 0;
  return {
    spots: new Map(
      nodes.map(({ id }) => {
        const { at, side } = spots.get(id)!;
        return [id, turn(at, side)];
      }),
    ),
    lines,
    /** The cards of each step, in the order they stand in. */
    steps: rows.map((row) => row.flatMap(({ id }) => (id ? [id] : []))),
    width: down ? most + extra : length,
    height: down ? length : most + extra,
  };
}
