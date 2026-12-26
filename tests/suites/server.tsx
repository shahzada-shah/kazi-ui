import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it } from "vitest";

const Real = Date;
afterEach(() => void (globalThis.Date = Real));

/** Next.js stops a page that reads the clock while it is drawn ahead of time. */
export const serverSuite = (elements: ReactElement[]) =>
  it("draws on a server without reading the clock", () => {
    let reads = 0;
    globalThis.Date = class extends Real {
      constructor(...given: []) {
        super(...given);
        if (!given.length) reads++;
      }
      static now() {
        reads++;
        return Real.now();
      }
    } as DateConstructor;
    for (const element of elements) expect(renderToString(element)).toContain("data-kazi");
    expect(reads).toBe(0);
  });
