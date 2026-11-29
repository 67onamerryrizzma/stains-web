import { BOT_NAME, PREMIUM_PERKS, SUPPORT_URL } from "../config";
import { h, link } from "../lib/dom";

export function renderPremium(main: HTMLElement): void {
  const content = PREMIUM_PERKS.length
    ? [
        h("ul", { class: "perks" }, ...PREMIUM_PERKS.map((p) => h("li", {}, p))),
        link(SUPPORT_URL, "Ask about premium", "button"),
      ]
    : [h("p", {}, "Premium isn't available right now."), link("/", "Back to home", "button")];
  main.append(h("div", { class: "wrap page" }, h("h1", {}, `${BOT_NAME} premium`), ...content));
}
