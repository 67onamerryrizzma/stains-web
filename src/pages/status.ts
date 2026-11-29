import { BOT_NAME, SUPPORT_URL } from "../config";
import { fetchStatus, type Status } from "../lib/api";
import { formatNumber, h, link } from "../lib/dom";

const REFRESH_MS = 30_000;
const label = (online: boolean | null) => (online === null ? "Unknown" : online ? "Online" : "Offline");
const dot = (online: boolean | null) =>
  h("span", { class: `dot ${online === null ? "" : online ? "up" : "down"}`, "aria-hidden": "true" });
const ms = (n: number | null) => (n === null ? "–" : `${Math.round(n)} ms`);

function view(s: Status): Node[] {
  const figures: [string, string | null][] = [
    ["Latency", s.latency === null ? null : ms(s.latency)],
    ["Uptime", s.uptime],
    ["Servers", s.servers === null ? null : formatNumber(s.servers)],
    ["Users", s.users === null ? null : formatNumber(s.users)],
  ];
  const nodes: Node[] = [];
  if (s.online !== null) {
    nodes.push(h("p", { class: "headline" }, dot(s.online), `${BOT_NAME} is ${label(s.online).toLowerCase()}`));
  }
  const present = figures.filter((f): f is [string, string] => f[1] !== null);
  if (present.length) {
    nodes.push(
      h("dl", { class: "figures" }, ...present.map(([k, v]) => h("div", {}, h("dt", {}, k), h("dd", {}, v)))),
    );
  }
  if (s.shards.length) {
    nodes.push(
      h(
        "div",
        { class: "table-scroll" },
        h(
          "table",
          {},
          h("thead", {}, h("tr", {}, ...["Shard", "State", "Latency", "Servers"].map((t) => h("th", { scope: "col" }, t)))),
          h(
            "tbody",
            {},
            ...s.shards.map((x) =>
              h(
                "tr",
                {},
                h("td", {}, x.id),
                h("td", {}, dot(x.online), label(x.online)),
                h("td", {}, ms(x.latency)),
                h("td", {}, x.servers === null ? "–" : formatNumber(x.servers)),
              ),
            ),
          ),
        ),
      ),
    );
  }
  return nodes;
}

export function renderStatus(main: HTMLElement): void {
  const body = h("div", {}, h("p", {}, "Checking status…"));
  const note = h("p", { class: "summary" });
  main.append(h("div", { class: "wrap page" }, h("h1", {}, "Status"), body, note));
  let lastSuccess = "";

  const load = async (): Promise<void> => {
    try {
      body.replaceChildren(...view(await fetchStatus()));
      lastSuccess = new Date().toLocaleTimeString();
      note.textContent = `Updated ${lastSuccess}. Refreshes every 30 seconds.`;
    } catch (err) {
      console.warn(err);
      // A failed request doesn't prove the bot is down, so don't report it as offline.
      if (!lastSuccess) body.replaceChildren(h("p", { class: "headline" }, dot(null), "Status is unavailable"));
      note.replaceChildren(
        lastSuccess ? `Couldn't refresh. Showing data from ${lastSuccess}. ` : "Couldn't reach the status service. Retrying in 30 seconds. ",
        link(SUPPORT_URL, "Check the support server"),
      );
    }
    setTimeout(load, REFRESH_MS);
  };
  void load();
}
