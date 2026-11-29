import { h } from "../lib/dom";

export function sectionHead(title: string | Node[], text = ""): HTMLElement {
  const heading = h("h2", {});
  heading.append(...(typeof title === "string" ? [title] : title));
  return h("div", { class: "section-head" }, heading, text ? h("p", {}, text) : null);
}
