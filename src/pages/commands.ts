import { DEFAULT_PREFIX, SUPPORT_URL } from "@/config";
import { fetchCommands, totalCount, type Command, type Group } from "@/lib/api";
import { h, link } from "@/lib/dom";

const plural = (n: number) => `${n} ${n === 1 ? "command" : "commands"}`;

const matches = (c: Command, q: string): boolean =>
  [c.name, c.usage, c.description, ...c.aliases].some((s) => s.toLowerCase().includes(q));

function details(c: Command): (HTMLElement | null)[] {
  return [
    c.description ? h("p", {}, c.description) : null,
    c.usage !== DEFAULT_PREFIX ? h("code", { class: "usage" }, c.usage) : null,
    c.aliases.length ? h("p", { class: "meta" }, `Aliases: ${c.aliases.join(", ")}`) : null,
    c.permissions?.length ? h("p", { class: "meta" }, `Permissions: ${c.permissions.join(", ")}`) : null,
  ];
}

/** Subcommand names may or may not already include the parent's name. */
const fullName = (parent: string, name: string) =>
  name === parent || name.startsWith(`${parent} `) ? name : `${parent} ${name}`;

function heading(name: string, premium: boolean): HTMLElement {
  const full = DEFAULT_PREFIX + name;
  const copy = h("button", { type: "button", class: "copy", "aria-label": `Copy ${full}` }, "Copy");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(full);
      copy.textContent = "Copied";
    } catch {
      copy.textContent = "Copy failed";
    }
    setTimeout(() => (copy.textContent = "Copy"), 1500);
  });
  return h(
    "div",
    { class: "command-head" },
    h("h3", {}, name),
    premium ? h("span", { class: "premium" }, "Premium") : null,
    copy,
  );
}

function card(c: Command, q: string): HTMLElement {
  const el = h("li", { class: "command" }, heading(c.name, c.premium), ...details(c));
  if (c.subcommands.length) {
    const n = c.subcommands.length;
    const box = h(
      "details",
      {},
      h("summary", {}, `${n} ${n === 1 ? "subcommand" : "subcommands"}`),
      h(
        "ul",
        {},
        ...c.subcommands.map((s) => h("li", {}, heading(fullName(c.name, s.name), s.premium), ...details(s))),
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
          h("div", { class: "prompt" }, h("span", { class: "prefix", "aria-hidden": "true" }, DEFAULT_PREFIX), h("label", { for: "q", class: "sr-only" }, "Search commands"), input),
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

  const filter = (slug: string, name: string, count: number) => {
    const b = h("button", { type: "button", "data-group": slug }, h("span", {}, name), h("small", {}, String(count)));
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
        groups = list;
        if (!list.some((g) => g.slug === selected)) selected = "";
        filters.replaceChildren(filter("", "All", totalCount(list)), ...list.map((g) => filter(g.slug, g.name, g.count)));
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
