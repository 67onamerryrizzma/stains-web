type Child = Node | string | null | undefined | false;

/** Creates an element. Strings are inserted as text, so API data is never parsed as HTML. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  for (const child of children) if (child) el.append(child);
  return el;
}

export function link(href: string, label: string, className = ""): HTMLAnchorElement {
  const a = h("a", { href }, label);
  if (className) a.className = className;
  if (/^https?:/.test(href)) {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  }
  return a;
}

/** An image that removes itself if the file hasn't been added yet. */
export function optionalImage(src: string, className: string): HTMLImageElement {
  const img = h("img", { alt: "" });
  if (className) img.className = className;
  img.addEventListener("error", () => img.remove());
  img.src = src;
  return img;
}

export const formatNumber = (n: number): string => n.toLocaleString("en-US");
