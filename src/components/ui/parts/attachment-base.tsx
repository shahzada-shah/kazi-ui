"use client";

import type { ComponentProps, ReactNode } from "react";
import type { Look } from "@/lib/look";
import { Button } from "../button";
import { fact } from "./button-parts";
import { fileSize } from "./file-size";
import {
  ArchiveIcon,
  CloseIcon,
  DownloadIcon,
  FileCodeIcon,
  FileIcon,
  FileTextIcon,
  FilmIcon,
  ImageIcon,
  MusicIcon,
} from "./signs";
import { dress, panel } from "./dress";

export type AttachmentBaseProps = Omit<ComponentProps<"div">, "children"> &
  Look & {
    /** The name of the file. */
    name?: string;
    /** How large it is, in bytes. */
    bytes?: number;
    /** Where it is. Adds a button to download it. */
    href?: string;
    /** Adds a button to take it away. */
    onRemove?: () => void;
    /** A small picture of it, in place of the sign. */
    preview?: string;
    /** What the buttons are called. */
    removeLabel?: string;
    /** What the button that downloads it is called. */
    downloadLabel?: string;
  };

const kinds: [RegExp, typeof FileIcon][] = [
  [/^(png|jpe?g|gif|webp|avif|svg|heic)$/, ImageIcon],
  [/^(mp4|mov|webm|mkv)$/, FilmIcon],
  [/^(mp3|m4a|wav|ogg|flac|aac)$/, MusicIcon],
  [/^(zip|gz|tar|rar|7z)$/, ArchiveIcon],
  [/^(jsx?|tsx?|css|html?|json|py|rb|go|rs|java|sh|sql|ya?ml)$/, FileCodeIcon],
  [/^(txt|md|pdf|docx?|rtf|csv|xlsx?|pptx?)$/, FileTextIcon],
];
const endOf = (name: string) => /\.([a-z0-9]{1,5})$/i.exec(name)?.[1].toLowerCase() ?? "";

export function AttachmentBase({
  name = "File",
  bytes,
  href,
  onRemove,
  preview,
  removeLabel = "Remove",
  downloadLabel = "Download",
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  note,
  tools,
  foot,
  ...props
}: AttachmentBaseProps & {
  /** Takes the place of the size. */
  note?: ReactNode;
  tools?: ReactNode;
  /** Stands under the row. */
  foot?: ReactNode;
}) {
  const looks = { accent, theme, motion, corners };
  const kind = endOf(name);
  const Sign = kinds.find(([known]) => known.test(kind))?.[1] ?? FileIcon;
  const facts = [kind.toUpperCase(), bytes === undefined ? "" : fileSize(bytes)].filter(Boolean).join(" · ");
  return (
    <div
      role="group"
      aria-label={name}
      {...props}
      {...dress(
        { ...looks, className, style },
        "w-full max-w-sm min-w-0 p-2 text-start text-sm",
        panel,
        "rounded-[min(0.75rem,var(--btn-corner))]",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-10 shrink-0 place-items-center overflow-clip rounded-[min(0.375rem,var(--btn-corner))] bg-(--btn-soft) text-(--btn-muted)">
          {preview ? <img src={preview} alt="" className="size-full object-cover" /> : <Sign size={16} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium" title={name}>
            {name}
          </p>
          <p className="truncate text-[0.8125rem] text-(--btn-muted)">
            {note ?? <span className={fact}>{facts}</span>}
          </p>
        </div>
        <span className="flex shrink-0 items-center">
          {tools}
          {href && (
            <Button
              {...looks}
              {...({ download: name } as object)}
              href={href}
              size="small"
              variant="quiet"
              icon={<DownloadIcon />}
              aria-label={`${downloadLabel} ${name}`}
            />
          )}
          {onRemove && (
            <Button
              {...looks}
              size="small"
              variant="quiet"
              icon={<CloseIcon />}
              aria-label={`${removeLabel} ${name}`}
              onClick={onRemove}
            />
          )}
        </span>
      </div>
      {foot}
    </div>
  );
}
