"use client";

import type { ComponentProps, ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { ToggleButton } from "../toggle-button";
import { Toolbar } from "../toolbar";
import type { ButtonSize } from "./button-props";
import { CopyButton } from "./copy-button";
import { EditIcon, RefreshIcon, ThumbsDownIcon, ThumbsUpIcon } from "./signs";

export type MessageRating = "up" | "down" | null;
/** Something of your own to do with a message. */
export type MessageAction = { id: string; label: string; icon: ReactNode; onSelect?: () => void; disabled?: boolean };
export type DeedsBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The words of the message. With them there is a button that copies them. */
    text?: string;
    /** Runs when someone wants another answer. Without it, there is no such button. */
    onRegenerate?: () => void;
    /** Runs when someone wants to change the message. */
    onEdit?: () => void;
    /** Whether it was helpful, when you keep it yourself. */
    rating?: MessageRating;
    /** Whether it was helpful, at the start. */
    defaultRating?: MessageRating;
    /** Runs when someone says so, or takes it back. Without it and `rating`, nobody is asked. */
    onRatingChange?: (rating: MessageRating) => void;
    /** More of your own, after these. */
    actions?: readonly MessageAction[];
    /** What the row is, for screen readers. */
    label?: string;
    /** What the buttons are called. */
    labels?: Partial<typeof words>;
    /** How large it is. */
    size?: ButtonSize;
    /** Off, such as while the answer is still being written. */
    disabled?: boolean;
  };

const words = {
  copy: "Copy",
  copied: "Copied",
  regenerate: "Another answer",
  edit: "Edit",
  up: "Helpful",
  down: "Not helpful",
};
const NONE: readonly MessageAction[] = [];

export function DeedsBase({
  text,
  onRegenerate,
  onEdit,
  rating,
  defaultRating = null,
  onRatingChange,
  actions = NONE,
  label = "Message actions",
  labels,
  size = "small",
  disabled = false,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  first,
  wrap,
  ...props
}: DeedsBaseProps & {
  /** Stands before all others. */
  first?: MessageAction;
  /** Puts the buttons in a row of its own. The names are for a menu. */
  wrap?: (parts: readonly (MessageAction & { content: ReactNode })[]) => ReactNode;
}) {
  const say = { ...words, ...labels };
  const looks = { accent, theme, motion, corners };
  const [kept, setKept] = useKept<MessageRating>(rating, defaultRating, onRatingChange);
  const rates = onRatingChange !== undefined || rating !== undefined || defaultRating !== null;
  const small = { ...looks, size, variant: "quiet" as const, className: "text-(--btn-muted) hover:text-(--btn-tone)" };
  const rate = (way: "up" | "down", icon: ReactNode) => ({
    id: way,
    label: say[way],
    icon,
    onSelect: () => setKept(kept === way ? null : way),
    content: (
      <ToggleButton
        {...small}
        aria-label={say[way]}
        icon={icon}
        pressed={kept === way}
        onPressedChange={(on) => setKept(on ? way : null)}
        disabled={disabled}
      />
    ),
  });
  const press = (action: MessageAction) => ({
    ...action,
    content: (
      <Button
        {...small}
        aria-label={action.label}
        title={action.label}
        icon={action.icon}
        disabled={disabled || action.disabled}
        onClick={action.onSelect}
      />
    ),
  });
  const all = [
    ...(first ? [press(first)] : []),
    ...(text !== undefined
      ? [
          {
            id: "copy",
            label: say.copy,
            icon: null,
            onSelect: () => void navigator.clipboard?.writeText(text).catch(() => {}),
            content: (
              <CopyButton
                {...small}
                value={text}
                label={say.copy}
                copiedLabel={say.copied}
                disabled={disabled || !text}
              />
            ),
          },
        ]
      : []),
    ...(onRegenerate
      ? [press({ id: "regenerate", label: say.regenerate, icon: <RefreshIcon />, onSelect: onRegenerate })]
      : []),
    ...(onEdit ? [press({ id: "edit", label: say.edit, icon: <EditIcon />, onSelect: onEdit })] : []),
    ...(rates ? [rate("up", <ThumbsUpIcon />), rate("down", <ThumbsDownIcon />)] : []),
    ...actions.map(press),
  ];
  return (
    <Toolbar
      {...props}
      {...looks}
      variant="plain"
      label={label}
      className={cn("gap-0", wrap ? "w-full" : "flex-wrap", className)}
      style={style}
    >
      {wrap?.(all) ??
        all.map((each) => (
          <span key={each.id} className="inline-flex">
            {each.content}
          </span>
        ))}
    </Toolbar>
  );
}
