"use client";

import { cn } from "@/lib/cn";
import { useKept } from "@/hooks/use-kept";
import { Spinner, Swap, useStill } from "./parts/button-parts";
import { useAsk } from "./parts/setting-parts";
import { CheckIcon, PlusIcon } from "./parts/signs";
import { ToggleButton, type ToggleButtonProps } from "./toggle-button";

export type FollowButtonProps = Omit<
  ToggleButtonProps,
  | "label"
  | "labelOn"
  | "pressed"
  | "defaultPressed"
  | "onPressedChange"
  | "icon"
  | "iconOn"
  | "iconMotion"
  | "iconSpeed"
  | "fill"
> & {
  /** Whether they are followed, when you keep it yourself. */
  following?: boolean;
  /** Whether they are followed at the start. */
  defaultFollowing?: boolean;
  /** Runs on a press. With a promise it waits until that is saved, and goes back when it fails. */
  onFollowingChange?: (following: boolean) => void | Promise<unknown>;
  /** Who or what is followed. Screen readers hear it with the words on the button. */
  name?: string;
  /** What it says, such as `Subscribe` and `Subscribed`. */
  labels?: { follow?: string; following?: string; failed?: string };
  /** Leaves out the plus and the check. */
  hideIcon?: boolean;
};

export function FollowButton({
  following,
  defaultFollowing = false,
  onFollowingChange,
  name,
  labels,
  hideIcon = false,
  variant,
  className,
  ...props
}: FollowButtonProps) {
  const [on, setOn] = useKept(following, defaultFollowing);
  const { busy, failed, ask } = useAsk();
  const words = { follow: "Follow", following: "Following", failed: "That did not work. Try again.", ...labels };
  const still = useStill(props.motion);
  return (
    <>
      <ToggleButton
        {...props}
        variant={variant ?? (on ? "outline" : "solid")}
        label={words.follow}
        labelOn={words.following}
        aria-label={name && `${on ? words.following : words.follow} ${name}`}
        aria-busy={busy || undefined}
        icon={
          busy ? (
            <Spinner />
          ) : hideIcon ? undefined : (
            <Swap on={on} still={still} off={<PlusIcon />} over={<CheckIcon />} />
          )
        }
        pressed={on}
        onPressedChange={(next) =>
          !busy &&
          void ask(
            () => onFollowingChange?.(next),
            () => setOn(next),
          )
        }
        className={cn(busy && "cursor-default", className)}
      />
      <span data-kazi="" role="status" className="sr-only">
        {failed ? words.failed : ""}
      </span>
    </>
  );
}
