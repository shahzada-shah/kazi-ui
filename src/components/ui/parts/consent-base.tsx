"use client";

import { useId, useState, type ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { Dialog } from "../dialog";
import { Switch } from "../switch";
import { edged, useStill } from "./button-parts";
import { dress } from "./dress";
import { Reveal } from "./reveal";

export type ConsentCategory = {
  id: string;
  label: string;
  /** What it is for, in a sentence. */
  detail?: string;
  /** The app does not work without it, so it is always on. */
  required?: boolean;
};

/** Which categories people said yes to, by id. */
export type ConsentChoice = Record<string, boolean>;

const words = {
  accept: "Accept all",
  decline: "Only what is needed",
  choose: "Choose",
  save: "Save my choice",
  needed: "Always on",
  saved: "Your choice was saved",
};

export type ConsentBaseProps = Look & {
  /** A bar at the foot of the page, or a small dialog that waits for an answer. */
  variant?: "bar" | "dialog";
  title?: ReactNode;
  /** What you ask for, and why. */
  description?: ReactNode;
  /** A link to what you do with it. */
  policy?: { label: string; href: string };
  /** What people can say yes or no to. */
  categories?: readonly ConsentCategory[];
  /** What they chose before. Leave it out while they have not. */
  choice?: ConsentChoice;
  /** Runs with the answer. Your app keeps it. */
  onChoice?: (choice: ConsentChoice) => void;
  /** Whether it shows, when you keep that yourself. */
  open?: boolean;
  /** Whether it shows at the start. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Stands where it is put, not over the page. */
  inline?: boolean;
  /** Your own words for the buttons. */
  labels?: Partial<typeof words>;
  /** Your own classes for the bar or the dialog. */
  className?: string;
  /** Styles of your own, on the same. */
  style?: React.CSSProperties;
};

const NEEDED: readonly ConsentCategory[] = [
  { id: "needed", label: "Needed", detail: "Keeps you signed in and your cart full.", required: true },
  { id: "statistics", label: "Statistics", detail: "Shows us which pages help." },
];

export function ConsentBase({
  variant = "bar",
  title = "Cookies",
  description = "We use a few to make this work. The rest is up to you.",
  policy,
  categories = NEEDED,
  choice,
  onChoice,
  open,
  defaultOpen = true,
  onOpenChange,
  inline = false,
  labels,
  className,
  style,
  accent,
  theme,
  motion,
  corners,
  detail,
  after,
}: ConsentBaseProps & {
  /** Stands under a category. */
  detail?: (category: ConsentCategory) => ReactNode;
  /** Stands in its place once it is gone. */
  after?: (show: () => void) => ReactNode;
}) {
  const id = useId();
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const still = useStill(motion);
  const [shown, setShown] = useKept(open, defaultOpen, onOpenChange);
  const [choosing, setChoosing] = useState(false);
  const [picked, setPicked] = useState<ConsentChoice>({});
  const [said, setSaid] = useState("");
  const is = (category: ConsentCategory) =>
    category.required || (picked[category.id] ?? choice?.[category.id] ?? false);
  const answer = (yes: (category: ConsentCategory) => boolean) => {
    const next = Object.fromEntries(
      categories.map((category) => [category.id, Boolean(category.required) || yes(category)]),
    );
    setPicked(next);
    setChoosing(false);
    setSaid(say.saved);
    setShown(false);
    onChoice?.(next);
  };
  const about = (
    <>
      {description}
      {policy && (
        <>
          {" "}
          <a
            href={policy.href}
            className="text-(--btn-text) underline decoration-(--btn-faint) underline-offset-3 hover:decoration-current"
          >
            {policy.label}
          </a>
        </>
      )}
    </>
  );
  const switches = (
    <Reveal id={`${id}-list`} open={choosing} still={still}>
      <div className="grid divide-y divide-(--btn-line) pt-3">
        {categories.map((category) => (
          <div key={category.id} className="py-3 first:pt-0 last:pb-0">
            <Switch
              {...looks}
              side="end"
              size="small"
              className="w-full"
              label={category.label}
              hint={
                category.required ? `${category.detail ? `${category.detail} ` : ""}${say.needed}.` : category.detail
              }
              checked={is(category)}
              disabled={category.required}
              onCheckedChange={(on) => setPicked({ ...picked, [category.id]: on })}
            />
            {detail?.(category)}
          </div>
        ))}
      </div>
    </Reveal>
  );
  // Yes and no look the same. One is not easier to find than the other.
  const buttons = (
    <>
      <Button {...looks} size="small" variant="soft" onClick={() => answer(() => false)}>
        {say.decline}
      </Button>
      <Button {...looks} size="small" variant="soft" onClick={() => answer(() => true)}>
        {say.accept}
      </Button>
      <Button
        {...looks}
        size="small"
        variant={choosing ? "soft" : "quiet"}
        aria-expanded={choosing}
        aria-controls={`${id}-list`}
        onClick={() => (choosing ? answer(is) : setChoosing(true))}
      >
        {choosing ? say.save : say.choose}
      </Button>
    </>
  );
  return (
    <>
      <span data-kazi="" role="status" className="sr-only">
        {said}
      </span>
      {variant === "dialog" ? (
        <Dialog
          {...looks}
          size="small"
          locked
          title={title}
          description={about}
          open={shown}
          onOpenChange={setShown}
          actions={buttons}
          className={className}
          style={style}
        >
          {switches}
        </Dialog>
      ) : (
        shown && (
          <section
            aria-labelledby={`${id}-title`}
            {...dress(
              { ...looks, className, style },
              edged,
              "rounded-[min(1rem,var(--btn-corner))] p-4 text-start text-sm [--fill:var(--btn-float)]",
              inline
                ? "w-full"
                : "fixed inset-x-3 bottom-3 z-40 mx-auto max-h-[calc(100dvh-1.5rem)] max-w-3xl overflow-y-auto",
              !still &&
                "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] starting:translate-y-3 starting:opacity-0",
            )}
          >
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="min-w-0 flex-[1_1_16rem]">
                <h2 id={`${id}-title`} className="font-semibold tracking-[-0.005em]">
                  {title}
                </h2>
                <p className="mt-0.5 leading-normal text-pretty text-(--btn-muted)">{about}</p>
              </div>
              <div className={cn("flex flex-wrap gap-2", choosing && "order-2")}>{buttons}</div>
              <div className={choosing ? "order-1 basis-full" : "hidden"}>{switches}</div>
            </div>
          </section>
        )
      )}
      {!shown && after?.(() => setShown(true))}
    </>
  );
}
