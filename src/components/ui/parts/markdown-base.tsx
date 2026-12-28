"use client";

import { Fragment, useMemo, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { Blockquote, Heading, Hr, Paragraph, TextLink, Typography, type TypographyProps } from "../typography";
import { lineInside } from "./button-parts";
import { CodeBlockBase } from "./code-block-base";
import { readBlocks, type Block, type Inline } from "./markdown-text";
import { CheckIcon } from "./signs";

export type { Block as MarkdownBlock, Inline as MarkdownInline };

export type MarkdownBaseProps = Omit<TypographyProps, "children"> & {
  /** The text, as Markdown. HTML in it is shown as it was written, and never runs. */
  children?: string;
  /** The level of the largest heading, so it fits in the outline of your page. */
  startLevel?: 1 | 2 | 3 | 4;
  /** Opens links to other sites in a new tab. */
  newTab?: boolean;
  /** Shows pictures. Without it only their words are there, so a text you do not trust loads nothing. */
  images?: boolean;
};

export type DrawInline = (inlines: readonly Inline[]) => ReactNode;
const sides = { start: "text-start", center: "text-center", end: "text-end tabular-nums" };

export function MarkdownBase({
  children = "",
  startLevel = 2,
  newTab = true,
  images = false,
  gap,
  narrow,
  own,
  code: Code = CodeBlockBase,
  accent,
  theme,
  motion,
  corners,
  ...props
}: MarkdownBaseProps & {
  /** Draws a block in its place. Undefined leaves it as it is. */
  own?: (
    block: Block,
    tools: { inline: DrawInline; blocks: (blocks: readonly Block[]) => ReactNode },
  ) => ReactNode | undefined;
  code?: typeof CodeBlockBase;
}) {
  const blocks = useMemo(() => readBlocks(children), [children]);
  const looks: Look = { accent, theme, motion, corners };
  const least = blocks.reduce((level, block) => (block.kind === "heading" ? Math.min(level, block.level) : level), 4);
  const inline: DrawInline = (inlines) =>
    inlines.map((each, index) => {
      if (each.kind === "text") return <Fragment key={index}>{each.text}</Fragment>;
      if (each.kind === "break") return <br key={index} />;
      if (each.kind === "code")
        return (
          <code
            key={index}
            className="rounded-[min(0.3125rem,var(--btn-corner))] bg-(--btn-soft) px-[0.35em] py-[0.12em] font-mono text-[0.9em] wrap-anywhere"
          >
            {each.text}
          </code>
        );
      if (each.kind === "strong")
        return (
          <strong key={index} className="font-semibold">
            {inline(each.inside)}
          </strong>
        );
      if (each.kind === "em") return <em key={index}>{inline(each.inside)}</em>;
      if (each.kind === "link")
        return (
          <TextLink key={index} href={each.href} underline="always" external={newTab && /^https?:/i.test(each.href)}>
            {inline(each.inside)}
          </TextLink>
        );
      if (each.kind === "image")
        return images ? (
          <img
            key={index}
            src={each.src}
            alt={each.alt}
            loading="lazy"
            className="inline-block max-w-full rounded-[min(0.5rem,var(--btn-corner))]"
          />
        ) : (
          <Fragment key={index}>{each.alt}</Fragment>
        );
      return (
        <del key={index} className="text-(--btn-muted)">
          {inline(each.inside)}
        </del>
      );
    });
  const draw = (block: Block): ReactNode => {
    const mine = own?.(block, { inline, blocks: all });
    if (mine !== undefined) return mine;
    switch (block.kind) {
      case "heading": {
        const level = Math.min(4, startLevel + block.level - least) as 1 | 2 | 3 | 4;
        return <Heading level={level}>{inline(block.text)}</Heading>;
      }
      case "paragraph":
        return <Paragraph className="wrap-anywhere">{inline(block.text)}</Paragraph>;
      case "quote":
        return <Blockquote>{all(block.blocks)}</Blockquote>;
      case "code":
        return <Code {...looks} size="small" code={block.code} language={block.language} />;
      case "rule":
        return <Hr />;
      case "table":
        return (
          <div
            role="region"
            aria-label="Table"
            tabIndex={0}
            className={cn(
              "overflow-x-auto rounded-[min(0.75rem,var(--btn-corner))] border border-(--btn-line) [contain:inline-size] [scrollbar-width:thin]",
              lineInside,
            )}
          >
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  {block.head.map((cell, index) => (
                    <th
                      key={index}
                      scope="col"
                      className={cn(
                        "px-3.5 py-2 text-[0.8125rem] font-medium text-(--btn-muted)",
                        sides[block.align[index] ?? "start"],
                      )}
                    >
                      {inline(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, at) => (
                  <tr key={at} className="border-t border-(--btn-line)">
                    {row.map((cell, index) => (
                      <td key={index} className={cn("px-3.5 py-2 align-top", sides[block.align[index] ?? "start"])}>
                        {inline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case "list": {
        const Tag = (block.ordered ? "ol" : "ul") as "ul";
        return (
          <Tag
            role="list"
            {...(block.ordered && block.start !== 1 && { start: block.start })}
            className="grid list-none gap-1.5 text-sm leading-relaxed"
          >
            {block.items.map(({ blocks: inside, done }, index) => (
              <li key={index} className="relative grid min-w-0 gap-1.5 ps-7">
                {done !== undefined ? (
                  <span
                    role="img"
                    aria-label={done ? "Done" : "Not done"}
                    className={cn(
                      "absolute start-0 top-[0.28em] grid size-4 place-items-center rounded-[min(0.25rem,var(--btn-corner))] border",
                      done
                        ? "border-(--btn-live-solid) bg-(--btn-live-solid) text-(--btn-live-on)"
                        : "border-(--btn-faint)",
                    )}
                  >
                    {done && <CheckIcon size="0.75rem" />}
                  </span>
                ) : block.ordered ? (
                  <span
                    aria-hidden
                    className="absolute start-0 font-mono text-[0.85em] leading-[1.92] text-(--btn-muted) tabular-nums"
                  >
                    {block.start + index}
                  </span>
                ) : (
                  <span aria-hidden className="absolute start-1.5 top-[0.7em] size-1 rounded-full bg-(--btn-muted)" />
                )}
                {all(inside)}
              </li>
            ))}
          </Tag>
        );
      }
    }
  };
  function all(list: readonly Block[]): ReactNode {
    return list.map((block, index) => <Fragment key={index}>{draw(block)}</Fragment>);
  }
  return (
    <Typography {...looks} {...props} gap={gap ?? "small"} narrow={narrow}>
      {all(blocks)}
    </Typography>
  );
}
