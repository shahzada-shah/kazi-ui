import { render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { FlockProps } from "@/components/ui/flock";
import { between, MOST, newFlock, send, shapes, type Flock as Drawn } from "@/components/ui/flock-engine";
import { expectReadable } from "../setup";

const wide = (flock: Drawn) => between(flock, ({ reach }) => reach[0]);

export const flockSuite = (Flock: ComponentType<FlockProps>) =>
  describe("Flock", () => {
    // The browser made up for tests can't say what is on screen, so nothing is drawn.
    beforeAll(() => {
      vi.stubGlobal(
        "IntersectionObserver",
        class {
          observe() {}
          disconnect() {}
        },
      );
      return () => void vi.unstubAllGlobals();
    });

    it("is skipped by a screen reader, unless it has a label", async () => {
      const { container, rerender } = render(<Flock />);
      expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
      rerender(<Flock label="Our network" />);
      screen.getByRole("img", { name: "Our network" });
      await expectReadable(container);
    });

    it("says how far along it is", async () => {
      const { container, rerender } = render(<Flock label="Importing" progress={0.42} />);
      expect(screen.getByRole("progressbar", { name: "Importing" }).getAttribute("aria-valuenow")).toBe("42");
      await expectReadable(container);
      rerender(<Flock label="Importing" progress={3} />);
      expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("100");
    });

    it("takes your own classes and styles", () => {
      const { container } = render(<Flock className="h-96" style={{ opacity: 0.5 }} />);
      const flock = container.firstElementChild as HTMLElement;
      expect(flock.classList.contains("h-96")).toBe(true);
      expect(flock.classList.contains("h-80")).toBe(false);
      expect(flock.style.opacity).toBe("0.5");
    });

    it("makes the same shape every time, and every point has a place in it", () => {
      for (const shape of Object.values(shapes)) {
        const { points, reach } = shape();
        expect(points).toHaveLength(MOST * 3);
        expect(shape().points).toBe(points);
        for (let i = 0; i < points.length; i += 3) {
          expect(Math.abs(points[i])).toBeLessThanOrEqual(reach[0]);
          expect(Math.abs(points[i + 1])).toBeLessThanOrEqual(reach[1]);
        }
      }
    });

    it("covers the whole shape with only a few points", () => {
      const { points } = shapes.sphere();
      const few = Array.from({ length: 400 }, (_, index) => points[index * 3]);
      expect(Math.min(...few)).toBeLessThan(-0.9);
      expect(Math.max(...few)).toBeGreaterThan(0.9);
    });

    it("turns around from where it is when the shape changes on the way", () => {
      const [sphere, ribbon] = [shapes.sphere(), shapes.ribbon()];
      const flock = newFlock(sphere, 1);
      send(flock, ribbon, 1);
      expect(flock.from).toBe(sphere);
      expect(wide(flock)).toBeCloseTo(sphere.reach[0]);
      flock.along = 0.5;
      send(flock, sphere, 1);
      expect(flock.from).not.toBe(ribbon);
      expect(flock.from.points.some(Number.isNaN)).toBe(false);
      flock.along = 1;
      expect(wide(flock)).toBe(sphere.reach[0]);
    });
  });
