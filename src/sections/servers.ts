import { BOT_NAME, SHOWCASE_SERVERS } from "../config";
import { fetchServers, type Server } from "@/lib/servers";
import { formatNumber, h } from "../lib/dom";
import { sectionHead } from "./head";

function card(s: Server): HTMLElement {
  const picture = s.iconUrl
    ? h("img", { class: "icon", src: s.iconUrl, alt: "", width: "48", height: "48", loading: "lazy" })
    : h("span", { class: "icon", "aria-hidden": "true" });
  return h(
    "li",
    {},
    picture,
    h(
      "div",
      {},
      h("strong", {}, s.name),
      h("span", {}, `${formatNumber(s.members)} members`),
      s.badge ? h("em", {}, s.badge) : null,
    ),
  );
}

/** Stays empty if there are no servers to show or the request fails. */
export function serversSection(): HTMLElement {
  const slot = h("div", { id: "servers" });
  const request = SHOWCASE_SERVERS.length ? Promise.resolve(SHOWCASE_SERVERS) : fetchServers();
  request
    .then((list) => {
      if (!list.length) return;
      const top = [...list].sort((a, b) => b.members - a.members).slice(0, 12);
      slot.append(
        h("section", { class: "wrap feature" }, sectionHead(`Servers using ${BOT_NAME}`), h("ul", { class: "servers" }, ...top.map(card))),
      );
    })
    .catch((err) => console.warn(err));
  return slot;
}
