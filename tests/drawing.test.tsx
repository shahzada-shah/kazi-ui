import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { CircuitDiagram } from "@/components/ui/circuit-diagram";
import { DrawingViewer } from "@/components/ui/drawing-viewer";
import { Oscilloscope } from "@/components/ui/oscilloscope";
import { placesOf } from "@/components/ui/parts/drawing-base";
import { addCopy, mirror, rotate, shift, whole, within as inside } from "@/components/ui/parts/schematic-edit";
import { joints, pinsOf, stretch, tidy, type Schematic } from "@/components/ui/parts/schematic-parts";
import { SchematicEditor } from "@/components/ui/schematic-editor";
import { expectReadable } from "./setup";

// jsdom draws nothing, so there is nothing under a place.
document.elementsFromPoint = () => [];

const drawing: Schematic = {
  parts: [
    { id: "r1", kind: "resistor", at: [2, 0], name: "R1", value: 1000 },
    { id: "r2", kind: "resistor", at: [6, 0], name: "R2", value: 2200 },
  ],
  wires: [{ id: "w1", points: [[3, 0], [5, 0]] }], // prettier-ignore
};
const only = (...ids: string[]) => new Set(ids);

it("keeps wires on a part that moves, turns or is mirrored", () => {
  const all = whole(drawing);
  const ends = (next: typeof all) => {
    const { points } = next.wires[0];
    return [points[0], points[points.length - 1]];
  };
  const moved = shift(all, only("r2"), 0, 2);
  expect(ends(moved)).toEqual([[3, 0], [5, 2]]); // prettier-ignore
  // It stays straight: every piece lies or stands.
  moved.wires[0].points.slice(1).forEach(([x, y], index) => {
    const [px, py] = moved.wires[0].points[index];
    expect(x === px || y === py).toBe(true);
  });
  const turned = rotate(all, only("r2"));
  expect(pinsOf(turned.parts[1])).toContainEqual(ends(turned)[1]);
  const flipped = mirror(all, only("r2"));
  expect(pinsOf(flipped.parts[1])[0]).toEqual([7, 0]);
  expect(ends(flipped)[1]).toEqual([7, 0]);
  // Both ends go the same way, so the wire goes along as it is.
  expect(shift(all, only("r1", "r2"), 1, 1).wires[0].points).toEqual([[4, 1], [6, 1]]); // prettier-ignore
  let round = all;
  for (let i = 0; i < 4; i++) round = rotate(round, only("r1"));
  expect(round.parts[0]).toMatchObject({ at: [2, 0], turn: 0 });
});

it("copies with new names, and picks with a box", () => {
  const all = whole(drawing);
  const { next, ids } = addCopy(all, { parts: [all.parts[0]], wires: [], notes: [] }, 0, 3);
  expect(next.parts[2]).toMatchObject({ name: "R3", at: [2, 3], value: 1000 });
  expect(ids.has("r1")).toBe(false);
  expect(inside(all, [0, -1, 4, 1], false)).toEqual(["r1"]);
  expect(inside(all, [0, -1, 4, 1], true)).toEqual(["r1", "w1"]);
});

it("tidies wires, and puts a dot where three meet", () => {
  expect(tidy([[0, 0], [1, 0], [1, 0], [3, 0], [3, 2]])).toEqual([[0, 0], [3, 0], [3, 2]]); // prettier-ignore
  expect(stretch([[0, 0], [4, 0], [4, 4]], false, [0, 1])).toEqual([[0, 1], [4, 1], [4, 4]]); // prettier-ignore
  const { parts = [], wires = [] } = drawing;
  expect(joints(parts, wires)).toEqual([]);
  const tee = [...wires, { id: "w2", points: [[4, 0], [4, 3]] as const }]; // prettier-ignore
  expect(joints(parts, tee).map(({ at }) => at)).toEqual([[4, 0]]);
});

it("draws with the keyboard alone, and takes it back", async () => {
  const user = userEvent.setup();
  const onValueChange = vi.fn();
  const { container } = render(
    <SchematicEditor label="Test" defaultValue={drawing} onValueChange={onValueChange} step={1} />,
  );
  const board = screen.getByRole("application", { name: "Test" });
  const list = () => within(screen.getByRole("list", { name: "What is drawn" })).getAllByRole("listitem");
  expect(list().map((each) => each.textContent)).toEqual(["R1, Resistor, 1 kΩ", "R2, Resistor, 2.2 kΩ"]);

  await user.click(screen.getByRole("button", { name: "Capacitor" }));
  expect(document.activeElement).toBe(board);
  await user.keyboard("{ArrowRight}r{Enter}{Escape}");
  expect(onValueChange).toHaveBeenCalledTimes(1);
  expect(onValueChange.mock.lastCall![0].parts[2]).toMatchObject({ kind: "capacitor", name: "C1", turn: 90 });
  expect(list()).toHaveLength(3);

  await user.keyboard("w{Enter}{ArrowRight}{ArrowRight}{ArrowDown}{Enter}{Enter}");
  expect(onValueChange.mock.lastCall![0].wires).toHaveLength(2);
  await user.keyboard("{Escape}{Meta>}z{/Meta}{Meta>}z{/Meta}");
  expect(onValueChange.mock.lastCall![0]).toMatchObject(drawing);
  await user.click(screen.getByRole("button", { name: "Redo" }));
  expect(list()).toHaveLength(3);

  await user.keyboard("{Escape}");
  board.focus();
  await user.keyboard("{Meta>}a{/Meta}");
  expect(screen.getByText("Parts").nextSibling?.textContent).toContain("3");
  await user.keyboard("{Delete}");
  expect(onValueChange.mock.lastCall![0]).toEqual({ parts: [], wires: [], notes: [] });
  await expectReadable(container);
});

it("changes a part, and leaves a read-only drawing alone", async () => {
  const user = userEvent.setup();
  const onValueChange = vi.fn();
  const { container, rerender } = render(<SchematicEditor defaultValue={drawing} onValueChange={onValueChange} />);
  const part = container.querySelector("[data-cad=r1]")!;
  fireEvent.pointerDown(part, { button: 0 });
  fireEvent.pointerUp(part, { button: 0 });
  const value = screen.getByRole("textbox", { name: /Value/ });
  await user.clear(value);
  await user.type(value, "4k7");
  expect(onValueChange.mock.lastCall![0].parts[0].value).toBe(4700);
  await expectReadable(container);

  onValueChange.mockClear();
  rerender(<SchematicEditor key="2" readOnly defaultValue={drawing} onValueChange={onValueChange} />);
  expect(screen.queryByRole("button", { name: "Resistor" })).toBeNull();
  screen.getByRole("application").focus();
  await user.keyboard("{Meta>}a{/Meta}{Delete}");
  expect(onValueChange).not.toHaveBeenCalled();
});

it("finds a symbol by what people call it", async () => {
  const user = userEvent.setup();
  render(<SchematicEditor />);
  await user.type(screen.getByRole("textbox", { name: "Search symbols" }), "amplifier");
  expect(screen.getByRole("button", { name: "Op-amp" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Resistor" })).toBeNull();
});

it("shows a drawing to scale, and says what is in it", async () => {
  const onShapeSelect = vi.fn();
  const { container } = render(
    <DrawingViewer
      title="Plate"
      onShapeSelect={onShapeSelect}
      shapes={[
        { kind: "box", id: "a", at: [0, 0], size: [100, 50], name: "Cover", detail: "2 mm" },
        { kind: "dimension", from: [0, 0], to: [100, 0], offset: 10 },
      ]}
    />,
  );
  expect(screen.getByText("Cover, 2 mm")).toBeTruthy();
  expect(screen.getByText("Length 100 mm")).toBeTruthy();
  const cover = container.querySelector("[data-cad=a]")!;
  fireEvent.pointerDown(cover, { button: 0 });
  fireEvent.pointerUp(cover, { button: 0 });
  expect(onShapeSelect).toHaveBeenLastCalledWith("a");
  expect(placesOf({ kind: "box", at: [0, 0], size: [4, 2] }).filter(({ kind }) => kind === "center")[0].at).toEqual([
    2, 1,
  ]);
  await expectReadable(container);
});

it("zooms a circuit, and still takes a press on a part", async () => {
  const user = userEvent.setup();
  const onPartPress = vi.fn();
  const { container } = render(
    <CircuitDiagram
      zooms
      onPartPress={onPartPress}
      parts={[{ id: "s", kind: "switch", from: [0, 0], to: [2, 0], name: "S1" }]}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Zoom in" }));
  await waitFor(() => expect(screen.getByRole("button", { name: "125%, fit to the frame" })).toBeTruthy());
  await user.click(screen.getByRole("button", { name: /S1/ }));
  expect(onPartPress).toHaveBeenCalledWith("s");
  await expectReadable(container);
});

it("steps the time of a division through 1, 2 and 5", async () => {
  const user = userEvent.setup();
  render(<Oscilloscope controls timePerDivision={0.001} channels={[{ id: "a", name: "Input", signal: Math.sin }]} />);
  const time = screen.getByRole("group", { name: "Time for each division" });
  for (const text of ["2 ms", "5 ms", "10 ms"]) {
    await user.click(within(time).getByRole("button", { name: "Time, more" }));
    expect(time?.textContent).toContain(`${text}/div`);
  }
  for (const text of ["5 ms", "2 ms", "1 ms", "500 µs"]) {
    await user.click(within(time).getByRole("button", { name: "Time, less" }));
    expect(time?.textContent).toContain(`${text}/div`);
  }
});
