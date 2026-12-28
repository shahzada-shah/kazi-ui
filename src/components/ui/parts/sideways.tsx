import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { lineInside } from "./button-parts";

/** Scrolls sideways where there is no room, also with the arrow keys. */
export const Sideways = ({ label, children }: { label?: string; children: ReactNode }) => (
  <div
    role="group"
    aria-label={label}
    tabIndex={0}
    className={cn("overflow-x-auto [contain:inline-size] [scrollbar-width:thin]", lineInside)}
  >
    {children}
  </div>
);
