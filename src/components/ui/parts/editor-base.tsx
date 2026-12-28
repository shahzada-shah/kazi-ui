"use client";

import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type RefObject,
} from "react";
import { autofill } from "@/lib/autofill";
import { useFormReset } from "@/hooks/use-form-reset";
import { cn } from "@/lib/cn";
import type { Look } from "@/lib/look";
import { rove } from "@/lib/rove";
import { Button } from "../button";
import { Tooltip } from "../tooltip";
import { edged, lineInside, outlined } from "./button-parts";
import { typed } from "./field-parts";
import { cleanHtml, editorText, safeLink } from "./rich-text";
import { BoldIcon, ItalicIcon, LinkIcon, ListIcon, UnderlineIcon } from "./signs";
import { dress } from "./dress";

export type EditorBaseProps = Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange"> &
  Look & {
    /** What is written in it. */
    label?: string;
    /** A line under it that helps. */
    hint?: ReactNode;
    /** What is wrong with it. It takes the place of the hint, and is read out. */
    error?: ReactNode;
    /** The text as HTML, when you keep it yourself. Tags the toolbar cannot make are left out. */
    value?: string;
    /** The text at the start. */
    defaultValue?: string;
    /** Runs on every change, with the text as HTML. An empty one is an empty string. */
    onValueChange?: (html: string) => void;
    /** Shown while there is nothing in it. */
    placeholder?: string;
    /** The name of the text in a form. */
    name?: string;
    /** Dims it and takes no input. */
    disabled?: boolean;
    /** More buttons at the end of the toolbar. */
    tools?: ReactNode;
  };

type State = {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  insertUnorderedList: boolean;
  insertOrderedList: boolean;
  block: string;
  link: boolean;
};
const NOTHING: State = {
  bold: false,
  italic: false,
  underline: false,
  insertUnorderedList: false,
  insertOrderedList: false,
  block: "",
  link: false,
};

/** What an editor built on this one can reach. */
export type EditorHandle = {
  run: (command: string, argument?: string) => void;
  html: () => string;
  area: () => HTMLElement | null;
};
type EditorInside = {
  /** Decides what may stay in the text. */
  clean?: (html: string) => string;
  /** Takes files that are pasted or dropped. */
  onFiles?: (files: File[]) => void;
  /** Set once it is on the page. */
  handle?: RefObject<EditorHandle | null>;
};

export function EditorBase({
  label,
  hint,
  error,
  value,
  defaultValue = "",
  onValueChange,
  placeholder,
  name,
  disabled = false,
  tools,
  clean = cleanHtml,
  onFiles,
  handle,
  accent,
  theme,
  motion,
  corners,
  className,
  style,
  id,
  ...props
}: EditorBaseProps & EditorInside) {
  const own = useId();
  const base = id ?? own;
  const area = useRef<HTMLDivElement>(null);
  const hidden = useRef<HTMLInputElement>(null);
  const place = useRef<Range | null>(null);
  const [text, setText] = useState(value ?? defaultValue);
  const [at, setAt] = useState<State>(NOTHING);
  const [address, setAddress] = useState<string | null>(null);
  const [current, setCurrent] = useState("0");

  const read = () => {
    const element = area.current;
    return !element || (!element.textContent?.trim() && !element.querySelector("img, li, table"))
      ? ""
      : clean(element.innerHTML);
  };
  /** What was last written or read, so typing never puts the cursor somewhere else. */
  const last = useRef<string | null>(null);
  const put = (html: string) => {
    if (!area.current || html === last.current) return;
    last.current = html;
    area.current.innerHTML = clean(html);
    setText(html);
  };
  useEffect(() => put(value ?? defaultValue), [value]); // eslint-disable-line react-hooks/exhaustive-deps -- The first text only counts at the start.
  useFormReset(hidden, () => put(defaultValue));

  const changed = () => {
    const html = read();
    last.current = html;
    setText(html);
    onValueChange?.(html);
  };

  useEffect(() => {
    const look = () => {
      const selection = document.getSelection();
      const node = selection?.anchorNode;
      if (!node || !area.current?.contains(node) || !selection.rangeCount) return;
      place.current = selection.getRangeAt(0).cloneRange();
      const inside = (tags: string) => (node instanceof Element ? node : node.parentElement)?.closest(tags) ?? null;
      const on = (command: string) => document.queryCommandState?.(command) ?? false;
      setAt({
        bold: on("bold"),
        italic: on("italic"),
        underline: on("underline"),
        insertUnorderedList: Boolean(inside("ul")),
        insertOrderedList: Boolean(inside("ol")),
        block: inside("h2, h3")?.tagName ?? "",
        link: Boolean(inside("a")),
      });
    };
    document.addEventListener("selectionchange", look);
    return () => document.removeEventListener("selectionchange", look);
  }, []);

  function run(command: string, argument?: string) {
    const element = area.current;
    if (!element) return;
    element.focus();
    // The cursor goes back to where it was before the toolbar.
    const selection = document.getSelection();
    if (place.current && selection && element.contains(place.current.startContainer)) {
      selection.removeAllRanges();
      selection.addRange(place.current);
    }
    // Every browser still has these, and they keep its own undo working.
    document.execCommand?.("styleWithCSS", false, "false");
    document.execCommand?.(command, false, argument);
    changed();
  }

  useImperativeHandle(handle, () => ({ run, html: read, area: () => area.current }));

  const buttons: { name: string; on: boolean; icon: ReactNode }[] = [
    { name: "Bold", on: at.bold, icon: <BoldIcon /> },
    { name: "Italic", on: at.italic, icon: <ItalicIcon /> },
    { name: "Underline", on: at.underline, icon: <UnderlineIcon /> },
    { name: "Heading", on: at.block === "H2", icon: <Letters>H1</Letters> },
    { name: "Small heading", on: at.block === "H3", icon: <Letters>H2</Letters> },
    { name: "List", on: at.insertUnorderedList, icon: <ListIcon /> },
    { name: "Numbered list", on: at.insertOrderedList, icon: <Letters>1.</Letters> },
    { name: "Link", on: at.link, icon: <LinkIcon /> },
  ];
  function press(name: string) {
    if (name === "Link") return at.link ? unlink() : setAddress("");
    if (name === "Heading") return run("formatBlock", at.block === "H2" ? "p" : "h2");
    if (name === "Small heading") return run("formatBlock", at.block === "H3" ? "p" : "h3");
    run(
      {
        Bold: "bold",
        Italic: "italic",
        Underline: "underline",
        List: "insertUnorderedList",
        "Numbered list": "insertOrderedList",
      }[name] ?? "",
    );
  }
  function unlink() {
    const node = place.current?.startContainer;
    const link = (node instanceof Element ? node : node?.parentElement)?.closest("a");
    if (link && place.current) place.current.selectNodeContents(link);
    run("unlink");
  }
  function addLink() {
    const typedIn = (address ?? "").trim();
    const href = safeLink(typedIn) ?? (/^[\w-]+(\.[\w-]+)+/.test(typedIn) ? safeLink(`https://${typedIn}`) : undefined);
    if (!href) return;
    setAddress(null);
    if (place.current?.collapsed ?? true) {
      const made = document.createElement("a");
      made.href = href;
      made.textContent = typedIn;
      run("insertHTML", made.outerHTML);
    } else run("createLink", href);
  }

  const note = error || hint;
  return (
    <div
      {...props}
      {...dress(
        { accent, theme, motion, corners, className, style },
        "w-full min-w-0 text-start text-sm",
        disabled && "opacity-50",
      )}
    >
      {label && (
        <p
          id={`${base}-label`}
          onClick={() => area.current?.focus()}
          className="mb-2 w-fit text-[0.93em] leading-none font-medium"
        >
          {label}
        </p>
      )}
      <div
        className={cn("group/box relative rounded-[min(0.75rem,var(--btn-corner))]", edged, "[--fill:var(--btn-well)]")}
      >
        <div
          role="toolbar"
          aria-label="Text style"
          aria-controls={base}
          onKeyDown={(event) => !(event.target instanceof HTMLInputElement) && rove(event)}
          onFocus={(event) => setCurrent((event.target as HTMLElement).dataset.item ?? current)}
          className="flex flex-wrap items-center gap-0.5 border-b border-(--btn-line) p-1"
        >
          {address === null ? (
            <>
              {buttons.map((each, index) => (
                <Tooltip key={each.name} text={each.name} {...{ theme, motion, corners }}>
                  <button
                    type="button"
                    data-item={index}
                    tabIndex={String(index) === current ? 0 : -1}
                    aria-label={each.name}
                    aria-pressed={each.on}
                    disabled={disabled}
                    // The selection stays in the text.
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => press(each.name)}
                    className={cn(
                      "grid size-8 cursor-pointer place-items-center rounded-[min(0.5rem,var(--btn-corner))] text-(--btn-muted) transition-colors duration-150 hover:bg-(--btn-soft) hover:text-(--btn-tone) disabled:cursor-default aria-pressed:bg-(--btn-soft-hover) aria-pressed:text-(--btn-tone) [&_svg]:size-4",
                      lineInside,
                      index === 3 || index === 5 || index === 7 ? "ms-1.5" : "",
                    )}
                  >
                    {each.icon}
                  </button>
                </Tooltip>
              ))}
              {tools}
            </>
          ) : (
            <div
              role="group"
              aria-label="Link"
              className="flex h-8 w-full items-center gap-1.5 ps-2.5"
              onKeyDown={(event) => {
                if (event.key !== "Escape" && (event.key !== "Enter" || event.target instanceof HTMLButtonElement))
                  return;
                // Not a form of its own, since it may be in one.
                event.preventDefault();
                event.stopPropagation();
                if (event.key === "Enter") return addLink();
                setAddress(null);
                area.current?.focus();
              }}
            >
              <input
                {...autofill()}
                autoFocus
                aria-label="Address"
                placeholder="https://"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                className={cn(typed, "h-full flex-1")}
              />
              <Button size="small" variant="quiet" className="[--btn:1.75rem]" onClick={() => setAddress(null)}>
                Cancel
              </Button>
              <Button size="small" variant="soft" className="[--btn:1.75rem]" onClick={addLink}>
                Add link
              </Button>
            </div>
          )}
        </div>
        <div className="relative">
          {placeholder && !text && (
            <p
              aria-hidden
              className="pointer-events-none absolute inset-x-3.5 top-3 leading-relaxed text-(--btn-muted)"
            >
              {placeholder}
            </p>
          )}
          <div
            ref={area}
            id={base}
            role="textbox"
            aria-multiline
            aria-labelledby={label ? `${base}-label` : undefined}
            aria-label={label ? undefined : (props["aria-label"] ?? "Text")}
            aria-describedby={note ? `${base}-note` : undefined}
            aria-invalid={Boolean(error) || undefined}
            aria-disabled={disabled || undefined}
            contentEditable={!disabled}
            suppressContentEditableWarning
            onInput={changed}
            onFocus={() => document.execCommand?.("defaultParagraphSeparator", false, "p")}
            onPaste={(event) => {
              // Only what the toolbar can make comes along.
              event.preventDefault();
              const files = [...event.clipboardData.files];
              if (files.length && onFiles) return onFiles(files);
              const html = event.clipboardData.getData("text/html");
              if (html) document.execCommand?.("insertHTML", false, clean(html));
              else document.execCommand?.("insertText", false, event.clipboardData.getData("text/plain"));
              changed();
            }}
            onDrop={(event) => {
              event.preventDefault();
              if (event.dataTransfer.files.length) onFiles?.([...event.dataTransfer.files]);
            }}
            className={cn(
              "min-h-32 px-3.5 py-3 text-pretty wrap-anywhere outline-none pointer-coarse:text-base",
              editorText,
            )}
          />
        </div>
        <span
          aria-hidden
          className={cn(
            outlined,
            "transition-opacity duration-200",
            error ? "border-(--btn-red)" : "opacity-0 group-has-[[role=textbox]:focus]/box:opacity-100",
          )}
        />
      </div>
      {note && (
        <p
          id={`${base}-note`}
          aria-live="polite"
          className={cn(
            "pt-1.5 text-[0.8125rem] leading-snug text-pretty",
            error ? "text-(--btn-red)" : "text-(--btn-muted)",
          )}
        >
          {note}
        </p>
      )}
      <input ref={hidden} type="hidden" name={name} value={text} disabled={disabled || !name} />
    </div>
  );
}

const Letters = ({ children }: { children: string }) => (
  <span aria-hidden className="font-mono text-[0.75rem] font-medium">
    {children}
  </span>
);
