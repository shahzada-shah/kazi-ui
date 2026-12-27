/** What someone writes in: a field, or text that can be edited. */
export type Written = HTMLInputElement | HTMLTextAreaElement | HTMLElement;

const isField = (element: Element): element is HTMLInputElement | HTMLTextAreaElement =>
  element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement;

/** The field or the text around a spot, when it can be written in. */
export function writtenIn(target: EventTarget | null): Written | null {
  if (!(target instanceof Element)) return null;
  if (target instanceof HTMLTextAreaElement) return target;
  if (target instanceof HTMLInputElement) return /^(text|search|url|)$/.test(target.type) ? target : null;
  return target.closest<HTMLElement>('[contenteditable=""], [contenteditable="true"]');
}

/** The words on this line, up to the cursor. Null when something is selected. */
export function wordsBefore(element: Written): string | null {
  if (isField(element)) {
    const { selectionStart: start, selectionEnd: end, value } = element;
    return start === null || start !== end ? null : (value.slice(0, start).split("\n").pop() ?? "");
  }
  const selection = document.getSelection();
  const node = selection?.anchorNode;
  if (!selection?.isCollapsed || !node || !element.contains(node)) return null;
  return node.nodeType === Node.TEXT_NODE ? (node.textContent ?? "").slice(0, selection.anchorOffset) : "";
}

const copied = [
  "boxSizing",
  "width",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "letterSpacing",
  "lineHeight",
  "textTransform",
  "textIndent",
  "wordSpacing",
  "tabSize",
  "direction",
  "textAlign",
] as const;

/** Where the letter stands that is `back` letters before the cursor. */
export function caretRect(element: Written, back = 0): DOMRect | undefined {
  if (!isField(element)) {
    const selection = document.getSelection();
    if (!selection?.rangeCount || !element.contains(selection.anchorNode)) return element.getBoundingClientRect();
    const range = selection.getRangeAt(0).cloneRange();
    if (range.startContainer.nodeType === Node.TEXT_NODE)
      range.setStart(range.startContainer, Math.max(0, range.startOffset - back));
    const rect = range.getClientRects?.()[0];
    return rect ? new DOMRect(rect.left, rect.top, 0, rect.height) : element.getBoundingClientRect();
  }
  // A field does not say where its letters are, so a copy of it is asked.
  const box = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const copy = document.createElement("div");
  for (const name of copied) copy.style[name] = style[name];
  Object.assign(copy.style, {
    position: "absolute",
    visibility: "hidden",
    top: "0",
    left: "0",
    whiteSpace: element instanceof HTMLTextAreaElement ? "pre-wrap" : "pre",
    overflowWrap: "break-word",
  });
  const at = Math.max(0, (element.selectionStart ?? element.value.length) - back);
  copy.textContent = element.value.slice(0, at);
  const mark = document.createElement("span");
  mark.textContent = element.value.slice(at) || ".";
  copy.append(mark);
  document.body.append(copy);
  const height = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
  const [left, top] = [mark.offsetLeft - element.scrollLeft, mark.offsetTop - element.scrollTop];
  copy.remove();
  return element instanceof HTMLTextAreaElement
    ? new DOMRect(box.left + left, box.top + top, 0, height)
    : new DOMRect(box.left + Math.min(left, box.width), box.top, 0, box.height);
}

/** Puts words in place of the last letters before the cursor, the way a key would, so undo and the app both know. */
export function replaceBefore(element: Written, count: number, words: string) {
  element.focus();
  if (isField(element)) {
    const at = element.selectionStart ?? element.value.length;
    const kind = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
    const before = element.value.slice(0, at - count) + words;
    const whole = before + element.value.slice(at);
    Object.getOwnPropertyDescriptor(kind.prototype, "value")!.set!.call(element, whole);
    element.setSelectionRange(before.length, before.length);
    element.dispatchEvent(new Event("input", { bubbles: true }));
    // What the app writes back may move the cursor to the end. Someone who types on already is left alone.
    requestAnimationFrame(
      () =>
        document.activeElement === element &&
        element.value === whole &&
        element.setSelectionRange(before.length, before.length),
    );
    return;
  }
  const selection = document.getSelection();
  const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
  if (!range || !element.contains(range.startContainer)) return;
  range.setStart(range.startContainer, Math.max(0, range.startOffset - count));
  selection!.removeAllRanges();
  selection!.addRange(range);
  if (document.execCommand?.(words ? "insertText" : "delete", false, words)) return;
  range.deleteContents();
  if (words) range.insertNode(document.createTextNode(words));
  range.collapse(false);
  element.dispatchEvent(new Event("input", { bubbles: true }));
}
