import type { ComponentProps, ReactElement, ReactNode } from "react";
import type { Look } from "@/lib/look";

type Inside = ReactNode | ((close: () => void) => ReactNode);

/** What every dialog takes. */
export type DialogBaseProps = Omit<ComponentProps<"dialog">, "open" | "title" | "children" | "onClose" | "onCancel"> &
  Look & {
    /** What opens it, such as a button. Leave it out and use `open` to open it from anywhere. */
    trigger?: ReactElement;
    /** Whether it is open, when you keep that yourself. */
    open?: boolean;
    /** Whether it is open at the start. */
    defaultOpen?: boolean;
    /** Runs when it opens or closes. */
    onOpenChange?: (open: boolean) => void;
    /** What it is about. A screen reader says it first. */
    title?: ReactNode;
    /** A quieter line under the title. */
    description?: ReactNode;
    /** What is in it. As a function it gets `close`. */
    children?: Inside;
    /** The buttons at the bottom. As a function it gets `close`. */
    actions?: Inside;
    /** A few quiet words across from the buttons, such as who can see it or a key to press. */
    note?: ReactNode;
    /** In the middle, along the side, or up from the bottom as a sheet. */
    placement?: "center" | "side" | "bottom";
    /** How wide it is, up to the width of the screen. */
    size?: "small" | "medium" | "large";
    /** Takes the cross away, and keeps Escape and a press outside from closing it. For something that needs an answer. */
    locked?: boolean;
    /** What the page behind it does: it dims, or blurs a little too. */
    backdrop?: "dim" | "blur";
    /** How it comes in: it rises, grows a little, fades, opens out of what was pressed and goes back into it, or is there at once. A sheet comes from its edge. */
    enterMotion?: "rise" | "grow" | "fade" | "expand" | "none";
    /** How fast it does, by name or in milliseconds up to 800. */
    enterSpeed?: "slow" | "normal" | "fast" | number;
    /** Grows and shrinks in one calm move when what is in it changes. */
    smooth?: boolean;
    /** What the cross is called, for screen readers. */
    closeLabel?: string;
  };
