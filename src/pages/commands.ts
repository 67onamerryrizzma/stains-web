import { DEFAULT_PREFIX, SUPPORT_URL } from "@/config";
import { fetchCommands, totalCount, type Command, type Group } from "@/lib/api";
import { h, link } from "@/lib/dom";

const plural = (n: number) => `${n} ${n === 1 ? "command" : "commands"}`;

const matches = (c: Command, q: string): boolean =>
  [c.name, c.usage, c.description, ...c.aliases].some((s) => s.toLowerCase().includes(q));

const ICONS = {
  copy: '<path d="M8 3h9a2 2 0 0 1 2 2v11h-2V5H8V3Zm-3 4h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/>',
  check: '<path d="M9.2 16.6 4.9 12.3l-1.9 1.9 6.2 6.2L21 8.6l-1.9-1.9-9.9 9.9Z"/>',
  star: '<path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.2l1.4-7L2 9.4l7-.8L12 2Z"/>',
  chevron: '<path d="M8.6 5.6 7.2 7l5 5-5 5 1.4 1.4L15 12 8.6 5.6Z"/>',
  grid: '<path d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z"/>',
  cog: '<path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.48.48 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58ZM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6Z"/>',
  music: '<path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6Z"/>',
  coin: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15.9V19h-2v-1.1c-1.4-.3-2.5-1.2-2.7-2.7h1.9c.2.7.8 1.1 1.8 1.1 1 0 1.7-.5 1.7-1.2 0-.7-.5-1-1.9-1.4-1.7-.5-3.3-1.1-3.3-2.9 0-1.3 1-2.3 2.5-2.6V6h2v1.1c1.3.3 2.2 1.2 2.4 2.5h-1.9c-.2-.6-.7-1-1.5-1-.9 0-1.5.4-1.5 1 0 .6.5.9 1.8 1.3 1.9.6 3.4 1.1 3.4 3 0 1.4-1.1 2.4-2.8 2.7Z"/>',
  gamepad: '<path d="M21 6H3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1ZM10 12H8v2H6v-2H4v-2h2V8h2v2h2v2Zm5.5 2a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3-3a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z"/>',
  heart: '<path d="M12 21.4 10.6 20.1C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.6 11.6L12 21.4Z"/>',
  smile: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM8.5 8.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm7 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM12 18c-2.3 0-4.3-1.4-5.1-3.5h10.2C16.3 16.6 14.3 18 12 18Z"/>',
  shield: '<path d="M12 1 3 5v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V5l-9-4Z"/>',
  chart: '<path d="M4 20V10h4v10H4Zm6 0V4h4v16h-4Zm6 0v-7h4v7h-4Z"/>',
  user: '<path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5Z"/>',
  mic: '<path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2Z"/>',
  tag: '<path d="m21.4 11.6-9-9A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7c0 .5.2 1 .6 1.4l9 9a2 2 0 0 0 2.8 0l7-7a2 2 0 0 0 0-2.8ZM6.5 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z"/>',
  image: '<path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2ZM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5Z"/>',
  info: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-6h2v6Zm0-8h-2V7h2v2Z"/>',
  wrench: '<path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4Z"/>',
  terminal: '<path d="M3 4h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm4.3 4.3-1.4 1.4L8.2 12l-2.3 2.3 1.4 1.4 3.7-3.7-3.7-3.7ZM12 15h6v-2h-6v2Z"/>',
} as const;

/** First match wins, so keep the specific ones above the broad ones. */
const CATEGORY_ICONS: [RegExp, keyof typeof ICONS][] = [
  [/music|lavalink|player/, "music"],
  [/econom|eco\b|bux|shop|currency/, "coin"],
  [/game|casino|gambl/, "gamepad"],
  [/interact|social|roleplay|emote/, "heart"],
  [/fun|meme|animal/, "smile"],
  [/mod|ban|kick|admin|security/, "shield"],
  [/star/, "star"],
  [/level|xp|rank|stat|top/, "chart"],
  [/welcome|greet|join/, "user"],
  [/voice|vm/, "mic"],
  [/role|vanity/, "tag"],
  [/image|avatar|pic|media/, "image"],
  [/info|about|help/, "info"],
  [/config|setting|setup|server/, "cog"],
  [/util|tool|misc|general/, "wrench"],
];

const categoryIcon = (slug: string, name: string): keyof typeof ICONS => {
  const s = `${slug} ${name}`.toLowerCase();
  return CATEGORY_ICONS.find(([re]) => re.test(s))?.[1] ?? "terminal";
};

function icon(name: keyof typeof ICONS, size = 16): SVGElement {
  const t = document.createElement("template");
  t.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${ICONS[name]}</svg>`;
  return t.content.firstElementChild as SVGElement;
}

const tags = (label: string, items: string[]) =>
  h("p", { class: "meta" }, h("span", { class: "label" }, label), ...items.map((i) => h("code", { class: "tag" }, i)));

function details(c: Command): (HTMLElement | null)[] {
  return [
    c.description ? h("p", { class: "desc" }, c.description) : null,
    c.usage !== DEFAULT_PREFIX ? h("code", { class: "usage" }, c.usage) : null,
    c.aliases.length ? tags("Aliases", c.aliases) : null,
    c.permissions?.length ? tags("Permissions", c.permissions) : null,
  ];
}

/** Subcommand names may or may not already include the parent's name. */
const fullName = (parent: string, name: string) =>
  name === parent || name.startsWith(`${parent} `) ? name : `${parent} ${name}`;

function heading(name: string, premium: boolean): HTMLElement {
  const full = DEFAULT_PREFIX + name;
  const copy = h("button", { type: "button", class: "copy", "aria-label": `Copy ${full}`, title: "Copy" });
  copy.append(icon("copy"));
  let timer: number | undefined;
  copy.addEventListener("click", async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(full);
    } catch {
      ok = false;
    }
    copy.replaceChildren(ok ? icon("check") : document.createTextNode("Failed"));
    copy.classList.toggle("done", ok);
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      copy.replaceChildren(icon("copy"));
      copy.classList.remove("done");
    }, 1500);
  });
  return h(
    "div",
    { class: "command-head" },
    h("h3", {}, h("span", { class: "prefix", "aria-hidden": "true" }, DEFAULT_PREFIX), name),
    premium ? h("span", { class: "premium" }, icon("star", 12), "Premium") : null,
    copy,
  );
}

function card(c: Command, q: string): HTMLElement {
  const el = h("li", { class: "command" }, heading(c.name, c.premium), ...details(c));
  if (c.subcommands.length) {
    const n = c.subcommands.length;
    const box = h(
      "details",
      { class: "subs" },
      h("summary", {}, icon("chevron", 14), `${n} ${n === 1 ? "subcommand" : "subcommands"}`),
      h(
        "ul",
        {},
        ...c.subcommands.map((s) => h("li", { class: "sub" }, heading(fullName(c.name, s.name), s.premium), ...details(s))),
      ),
    );
    // Open the list when the search only matched something inside it.
    box.open = q !== "" && !matches(c, q) && c.subcommands.some((s) => matches(s, q));
    el.append(box);
  }
  return el;
}

export function renderCommands(main: HTMLElement): void {
  const params = new URLSearchParams(location.search);
  let query = params.get("q") ?? "";
  let selected = params.get("group") ?? "";
  let groups: Group[] = [];

  const input = h("input", { id: "q", type: "search", placeholder: "Search commands", autocomplete: "off", spellcheck: "false" });
  input.value = query;
  const filters = h("div", { class: "filters", role: "group", "aria-label": "Category" });
  const summary = h("p", { class: "summary", role: "status" }, "Loading commands…");
  const results = h("ul", { class: "commands" });

  main.append(
    h(
      "div",
      { class: "wrap page" },
      h("h1", {}, "Commands"),
      h(
        "div",
        { class: "browser" },
        filters,
        h(
          "div",
          {},
          h("div", { class: "prompt" }, h("span", { class: "prefix", "aria-hidden": "true" }, DEFAULT_PREFIX), h("label", { for: "q", class: "sr-only" }, "Search commands"), input, h("kbd", { class: "kbd", "aria-hidden": "true" }, "/")),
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
      .filter((c) => !q || matches(c, q) || c.subcommands.some((s) => matches(s, q)));
    results.replaceChildren(...shown.map((c) => card(c, q)));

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

  // Press "/" anywhere (outside a text field) to jump to search, Esc clears it.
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
      { type: "button", "data-group": slug },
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
