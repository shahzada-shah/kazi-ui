"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AudioBase, type AudioBaseProps, type Sound } from "./audio-base";
import { line, useStill } from "./button-parts";

export type SpokenSentence = {
  /** The words. */
  text: string;
  /** When it starts, in seconds. */
  at: number;
  /** It opens a new paragraph. */
  opens?: boolean;
};
export type ReadAlongBaseProps = Omit<AudioBaseProps, "variant" | "children"> & {
  /** The text, sentence by sentence, with the moment each one starts. */
  sentences?: readonly SpokenSentence[];
};

const NONE: readonly SpokenSentence[] = [];

function Text({
  sentences,
  sound,
  still,
  draw,
  follows,
}: {
  sentences: readonly SpokenSentence[];
  sound: Sound;
  still: boolean;
  draw?: (sentence: SpokenSentence, part: number) => ReactNode;
  follows: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const started = sound.on || sound.at > 0;
  let now = -1;
  if (started) sentences.forEach(({ at }, index) => at <= sound.at + 0.05 && (now = index));
  useEffect(() => {
    if (!follows || !sound.on || now < 0) return;
    box.current
      ?.querySelector(`[data-sentence="${now}"]`)
      ?.scrollIntoView?.({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }, [now, follows, sound.on, still]);

  const paragraphs: number[][] = [];
  sentences.forEach(({ opens }, index) => {
    if (opens || !paragraphs.length) paragraphs.push([index]);
    else paragraphs[paragraphs.length - 1].push(index);
  });
  function keys(event: KeyboardEvent<HTMLElement>, index: number) {
    const to = {
      ArrowDown: index + 1,
      ArrowRight: index + 1,
      ArrowUp: index - 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: sentences.length - 1,
    }[event.key];
    if (event.key === "Enter" || event.key === " ") sound.seek(sentences[index].at);
    else if (to === undefined) return;
    else box.current?.querySelector<HTMLElement>(`[data-sentence="${to}"]`)?.focus();
    event.preventDefault();
    event.stopPropagation();
  }
  return (
    <div ref={box} className="mt-5 grid gap-4 text-[1.0625rem] leading-[1.7] text-pretty">
      {paragraphs.map((own) => (
        <p key={own[0]}>
          {own.map((index) => {
            const sentence = sentences[index];
            const end = sentences[index + 1]?.at ?? sound.all;
            const part = Math.max(0, Math.min(1, (sound.at - sentence.at) / (end - sentence.at || 1)));
            const here = index === now;
            return (
              <span key={index}>
                {/* A button would not break over lines, so this is a span that does the same. */}
                <span
                  role="button"
                  data-sentence={index}
                  tabIndex={index === Math.max(0, now) ? 0 : -1}
                  aria-current={here ? "true" : undefined}
                  onClick={() => sound.seek(sentence.at)}
                  onKeyDown={(event) => keys(event, index)}
                  className={cn(
                    "cursor-pointer rounded-[3px] box-decoration-clone",
                    !still && "transition-colors duration-200",
                    here
                      ? "text-(--btn-text)"
                      : started
                        ? "text-(--btn-muted) hover:text-(--btn-text)"
                        : "hover:bg-(--btn-soft)",
                    here && !draw && "bg-(--btn-soft-hover)",
                    line,
                  )}
                >
                  {here && draw ? draw(sentence, part) : sentence.text}
                </span>{" "}
              </span>
            );
          })}
        </p>
      ))}
    </div>
  );
}

export function ReadAlongBase({
  sentences = NONE,
  title = "Listen to this article",
  motion,
  draw,
  follows = false,
  tools,
  ...props
}: ReadAlongBaseProps & {
  /** Draws the sentence that is read, with how far it is. */
  draw?: (sentence: SpokenSentence, part: number) => ReactNode;
  /** Keeps the sentence in view. */
  follows?: boolean;
  tools?: (sound: Sound) => ReactNode;
}) {
  const still = useStill(motion);
  return (
    <AudioBase
      {...props}
      variant="plain"
      motion={motion}
      title={title}
      tools={tools}
      under={(sound) =>
        sentences.length > 0 && <Text sentences={sentences} sound={sound} still={still} draw={draw} follows={follows} />
      }
    />
  );
}
