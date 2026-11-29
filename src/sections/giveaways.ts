/* Illustrations of the giveaway feature. The names and numbers are examples. */
import { h, link } from "../lib/dom";
import { icon, type IconName } from "../lib/icons";
import { sectionHead } from "./head";

const badge = (name: IconName) => h("span", { class: "badge" }, icon(name));

const mockHead = (title: string, sub: string, extra?: HTMLElement) =>
  h("div", { class: "mock-head" }, badge("gift"), h("div", {}, h("strong", {}, title), h("small", {}, sub)), extra);

const card = (title: string, text: string, ...mock: HTMLElement[]) =>
  h("article", { class: "card" }, h("h3", {}, title), h("p", {}, text), h("div", { class: "mock" }, ...mock));

function countdown(): HTMLElement {
  let seconds = 2 * 3600 + 9 * 60 + 41;
  const cells = ["Hours", "Min", "Sec"].map((label) => {
    const value = h("b", {});
    return { value, el: h("div", {}, value, h("small", {}, label)) };
  });
  const paint = () => {
    const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
    cells.forEach((c, i) => (c.value.textContent = String(parts[i]).padStart(2, "0")));
  };
  paint();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => {
      seconds = seconds > 0 ? seconds - 1 : 2 * 3600;
      paint();
    }, 1000);
  }
  return h("div", { class: "countdown", "aria-hidden": "true" }, ...cells.map((c) => c.el));
}

export function giveawaySection(): HTMLElement {
  const rules: [IconName, string, string][] = [
    ["role", "Has role", "@Member"],
    ["support", "Messages", "500+"],
    ["clock", "Voice time", "60 min"],
    ["voice", "In voice", "Required"],
  ];
  const actions: [IconName, string][] = [
    ["reroll", "Reroll"],
    ["edit", "Edit"],
    ["end", "End"],
  ];

  return h(
    "section",
    { class: "wrap feature", id: "giveaways" },
    h("div", { class: "orb" }, icon("gift")),
    sectionHead(
      [document.createTextNode("Giveaways with "), h("span", { class: "fade" }, "Real Requirements")],
      "Reward the people who are actually active in your server.",
    ),
    h(
      "div",
      { class: "cards" },
      card(
        "Requirements",
        "Require a role, message count, voice minutes or a seat in voice.",
        mockHead("Entry requirements", "Members must meet all of these"),
        h(
          "ul",
          {},
          ...rules.map(([i, name, value]) =>
            h("li", { class: "row" }, badge(i), h("span", {}, name), h("span", { class: "value" }, value), h("span", { class: "tick" }, icon("check"))),
          ),
        ),
      ),
      card(
        "Management",
        "Reroll, edit or end a giveaway at any time.",
        mockHead("Nitro Giveaway", "Manage"),
        h("ul", {}, ...actions.map(([i, name]) => h("li", { class: `row tall ${i}` }, badge(i), h("span", {}, name)))),
      ),
      card(
        "Live Giveaway",
        "Entries and time left show on the embed as people join.",
        mockHead("Nitro Giveaway", "Hosted by @you", h("span", { class: "live" }, "Live")),
        countdown(),
        h("div", { class: "bar" }, h("i", {})),
        h(
          "div",
          { class: "entries" },
          h("span", { class: "avatars", "aria-hidden": "true" }, h("i", {}), h("i", {}), h("i", {})),
          h("span", {}, "128 entries"),
          h("span", { class: "enter", "aria-hidden": "true" }, "Enter"),
        ),
      ),
    ),
    h("p", { class: "more" }, link("/commands/", "7+ more commands")),
  );
}
