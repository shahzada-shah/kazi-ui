"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Badge } from "../badge";
import { Button } from "../button";
import { ModelPicker } from "../model-picker";
import { RangeSlider } from "../range-slider";
import { Switch } from "../switch";
import { Textarea } from "../textarea";
import type { ModelChoice } from "./model-base";
import { SettingCard, settingRow, useAsk, type SettingCardProps } from "./setting-parts";

export type AgentTool = { id: string; name: string; /** What it can do with it. */ description?: string };
export type AgentSettingsValue = {
  model: string;
  /** From 0, always the same, to 1, more free. */
  temperature: number;
  /** What it is told before every talk. */
  prompt: string;
  /** The tools it may use, by their id. */
  tools: readonly string[];
};
export type TuningBaseProps = Omit<SettingCardProps, "defaultValue"> & {
  /** The models to choose from. */
  models?: readonly ModelChoice[];
  /** The tools there are. */
  tools?: readonly AgentTool[];
  /** What is saved. The form starts with it, and shows it again when it changes. */
  value?: Partial<AgentSettingsValue>;
  /** What Reset goes back to. Left out, it is what was there at first. */
  defaults?: Partial<AgentSettingsValue>;
  /** Runs with everything on Save. With a promise it waits, and says when that failed. */
  onSave?: (value: AgentSettingsValue) => void | Promise<unknown>;
  /** The words on the small parts. */
  labels?: Partial<typeof words>;
};

const words = {
  model: "Model",
  temperature: "Temperature",
  temperatureHint: "Low gives nearly the same answer each time. High is more free.",
  prompt: "Instructions",
  promptHint: "What it knows before every talk.",
  tools: "Tools",
  toolsHint: "What it may use by itself.",
  save: "Save",
  reset: "Reset",
  saved: "Saved",
  failed: "That was not saved. Try again.",
};
const NONE: readonly never[] = [];
const START: AgentSettingsValue = { model: "", temperature: 0.7, prompt: "", tools: [] };
const same = (one: AgentSettingsValue, other: AgentSettingsValue) =>
  one.model === other.model &&
  one.temperature === other.temperature &&
  one.prompt === other.prompt &&
  one.tools.length === other.tools.length &&
  one.tools.every((id) => other.tools.includes(id));

export function TuningBase({
  title = "Agent settings",
  models = NONE,
  tools = NONE,
  value,
  defaults,
  onSave,
  labels,
  each,
  note,
  ...props
}: TuningBaseProps & {
  /** Takes the place of the one switch for all tools. */
  each?: (picked: readonly string[], set: (tools: readonly string[]) => void) => ReactNode;
  /** Stands beside the buttons. It knows whether something is not saved yet. */
  note?: (changed: boolean) => ReactNode;
}) {
  const say = { ...words, ...labels };
  const id = useId();
  const { accent, theme, motion, corners } = props;
  const looks = { accent, theme, motion, corners };
  const all = (given?: Partial<AgentSettingsValue>): AgentSettingsValue => ({
    ...START,
    model: models[0]?.value ?? models[0]?.label ?? "",
    ...given,
  });
  const [first] = useState(() => all(value));
  const [kept, setKept] = useState(() => all(value));
  const [draft, setDraft] = useState(() => all(value));
  const [seen, setSeen] = useState(value);
  const [said, setSaid] = useState("");
  const { busy, failed, ask } = useAsk();
  // What your app saves takes the place of what is here.
  if (value !== seen) {
    setSeen(value);
    if (!same(all(value), kept)) {
      setKept(all(value));
      setDraft(all(value));
    }
  }
  const back = defaults ? all(defaults) : first;
  const changed = !same(draft, kept);
  const set = (part: Partial<AgentSettingsValue>) => {
    setDraft({ ...draft, ...part });
    setSaid("");
  };
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (changed && !busy)
      void ask<unknown>(
        () => onSave?.(draft),
        () => {
          setKept(draft);
          setSaid(say.saved);
        },
      );
  };
  const names = tools.filter((tool) => draft.tools.includes(tool.id));
  return (
    <form data-kazi="" noValidate onSubmit={save} className="contents">
      <SettingCard
        {...props}
        title={title}
        name="Agent settings"
        said={said}
        foot={
          <>
            {note?.(changed)}
            {failed ? (
              <p role="alert" className="text-[0.8125rem] text-(--btn-red)">
                {say.failed}
              </p>
            ) : (
              said &&
              !changed && (
                <p aria-hidden className="text-[0.8125rem] text-(--btn-muted)">
                  {said}
                </p>
              )
            )}
            <span className="ms-auto flex gap-2">
              <Button
                {...looks}
                size="small"
                variant="quiet"
                disabled={same(draft, back) || busy}
                onClick={() => set(back)}
              >
                {say.reset}
              </Button>
              <Button {...looks} type="submit" size="small" busy={busy} disabled={!changed}>
                {say.save}
              </Button>
            </span>
          </>
        }
      >
        {models.length > 0 && (
          <div className={`${settingRow} flex flex-wrap items-center justify-between gap-3`}>
            <span aria-hidden className="font-medium">
              {say.model}
            </span>
            <ModelPicker
              {...looks}
              size="small"
              label={say.model}
              models={models}
              value={draft.model}
              onValueChange={(model) => set({ model })}
            />
          </div>
        )}
        <div className={settingRow}>
          <RangeSlider
            {...looks}
            size="small"
            label={say.temperature}
            hint={say.temperatureHint}
            min={0}
            max={1}
            step={0.05}
            value={draft.temperature}
            onValueChange={(temperature) => set({ temperature })}
            format={(now) => now.toFixed(2)}
          />
        </div>
        <div className={settingRow}>
          <Textarea
            {...looks}
            size="small"
            rows={4}
            maxRows={12}
            label={say.prompt}
            hint={say.promptHint}
            value={draft.prompt}
            onValueChange={(prompt) => set({ prompt })}
          />
        </div>
        {tools.length > 0 && (
          <div className={`${settingRow} grid gap-3`}>
            {each?.(draft.tools, (next) => set({ tools: next })) ?? (
              <>
                <Switch
                  {...looks}
                  id={`${id}-tools`}
                  size="small"
                  side="end"
                  label={say.tools}
                  hint={say.toolsHint}
                  checked={draft.tools.length > 0}
                  onCheckedChange={(on) =>
                    set({ tools: on ? (kept.tools.length ? kept.tools : tools.map((tool) => tool.id)) : [] })
                  }
                />
                {names.length > 0 && (
                  <span className="flex flex-wrap gap-1.5">
                    {names.map((tool) => (
                      <Badge {...looks} key={tool.id} size="small" variant="outline">
                        {tool.name}
                      </Badge>
                    ))}
                  </span>
                )}
              </>
            )}
          </div>
        )}
      </SettingCard>
    </form>
  );
}
