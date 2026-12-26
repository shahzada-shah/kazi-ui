"use client";

import { type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Opens and closes to the height of what is inside. A change of mind midway turns around from there. */
export function Reveal({ open, time = 260, still, fades = true, className, children, ...props }: { open: boolean; time?: number; still: boolean; fades?: boolean; className?: string; children: ReactNode; id?: string; role?: string; "aria-labelledby"?: string }) {
  return (
    <div
      {...props}
      inert={!open}
      className={cn("grid", open ? "visible grid-rows-[1fr]" : cn("invisible grid-rows-[0fr]", fades && "opacity-0"), className)}
      style={{ transition: still ? "none" : ["grid-template-rows", "opacity", "visibility"].map((name) => `${name} ${open ? time : Math.round(time * 0.75)}ms cubic-bezier(0.22, 1, 0.36, 1)`).join(", ") }}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
