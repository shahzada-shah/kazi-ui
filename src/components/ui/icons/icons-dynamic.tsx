import type { ReactNode } from "react";
import type { Icon, IconProps } from "./icon";
import * as icons from "./icon-set";

/* Every icon by its name. It loads all of them, so it is an entry of its own: import one icon by name where you know which. */

type Names = Extract<keyof typeof icons, `${string}Icon`>;

/** The name of an icon, such as `"Bell"`. */
export type IconName = Names extends `${infer Name}Icon` ? Name : never;

/** Every icon, by its name. */
export const iconRegistry = Object.fromEntries(
  Object.entries(icons).map(([name, Drawn]) => [name.slice(0, -4), Drawn]),
) as unknown as Readonly<Record<IconName, Icon>>;

/** Whether there is an icon with this name. */
export const isIconName = (name: string): name is IconName => Object.hasOwn(iconRegistry, name);

export type DynamicIconProps = IconProps & {
  /** Its name, such as `"Bell"`. Names from your data work too. */
  name: IconName | (string & {});
  /** What stands there when no icon has that name. */
  fallback?: ReactNode;
};

/** An icon picked by its name, for names that come from data. */
export function DynamicIcon({ name, fallback = null, ...props }: DynamicIconProps) {
  if (!isIconName(name)) return fallback;
  const Drawn = iconRegistry[name];
  return <Drawn {...props} />;
}

export type { Icon, IconProps };
