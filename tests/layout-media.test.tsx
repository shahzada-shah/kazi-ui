import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { AudioPlayer } from "@/components/ui/audio-player";
import { AudioTrimmer } from "@/components/ui/audio-trimmer";
import { BeforeAndAfter } from "@/components/ui/before-and-after";
import { Direction } from "@/components/ui/direction";
import { ImageCropper } from "@/components/ui/image-cropper";
import { ResizablePanels } from "@/components/ui/resizable-panels";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Stories } from "@/components/ui/stories";
import { expectReadable } from "./setup";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("scrolls with the keyboard and shows where there is more", async () => {
  const user = userEvent.setup();
  const { container } = render(
    <ScrollArea label="Departures" maxHeight="100px">
      <p>Many</p>
    </ScrollArea>,
  );
  const area = screen.getByRole("region", { name: "Departures" });
  await user.tab();
  expect(document.activeElement).toBe(area);
  Object.defineProperties(area, { scrollHeight: { value: 300 }, clientHeight: { value: 100 } });
  fireEvent.scroll(area, { target: { scrollTop: 50 } });
  const lines = [...container.querySelectorAll("span[aria-hidden]")].map(
    (line) => !line.className.includes("opacity-0"),
  );
  expect(lines).toEqual([true, true, false, false]);
  await expectReadable();
});

const panels = [
  { id: "a", label: "Stops", size: 40, min: 20, max: 60, content: "Stops" },
  { id: "b", label: "Map", content: "Map" },
];
it("moves the line between two panels, by hand and with the keyboard", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const { container } = render(<ResizablePanels panels={panels} onSizesChange={change} />);
  const line = screen.getByRole("separator", { name: "Size of Stops" });
  expect(line.getAttribute("aria-valuenow")).toBe("40");
  await expectReadable();
  await user.tab();
  await user.keyboard("{ArrowRight}");
  expect(change).toHaveBeenLastCalledWith([42, 58]);
  await user.keyboard("{Shift>}{ArrowLeft}{/Shift}{End}");
  expect(change).toHaveBeenLastCalledWith([60, 40]);
  await user.keyboard("{Home}");
  expect(line.getAttribute("aria-valuenow")).toBe("20");
  vi.spyOn(container.firstElementChild!, "getBoundingClientRect").mockReturnValue({
    width: 1000,
    height: 100,
  } as DOMRect);
  fireEvent.pointerDown(line, { pointerId: 1, pointerType: "touch", clientX: 200 });
  fireEvent.pointerMove(window, { pointerId: 1, clientX: 350 });
  fireEvent.pointerUp(window, { pointerId: 1, clientX: 350 });
  expect(change).toHaveBeenLastCalledWith([35, 65]);
});

it("keeps a shape and turns the way people read", async () => {
  const { container } = render(
    <>
      <AspectRatio ratio="4 / 3">
        <img src="/a.jpg" alt="A boat" />
      </AspectRatio>
      <Direction dir="rtl" lang="ar">
        <ResizablePanels panels={panels} />
      </Direction>
    </>,
  );
  expect((container.firstElementChild as HTMLElement).style.aspectRatio).toBe("4 / 3");
  expect(container.querySelector("[dir=rtl]")?.getAttribute("lang")).toBe("ar");
  const line = screen.getByRole("separator");
  act(() => line.focus());
  await userEvent.keyboard("{ArrowRight}");
  expect(line.getAttribute("aria-valuenow")).toBe("38");
  await expectReadable();
});

it("shows more of one picture", async () => {
  const change = vi.fn();
  render(<BeforeAndAfter before="/a.jpg" after="/b.jpg" beforeAlt="Fog" afterAlt="Sun" onValueChange={change} />);
  const line = screen.getByRole("slider", { name: "How much of before shows" });
  fireEvent.change(line, { target: { value: "80" } });
  expect(change).toHaveBeenCalledWith(80);
  expect(line.getAttribute("aria-valuetext")).toBe("80% before, 20% after");
  expect(screen.getAllByRole("img")).toHaveLength(2);
  await expectReadable();
});

it("plays a sound and seeks in it", async () => {
  const user = userEvent.setup();
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const { container } = render(<AudioPlayer src="/a.m4a" title="Bells" detail="Pier" />);
  const audio = container.querySelector("audio")!;
  Object.defineProperty(audio, "duration", { value: 90, configurable: true });
  fireEvent(audio, new Event("durationchange"));
  expect(screen.getByText("0:00 / 1:30")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Play Bells" }));
  expect(play).toHaveBeenCalled();
  fireEvent.change(screen.getByRole("slider", { name: "Where it is" }), { target: { value: "30" } });
  expect(audio.currentTime).toBe(30);
  await expectReadable();
  fireEvent(audio, new Event("error"));
  expect(screen.getByRole("alert").textContent).toBe("This sound did not load.");
});

it("cuts a sound at both ends", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<AudioTrimmer duration={20} min={2} levels={[0.2, 0.9]} onValueChange={change} />);
  await user.tab();
  await user.keyboard("{ArrowRight}{Shift>}{ArrowRight}{/Shift}{PageUp}");
  expect(change).toHaveBeenLastCalledWith({ from: 6.1, to: 20 });
  await user.keyboard("{End}");
  expect(change).toHaveBeenLastCalledWith({ from: 18, to: 20 });
  await user.keyboard("{Home}{Tab}{ArrowLeft}");
  expect(screen.getByRole("slider", { name: "End" }).getAttribute("aria-valuetext")).toBe("0:19.9");
  expect(screen.getByText("0:00.0 – 0:19.9")).toBeTruthy();
  await expectReadable();
});

it("picks a part of a picture with the keyboard and by hand", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <ImageCropper
      src="/a.jpg"
      alt="A boat"
      min={50}
      defaultValue={{ x: 10, y: 10, width: 100, height: 80 }}
      onValueChange={change}
    />,
  );
  const image = screen.getByRole("img", { name: "A boat" });
  Object.defineProperties(image, { naturalWidth: { value: 400 }, naturalHeight: { value: 300 } });
  fireEvent.load(image);
  await user.tab();
  await user.keyboard("{ArrowRight}{Shift>}{ArrowUp}{ArrowUp}{/Shift}");
  expect(change).toHaveBeenLastCalledWith({ x: 11, y: 0, width: 100, height: 80 });
  screen.getByRole("button", { name: /^Bottom right corner/ }).focus();
  await user.keyboard("{Shift>}{ArrowRight}{/Shift}{ArrowDown}");
  expect(change).toHaveBeenLastCalledWith({ x: 11, y: 0, width: 110, height: 81 });
  expect(screen.getByRole("status").textContent).toBe("110 × 81 px");
  fireEvent.pointerDown(screen.getByRole("button", { name: /^Top left corner/ }), {
    pointerId: 1,
    clientX: 0,
    clientY: 0,
  });
  fireEvent.pointerMove(window, { pointerId: 1, clientX: 500, clientY: 500 });
  fireEvent.pointerUp(window, { pointerId: 1 });
  expect(change).toHaveBeenLastCalledWith({ x: 71, y: 31, width: 50, height: 50 });
  await expectReadable();
});

it("plays stories only when asked, and stops at the end", async () => {
  vi.useFakeTimers();
  const end = vi.fn();
  render(<Stories seconds={1} onEnd={end} stories={[{ title: "First", image: "/a.jpg" }, { title: "Second" }]} />);
  act(() => void vi.advanceTimersByTime(3000));
  expect(screen.getByText("First")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  for (let index = 0; index < 11; index++) act(() => void vi.advanceTimersByTime(100));
  expect(screen.getByText("Second")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Pause" }));
  for (let index = 0; index < 20; index++) act(() => void vi.advanceTimersByTime(100));
  expect(end).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  for (let index = 0; index < 11; index++) act(() => void vi.advanceTimersByTime(100));
  expect(end).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Play" })).toBeTruthy();
  fireEvent.keyDown(screen.getByRole("button", { name: "Play" }), { key: "ArrowLeft" });
  expect(screen.getByText("First")).toBeTruthy();
  vi.useRealTimers();
  await expectReadable();
});
