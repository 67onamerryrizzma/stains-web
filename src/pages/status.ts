import { BOT_NAME, SUPPORT_URL } from "../config";
import { fetchStatus, type BotStatus } from "@/lib/api";
import { formatNumber, h, link } from "../lib/dom";

const REFRESH_MS = 30_000;
const label = (online: boolean | undefined) => (online === undefined ? "Unknown" : online ? "Online" : "Offline");
const dot = (online: boolean | undefined) =>
  h("span", { class: `dot ${online === undefined ? "" : online ? "up" : "down"}`, "aria-hidden": "true" });
const ms = (n: number | null | undefined) => (typeof n === "number" ? `${Math.round(n)} ms` : "–");
const count = (n: number | undefined) => (typeof n === "number" ? formatNumber(n) : "–");

/** Accepts either seconds of uptime or the time the bot started (Unix seconds or milliseconds). */
function duration(value: number): string {
  if (typeof value !== "number") return "–";
  let seconds = value;
  if (value > 1e12) seconds = (Date.now() - value) / 1000;
  else if (value > 1e9) seconds = Date.now() / 1000 - value;
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return days ? `${days}d ${hours}h` : hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function view(s: BotStatus): Node[] {
  const shards = s.shards ?? [];
  const figures: [string, string][] = [
    ["Ping", ms(s.ping)],
    ["Uptime", duration(s.uptime)],
    ["Servers", count(s.guilds)],
    ["Users", count(s.users)],
    ["Shards", count(s.shard_count)],
  ];
  if (s.usage) figures.push(["Average daily uses", count(Math.round(s.usage.average))]);

  const nodes: Node[] = [];
  // Only claim a state when the API reports it for the shards.
  const down = shards.filter((x) => x.connected === false).length;
  if (down) nodes.push(h("p", { class: "headline" }, dot(false), `${down} of ${shards.length} shards offline`));
  else if (shards.length && shards.every((x) => x.connected === true))
    nodes.push(h("p", { class: "headline" }, dot(true), `${BOT_NAME} is online`));

  nodes.push(h("dl", { class: "figures" }, ...figures.map(([k, v]) => h("div", {}, h("dt", {}, k), h("dd", {}, v)))));

  if (shards.length) {
    nodes.push(
      h(
        "ul",
        { class: "shards" },
        ...shards.map((x) =>
          h(
            "li",
            {},
            h("h2", {}, dot(x.connected), `Shard ${x.id}`),
            h("p", {}, label(x.connected)),
            h("p", {}, `Ping: ${ms(x.ping)}`),
            h("p", {}, `Servers: ${count(x.guilds)}`),
            h("p", {}, `Users: ${count(x.users)}`),
          ),
        ),
      ),
    );
  }
  return nodes;
}

async function checkedStatus(): Promise<BotStatus> {
  const status = await fetchStatus();
  if (typeof status?.guilds !== "number") throw new Error("Unexpected status response");
  return status;
}

export function renderStatus(main: HTMLElement): void {
  const body = h("div", {}, h("p", {}, "Checking status…"));
  const note = h("p", { class: "summary" });
  main.append(h("div", { class: "wrap page" }, h("h1", {}, "Status"), body, note));
  let lastSuccess = "";

  const load = async (): Promise<void> => {
    try {
      body.replaceChildren(...view(await checkedStatus()));
      lastSuccess = new Date().toLocaleTimeString();
      note.textContent = `Updated ${lastSuccess}. Refreshes every 30 seconds.`;
    } catch (err) {
      console.warn(err);
      // A failed request doesn't prove the bot is down, so don't report it as offline.
      if (!lastSuccess) body.replaceChildren(h("p", { class: "headline" }, dot(undefined), "Status is unavailable"));
      note.replaceChildren(
        lastSuccess ? `Couldn't refresh. Showing data from ${lastSuccess}. ` : "Couldn't reach the status service. Retrying in 30 seconds. ",
        link(SUPPORT_URL, "Check the support server"),
      );
    }
    setTimeout(load, REFRESH_MS);
  };
  void load();
}
