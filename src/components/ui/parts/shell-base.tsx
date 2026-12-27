"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { Dialog } from "../dialog";
import { Navbar, type NavbarProps } from "../navbar";
import { Sidebar, type SidebarProps } from "../sidebar";
import { SkipLink } from "../skip-link";
import { useStill } from "./button-parts";
import { join } from "./field-parts";
import { PanelRightIcon, SidebarIcon } from "./signs";
import { dress } from "./dress";

export type ShellBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The bar at the top: what Navbar takes. */
    navbar?: Omit<NavbarProps, keyof Look | "ref">;
    /** The list of places at the side: what Sidebar takes. On a small screen it opens over the page. */
    sidebar?: Omit<SidebarProps, keyof Look | "ref">;
    /** More about what is picked, at the other side. On a small screen it opens over the page too. */
    inspector?: ReactNode;
    /** What the inspector is called, on its button and for screen readers. */
    inspectorLabel?: string;
    /** Whether the sidebar is away, when you keep that yourself. */
    collapsed?: boolean;
    defaultCollapsed?: boolean;
    onCollapsedChange?: (collapsed: boolean) => void;
    /** Whether the inspector is there, when you keep that yourself. */
    inspectorOpen?: boolean;
    defaultInspectorOpen?: boolean;
    onInspectorOpenChange?: (open: boolean) => void;
    /** As high as the window, with the page scrolling, or as high as its place, with only the middle scrolling. */
    height?: "window" | "place";
    /** The page around it has a main part of its own, such as in an example. */
    nested?: boolean;
    /** What is on the page. */
    children?: ReactNode;
    /** The words on the link for the keyboard, and on the button for the sidebar. */
    skipLabel?: string;
    sidebarLabel?: string;
  };

const SMALL = 768;
/** The sidebar comes in from the side it stands on. */
const fromStart =
  "ms-2! me-auto! -translate-x-[calc(100%+1rem)] starting:open:-translate-x-[calc(100%+1rem)] rtl:translate-x-[calc(100%+1rem)] rtl:starting:open:translate-x-[calc(100%+1rem)]";

export function ShellBase({
  navbar,
  sidebar,
  inspector,
  inspectorLabel = "Details",
  collapsed: given,
  defaultCollapsed = false,
  onCollapsedChange,
  inspectorOpen,
  defaultInspectorOpen = true,
  onInspectorOpenChange,
  height = "window",
  nested = false,
  skipLabel = "Skip to the content",
  sidebarLabel = "Sidebar",
  children,
  ref,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  bodyClass,
  ...props
}: ShellBaseProps & {
  /** For what fills the middle itself. */
  bodyClass?: string;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const still = useStill(motion);
  const [kept, setKept] = useState(defaultCollapsed);
  const [asideKept, setAsideKept] = useState(defaultInspectorOpen);
  const [small, setSmall] = useState(false);
  const [drawer, setDrawer] = useState<"sidebar" | "inspector" | null>(null);
  // Nothing glides before the first real size is known.
  const [settled, setSettled] = useState(false);
  const looks = { accent, theme, motion, corners };
  const away = given ?? kept;
  const beside = inspectorOpen ?? asideKept;
  const inPlace = height === "place";

  useLayoutEffect(() => {
    const read = () => {
      const width = root.current?.clientWidth ?? 0;
      const next = width > 0 && width < SMALL;
      setSmall(next);
      if (!next) setDrawer(null);
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(read);
    if (root.current) watch.observe(root.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const pressSide = () => {
    if (small) return setDrawer("sidebar");
    setKept(!away);
    onCollapsedChange?.(!away);
  };
  const pressAside = () => {
    if (small) return setDrawer("inspector");
    setAsideKept(!beside);
    onInspectorOpenChange?.(!beside);
  };
  const toggle = (kind: "sidebar" | "inspector") => (
    <Button
      {...looks}
      size="small"
      variant="quiet"
      icon={
        kind === "sidebar" ? (
          <SidebarIcon className="rtl:-scale-x-100" />
        ) : (
          <PanelRightIcon className="rtl:-scale-x-100" />
        )
      }
      aria-label={kind === "sidebar" ? sidebarLabel : inspectorLabel}
      aria-expanded={small ? drawer === kind : kind === "sidebar" ? !away : beside}
      aria-controls={small ? undefined : `${id}-${kind}`}
      onClick={kind === "sidebar" ? pressSide : pressAside}
    />
  );
  const Main = nested ? "div" : "main";
  const column = cn(
    "hidden shrink-0 @3xl:block",
    inPlace ? "h-full" : "sticky top-(--bar) h-[calc(100dvh-var(--bar))] self-start",
    !still && settled && "transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
  );
  return (
    <div
      ref={join(root, ref)}
      {...props}
      {...dress(
        { ...looks, className, style },
        "@container w-full min-w-0 bg-(--background,var(--btn-panel)) text-start [--bar:3.5625rem]",
        inPlace ? "h-full overflow-clip" : "min-h-dvh",
      )}
    >
      <SkipLink {...looks} href={`#${id}-main`} className={cn(nested && "focus:absolute")}>
        {skipLabel}
      </SkipLink>
      <div className={cn("flex w-full min-w-0 flex-col", inPlace ? "h-full" : "min-h-dvh")}>
        <Navbar
          {...looks}
          {...navbar}
          logo={
            <div className="-ms-1.5 flex items-center gap-2">
              {sidebar && toggle("sidebar")}
              {navbar?.logo}
            </div>
          }
          actions={
            <>
              {navbar?.actions}
              {inspector && toggle("inspector")}
            </>
          }
          className={cn(
            "shrink-0 bg-(--background,var(--btn-panel))",
            !inPlace && "sticky top-0 z-20",
            navbar?.className,
          )}
        />
        <div className={cn("flex min-w-0 flex-1", inPlace && "min-h-0")}>
          {sidebar && (
            <div id={`${id}-sidebar`} inert={away} className={cn(column, "overflow-hidden", away ? "w-0" : "w-60")}>
              <div className="h-full w-60 border-e border-(--btn-line) p-3">
                <Sidebar {...looks} {...sidebar} className={cn("h-full w-full", sidebar.className)} />
              </div>
            </div>
          )}
          <Main
            id={`${id}-main`}
            tabIndex={-1}
            className={cn(
              "min-w-0 flex-1 outline-none",
              inPlace &&
                "min-h-0 overflow-y-auto [scrollbar-color:var(--btn-faint)_transparent] [scrollbar-width:thin]",
              bodyClass ?? "p-4 @3xl:p-6",
            )}
          >
            {children}
          </Main>
          {inspector && (
            <aside
              id={`${id}-inspector`}
              aria-label={inspectorLabel}
              inert={!beside}
              className={cn(column, "overflow-hidden", beside ? "w-72" : "w-0")}
            >
              <div className="h-full w-72 overflow-y-auto border-s border-(--btn-line) p-4 [scrollbar-width:thin]">
                {inspector}
              </div>
            </aside>
          )}
        </div>
      </div>
      {small && sidebar && (
        <Dialog
          {...looks}
          placement="side"
          size="small"
          className={fromStart}
          title={sidebar.label ?? sidebarLabel}
          open={drawer === "sidebar"}
          onOpenChange={(open) => setDrawer(open ? "sidebar" : null)}
        >
          {/* Going somewhere closes it. */}
          <div onClick={(event) => (event.target as Element).closest("a") && setDrawer(null)} className="-mx-2.5">
            <Sidebar {...looks} {...sidebar} variant="plain" className="w-full" />
          </div>
        </Dialog>
      )}
      {small && inspector && (
        <Dialog
          {...looks}
          placement="side"
          size="small"
          title={inspectorLabel}
          open={drawer === "inspector"}
          onOpenChange={(open) => setDrawer(open ? "inspector" : null)}
        >
          {inspector}
        </Dialog>
      )}
    </div>
  );
}
