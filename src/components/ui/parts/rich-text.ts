export const richTags = new Set(["P", "BR", "STRONG", "B", "EM", "I", "U", "H2", "H3", "UL", "OL", "LI", "A", "DIV"]);
const drops = new Set(["SCRIPT", "STYLE", "TEMPLATE", "IFRAME", "OBJECT", "NOSCRIPT", "TITLE", "SVG", "MATH"]);

/** An address someone may follow: the web, mail, a phone, or a place in the same app. */
export const safeLink = (href: string) => {
  const address = href.trim();
  return /^(https?:|mailto:|tel:|\/(?!\/)|#)/i.test(address) ? address : undefined;
};

/** Leaves only the kinds of text the editor can make. Everything else goes, along with every attribute but a safe link. */
export function cleanHtml(
  html: string,
  allow: ReadonlySet<string> = richTags,
  keep?: (from: Element, to: Element) => void,
) {
  const from = new DOMParser().parseFromString(html, "text/html");
  const to = document.implementation.createHTMLDocument("");
  const copy = (source: Node, target: Node) => {
    for (const node of source.childNodes) {
      if (node.nodeType === 3) target.appendChild(to.createTextNode(node.textContent ?? ""));
      if (node.nodeType !== 1) continue;
      const element = node as Element;
      const name = element.tagName.toUpperCase();
      if (drops.has(name)) continue;
      if (!allow.has(name)) {
        copy(element, target);
        continue;
      }
      const made = to.createElement(name);
      const href = name === "A" ? safeLink(element.getAttribute("href") ?? "") : undefined;
      if (href) made.setAttribute("href", href);
      keep?.(element, made);
      copy(element, made);
      target.appendChild(made);
    }
  };
  copy(from.body, to.body);
  return to.body.innerHTML;
}

/** How each kind of text looks, in the editor and wherever you show what was written. */
export const editorText =
  "leading-relaxed [&_a]:underline [&_a]:decoration-(--btn-faint) [&_a]:underline-offset-[0.22em] [&_h2]:text-xl [&_h2]:leading-snug [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h3]:text-base [&_h3]:leading-snug [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:ps-5 [&_strong]:font-semibold [&_b]:font-semibold [&_ul]:list-disc [&_ul]:ps-5 [&_li::marker]:text-(--btn-muted) [&>*+*]:mt-2 [&>:is(h2,h3):not(:first-child)]:mt-4";
