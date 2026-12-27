import type { ComponentProps, CSSProperties, ReactNode } from "react";

export type DirectionProps = Omit<ComponentProps<"div">, "dir"> & {
  /** Which way people read: from the left, or from the right. */
  dir?: "ltr" | "rtl";
  /** The language, such as `ar` or `he`, for screen readers and for the right letters. */
  lang?: string;
  /** Everything that follows it. */
  children?: ReactNode;
};

/** Everything in it follows: where things start, which way arrows point, and what the arrow keys do. */
export function Direction({ dir = "ltr", style, children, ...props }: DirectionProps) {
  return (
    <div
      data-kazi=""
      {...props}
      dir={dir}
      style={{ "--icon-mirror": dir === "rtl" ? -1 : 1, ...style } as CSSProperties}
    >
      {children}
    </div>
  );
}
