"use client";

import type { ReactNode } from "react";
import { useKept } from "@/hooks/use-kept";
import { RadioGroup } from "../radio-group";
import { SettingCard, type SettingCardProps } from "./setting-parts";

export type AutonomyLevel = {
  value: string;
  label: string;
  /** What it means, in a sentence. */
  hint?: string;
};
export type LeewayBaseProps = SettingCardProps & {
  /** What people can choose, from the least to the most. Left out, there are three. */
  levels?: readonly AutonomyLevel[];
  /** The level, when you keep it yourself. */
  value?: string;
  /** The level at the start. */
  defaultValue?: string;
  /** Runs with the level that was chosen. */
  onValueChange?: (value: string) => void;
  /** Nobody can change it now. */
  disabled?: boolean;
};

const three: readonly AutonomyLevel[] = [
  { value: "ask", label: "Ask every time", hint: "It says what it wants to do, and waits for you." },
  {
    value: "changes",
    label: "Ask before it changes something",
    hint: "It looks and reads on its own, and waits before it writes, sends or deletes.",
  },
  { value: "limits", label: "Act within limits", hint: "It goes on by itself, and waits only where you drew a line." },
];

export function LeewayBase({
  title = "How much it does alone",
  levels = three,
  value,
  defaultValue,
  onValueChange,
  disabled,
  under,
  ...props
}: LeewayBaseProps & { /** Stands under the levels. */ under?: (level: string) => ReactNode }) {
  const { accent, theme, motion, corners } = props;
  const [level, setLevel] = useKept(value, defaultValue ?? levels[0]?.value ?? "", onValueChange);
  return (
    <SettingCard {...props} title={title} name="How much it does alone">
      <div className="px-(--in) pb-5">
        <RadioGroup
          {...{ accent, theme, motion, corners, disabled }}
          variant="card"
          aria-label={typeof title === "string" ? title : "How much it does alone"}
          items={[...levels]}
          value={level}
          onValueChange={setLevel}
        />
      </div>
      {under?.(level)}
    </SettingCard>
  );
}
