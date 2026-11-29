import { BOT_NAME, INVITE_URL, SHOWCASE_SERVERS, SUPPORT_URL, TESTIMONIALS } from "../config";
import { fetchServers, type Server } from "../lib/api";
import { formatNumber, h, link } from "../lib/dom";

const icon = (src: string, size = 48): HTMLElement => {
  if (!src) return h("span", { class: "icon", "aria-hidden": "true" });
  return h("img", { class: "icon", src, alt: "", width: String(size), height: String(size), loading: "lazy" });
};

function showcase(servers: Server[]): HTMLElement {
  const top = [...servers].sort((a, b) => b.members - a.members).slice(0, 12);
  return h(
    "section",
    {},
    h(
      "ul",
      { class: "servers" },
      ...top.map((s) =>
        h(
          "li",
          {},
          icon(s.iconUrl),
          h(
            "div",
            {},
            h("strong", {}, s.name),
            h("span", {}, `${formatNumber(s.members)} members`),
            s.badge ? h("em", {}, s.badge) : null,
          ),
        ),
      ),
    ),
  );
}

function testimonials(): HTMLElement | null {
  if (!TESTIMONIALS.length) return null;
  return h(
    "section",
    { class: "block" },
    h("h2", {}, "From server teams"),
    h(
      "div",
      { class: "quotes" },
      ...TESTIMONIALS.map((t) => {
        const members = t.serverMembers === undefined ? "" : ` (${formatNumber(t.serverMembers)} members)`;
        return h(
          "figure",
          {},
          h("blockquote", {}, t.quote),
          h(
            "figcaption",
            {},
            icon(t.authorAvatarUrl || t.serverIconUrl),
            h("div", {}, h("strong", {}, t.author), h("span", {}, `${t.role}, ${t.serverName}${members}`)),
          ),
        );
      }),
    ),
  );
}

export function renderServers(main: HTMLElement): void {
  const list = h("div", {}, h("p", { class: "summary", role: "status" }, "Loading servers…"));
  main.append(
    h(
      "div",
      { class: "wrap page" },
      h("h1", {}, "Servers"),
      list,
      testimonials(),
      h("p", { class: "after" }, link(INVITE_URL, `Add ${BOT_NAME} to your server`, "button primary")),
    ),
  );

  const load = (): void => {
    const servers = SHOWCASE_SERVERS.length ? Promise.resolve(SHOWCASE_SERVERS) : fetchServers();
    servers
      .then((found) =>
        list.replaceChildren(found.length ? showcase(found) : h("p", { class: "summary" }, "No servers are listed yet.")),
      )
      .catch((err) => {
        console.warn(err);
        const retry = h("button", { type: "button", class: "button small" }, "Try again");
        retry.addEventListener("click", load);
        list.replaceChildren(
          h("p", { class: "summary" }, "Servers couldn't be loaded. ", retry, " or ", link(SUPPORT_URL, "ask in the support server"), "."),
        );
      });
  };
  load();
}
