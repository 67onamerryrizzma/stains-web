import "@/commands.css";
import { DEFAULT_PREFIX, SUPPORT_URL } from "@/config";
import { fetchCommands, slugify, totalCount, type Command, type Group } from "@/lib/api";
import { h, link } from "@/lib/dom";

const plural = (n: number) => `${n} ${n === 1 ? "command" : "commands"}`;

const matches = (c: Command, q: string): boolean =>
  [c.name, c.usage, c.description, ...c.aliases].some((s) => s.toLowerCase().includes(q));

/* Filled 24px icons (Material Design Icons, Apache 2.0). */
const ICONS = {
  copy: "M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
  check: "M20 6 9 17l-5-5",
  star: "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27Z",
  chevron: "M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41Z",
  grid: "M4 8h4V4H4v4Zm6 12h4v-4h-4v4Zm-6 0h4v-4H4v4Zm0-6h4v-4H4v4Zm6 0h4v-4h-4v4Zm6-10v4h4V4h-4Zm-6 4h4V4h-4v4Zm6 6h4v-4h-4v4Zm0 6h4v-4h-4v4Z",
  cog: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.48.48 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58ZM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2Z",
  music: "M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6Z",
  coin: "M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4Z",
  gamepad: "m21.58 16.09-1.09-7.66C20.21 6.46 18.52 5 16.53 5H7.47C5.48 5 3.79 6.46 3.51 8.43l-1.09 7.66C2.2 17.63 3.39 19 4.94 19c.68 0 1.32-.27 1.8-.75L9 16h6l2.25 2.25c.48.48 1.13.75 1.8.75 1.56 0 2.75-1.37 2.53-2.91ZM11 11H9v2H8v-2H6v-1h2V8h1v2h2v1Zm4-1a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm2 3a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z",
  heart: "M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z",
  smile: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2ZM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8Zm3.5-9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm-7 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5Z",
  shield: "M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4Z",
  chart: "M5 9.2h3V19H5V9.2ZM10.6 5h2.8v14h-2.8V5Zm5.6 8H19v6h-2.8v-6Z",
  userAdd: "M15 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6Zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4Z",
  mic: "M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3Zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7Z",
  tag: "M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16Z",
  image: "M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2ZM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5Z",
  info: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm1 15h-2v-6h2v6Zm0-8h-2V7h2v2Z",
  wrench: "m22.7 19-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4Z",
  terminal: "M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 14H4V8h16v10Zm-2-1h-6v-2h6v2ZM7.5 17l-1.41-1.41L8.67 13l-2.58-2.59L7.5 9l4 4-4 4Z",
} as const;

type IconName = keyof typeof ICONS;

/** These two are drawn as outlines, the rest are filled. */
const OUTLINED: ReadonlySet<IconName> = new Set(["copy", "check"]);

function icon(name: IconName, size = 16): SVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  if (OUTLINED.has(name)) {
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
  } else {
    svg.setAttribute("fill", "currentColor");
  }
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", ICONS[name]);
  svg.append(path);
  return svg;
}

/** First match wins, so specific rules sit above broad ones. */
const CATEGORY_ICONS: [RegExp, IconName][] = [
  [/music|lavalink|player/, "music"],
  [/econom|\beco\b|bux|shop|currency/, "coin"],
  [/game|casino|gambl/, "gamepad"],
  [/interact|social|roleplay|emote/, "heart"],
  [/fun|meme|animal/, "smile"],
  [/mod|ban|kick|admin|security/, "shield"],
  [/star/, "star"],
  [/level|xp|rank|stat|top/, "chart"],
  [/welcome|greet|join/, "userAdd"],
  [/voice|vm/, "mic"],
  [/role|vanity/, "tag"],
  [/image|avatar|pic|media/, "image"],
  [/info|about|help/, "info"],
  [/config|setting|setup|server/, "cog"],
  [/util|tool|misc|general/, "wrench"],
];

const categoryIcon = (slug: string, name: string): IconName => {
  const s = `${slug} ${name}`.toLowerCase();
  return CATEGORY_ICONS.find(([re]) => re.test(s))?.[1] ?? "terminal";
};

const PREMIUM_ICON = "https://stains.bot/premium.png";

/** <required>, [optional] and [x=default] tokens from a usage string. */
function parseArgs(usage: string) {
  return (usage.match(/<[^>]+>|\[[^\]]+\]/g) ?? []).map((t) => {
    const optional = t.startsWith("[");
    const inner = t.slice(1, -1);
    const m = optional ? inner.match(/^([^=]+)=(.+)$/) : null;
    return { name: m ? m[1] : inner, def: m?.[2], optional };
  });
}

/** Subcommand names may or may not already include the parent's name. */
const fullName = (parent: string, name: string) =>
  name === parent || name.startsWith(`${parent} `) ? name : `${parent} ${name}`;

function copyButton(text: string): HTMLElement {
  const btn = h("button", { type: "button", class: "cmd-copy", "aria-label": `Copy ${text}`, title: "Copy usage" });
  btn.append(icon("copy"));
  let timer: number | undefined;
  btn.addEventListener("click", async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false;
    }
    btn.replaceChildren(ok ? icon("check") : document.createTextNode("Failed"));
    btn.classList.toggle("is-done", ok);
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      btn.replaceChildren(icon("copy"));
      btn.classList.remove("is-done");
    }, 1500);
  });
  return btn;
}

const section = (title: string, body: HTMLElement) => h("div", {}, h("p", { class: "cmd-label" }, title), body);
const none = () => h("p", { class: "cmd-none" }, "none");
const chips = (items: HTMLElement[]) => h("div", { class: "cmd-chips" }, ...items);

function card(c: Command, name = c.name): HTMLElement {
  const id = slugify(name);
  const args = parseArgs(c.usage).map((a) => {
    const chip = h("span", { class: `cmd-arg ${a.optional ? "is-optional" : "is-required"}`, title: `${a.optional ? "optional" : "required"}: ${a.def ? `${a.name} = ${a.def}` : a.name}` }, a.name);
    if (a.def) chip.append(h("span", { class: "cmd-def" }, ` = ${a.def}`));
    return chip;
  });

  const el = h(
    "li",
    { class: "cmd-card", id },
    h(
      "div",
      { class: "cmd-top" },
      h("div", { class: "cmd-title" }, h("h3", {}, name), copyButton(c.usage)),
      c.description || c.premium
        ? h(
            "p",
            { class: "cmd-desc" },
            c.premium ? h("img", { class: "cmd-premium", src: PREMIUM_ICON, alt: "Premium", title: "Premium", draggable: "false" }) : null,
            c.description,
          )
        : null,
    ),
    h(
      "div",
      { class: "cmd-bottom" },
      section("arguments", args.length ? chips(args) : none()),
      c.permissions
        ? section("permissions", c.permissions.length ? chips(c.permissions.map((p) => h("span", { class: "cmd-perm" }, p))) : none())
        : null,
      c.aliases.length ? section("aliases", chips(c.aliases.map((a) => h("span", { class: "cmd-alias" }, a)))) : null,
    ),
  );
  if (location.hash.slice(1) === id) el.classList.add("is-highlighted");
  return el;
}

/** One card for the command, then one card per subcommand. */
function cards(c: Command, q: string): HTMLElement[] {
  const subs = c.subcommands
    .map((s) => ({ s, name: fullName(c.name, s.name) }))
    .filter(({ s, name }) => !q || matches({ ...s, name }, q));
  return [...(!q || matches(c, q) ? [card(c)] : []), ...subs.map(({ s, name }) => card(s, name))];
}

export function renderCommands(main: HTMLElement): void {
  const params = new URLSearchParams(location.search);
  let query = params.get("q") ?? "";
  let selected = params.get("group") ?? "";
  let groups: Group[] = [];

  const input = h("input", { id: "q", type: "search", placeholder: "Search commands", autocomplete: "off", spellcheck: "false" });
  input.value = query;
  const filters = h("div", { class: "cmd-filters", role: "group", "aria-label": "Category" });
  const summary = h("p", { class: "cmd-summary", role: "status" }, "Loading commands…");
  const results = h("ul", { class: "cmd-grid" });

  main.append(
    h(
      "div",
      { class: "wrap page" },
      h("h1", {}, "Commands"),
      h(
        "div",
        { class: "cmd-browser" },
        filters,
        h(
          "div",
          { class: "cmd-panel" },
          h(
            "div",
            { class: "cmd-prompt" },
            h("span", { class: "cmd-prefix", "aria-hidden": "true" }, DEFAULT_PREFIX),
            h("label", { for: "q", class: "sr-only" }, "Search commands"),
            input,
            h("kbd", { class: "cmd-kbd", "aria-hidden": "true" }, "/"),
          ),
          summary,
          results,
        ),
      ),
    ),
  );

  const update = (): void => {
    let q = query.trim().toLowerCase();
    if (q.startsWith(DEFAULT_PREFIX)) q = q.slice(DEFAULT_PREFIX.length);
    const shown = groups
      .filter((g) => !selected || g.slug === selected)
      .flatMap((g) => g.commands)
      .flatMap((c) => cards(c, q));
    results.replaceChildren(...shown);

    const unfiltered = !q && !selected;
    summary.textContent = shown.length
      ? unfiltered
        ? `${plural(totalCount(groups))}, including subcommands`
        : `${shown.length} ${shown.length === 1 ? "result" : "results"}`
      : "No commands match. Try a shorter search or choose All.";

    const url = new URL(location.href);
    for (const [key, value] of [["q", query], ["group", selected]] as const) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(null, "", url);
    for (const b of filters.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.group === selected));
  };

  input.addEventListener("input", () => {
    query = input.value;
    if (groups.length) update();
  });

  // "/" anywhere outside a text field jumps to search. Esc clears it, then blurs.
  const onKey = (e: KeyboardEvent): void => {
    if (!input.isConnected) return document.removeEventListener("keydown", onKey);
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault();
    input.focus();
    input.select();
  };
  document.addEventListener("keydown", onKey);

  input.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (input.value) {
      input.value = "";
      query = "";
      if (groups.length) update();
    } else {
      input.blur();
    }
  });

  const filter = (slug: string, name: string, count: number) => {
    const b = h(
      "button",
      { type: "button", class: "cmd-cat", "data-group": slug },
      icon(slug ? categoryIcon(slug, name) : "grid", 18),
      h("span", {}, name),
      h("small", {}, String(count)),
    );
    b.addEventListener("click", () => {
      selected = slug;
      update();
    });
    return b;
  };

  const load = (): void => {
    summary.textContent = "Loading commands…";
    fetchCommands()
      .then((list) => {
        if (!list.length) throw new Error("No commands in response");
        // Biggest cogs first.
        groups = [...list].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
        if (!groups.some((g) => g.slug === selected)) selected = "";
        filters.replaceChildren(filter("", "All", totalCount(groups)), ...groups.map((g) => filter(g.slug, g.name, g.count)));
        update();
      })
      .catch((err) => {
        console.warn(err);
        const retry = h("button", { type: "button", class: "button small" }, "Try again");
        retry.addEventListener("click", load);
        summary.replaceChildren(`Commands couldn't be loaded (${(err as Error).message}). `, retry, " or ", link(SUPPORT_URL, "ask in the support server"), ".");
      });
  };
  load();
}
