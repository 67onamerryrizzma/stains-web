import { BOT_NAME, PREMIUM_PERKS, STATS, SUPPORT_URL } from "../config";
import { fetchStatus } from "../lib/api";
import { formatNumber, h, link, optionalImage } from "../lib/dom";
import { giveawaySection } from "../sections/giveaways";
import { musicSection } from "../sections/music";
import { serversSection } from "../sections/servers";
import { testimonialsSection } from "../sections/testimonials";

function hero(): HTMLElement {
  // Premium page once perks are listed; until then, buyers go to the support server.
  const purchase = link(PREMIUM_PERKS.length ? "/premium/" : SUPPORT_URL, "Purchase", "button primary");
  const explore = link("/commands/", "Explore commands", "button");
  explore.append(h("span", { class: "chevron", "aria-hidden": "true" }));

  return h(
    "section",
    { class: "hero wrap" },
    h(
      "div",
      { class: "intro" },
      h("h1", {}, `${BOT_NAME} is Discord's all-in-one app`),
      h(
        "p",
        { class: "lede" },
        "Meet the leading bot for management and engagement. Built to elevate your community\u2019s experience, streamline server management, and provide you access to premium resources for every necessity.",
      ),
      h("div", { class: "actions" }, purchase, explore),
      reach(),
    ),
    heroImage(),
  );
}

/** public/mascot.png if present, otherwise the bot's avatar from the status API. */
function heroImage(): HTMLElement {
  const slot = h("div", { class: "hero-art" });
  const img = h("img", { alt: "", class: "mascot" });
  img.addEventListener("error", () => {
    img.remove();
    fetchStatus()
      .then(({ avatar_url }) => {
        if (avatar_url) slot.append(optionalImage(avatar_url, "avatar"));
      })
      .catch((err) => console.warn(err));
  });
  img.src = "/mascot.png";
  slot.append(img);
  return slot;
}

/** "Powering X users across Y servers". Uses STATS if set, otherwise the status API. */
function reach(): HTMLElement {
  const line = h("p", { class: "reach" });
  const show = (users: number, servers: number) =>
    line.replaceChildren(
      "Powering ",
      h("strong", {}, formatNumber(users)),
      " users across ",
      h("strong", {}, formatNumber(servers)),
      " servers",
    );
  if (STATS) show(STATS.users, STATS.servers);
  else
    fetchStatus()
      .then(({ users, guilds }) => {
        if (typeof users === "number" && typeof guilds === "number") show(users, guilds);
      })
      .catch((err) => console.warn(err));
  return line;
}

export function renderHome(main: HTMLElement): void {
  main.append(hero(), serversSection(), musicSection(), giveawaySection());
  const quotes = testimonialsSection();
  if (quotes) main.append(quotes);
}
