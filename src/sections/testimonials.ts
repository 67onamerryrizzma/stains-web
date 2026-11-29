import { TESTIMONIALS } from "../config";
import { formatNumber, h } from "../lib/dom";
import { sectionHead } from "./head";

export function testimonialsSection(): HTMLElement | null {
  if (!TESTIMONIALS.length) return null;
  return h(
    "section",
    { class: "wrap feature" },
    sectionHead("From server teams"),
    h(
      "div",
      { class: "quotes" },
      ...TESTIMONIALS.map((t) => {
        const members = t.serverMembers === undefined ? "" : ` (${formatNumber(t.serverMembers)} members)`;
        const src = t.authorAvatarUrl || t.serverIconUrl;
        return h(
          "figure",
          {},
          h("blockquote", {}, t.quote),
          h(
            "figcaption",
            {},
            src ? h("img", { class: "icon", src, alt: "", loading: "lazy" }) : null,
            h("div", {}, h("strong", {}, t.author), h("span", {}, `${t.role}, ${t.serverName}${members}`)),
          ),
        );
      }),
    ),
  );
}
