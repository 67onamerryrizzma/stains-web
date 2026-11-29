import { DEFAULT_PREFIX, SUPPORT_URL } from "../config";
import { fetchCommands, type Command } from "../lib/api";
import { h, link } from "../lib/dom";

function row(c: Command): HTMLElement {
  const full = DEFAULT_PREFIX + c.name;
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

  // Some APIs include the command name in the usage string and some send only the arguments.
  let usage = c.usage.startsWith(DEFAULT_PREFIX) ? c.usage.slice(DEFAULT_PREFIX.length) : c.usage;
  if (usage && usage !== c.name && !usage.startsWith(`${c.name} `)) usage = `${c.name} ${usage}`;

  return h(
    "li",
    { class: "command" },
    h("div", { class: "command-head" }, h("code", {}, full), copy),
    c.description ? h("p", {}, c.description) : null,
    usage && usage !== c.name ? h("p", { class: "meta" }, "Usage: ", h("code", {}, DEFAULT_PREFIX + usage)) : null,
    c.aliases.length ? h("p", { class: "meta" }, `Aliases: ${c.aliases.join(", ")}`) : null,
  );
}

export function renderCommands(main: HTMLElement): void {
  const params = new URLSearchParams(location.search);
  let query = params.get("q") ?? "";
  let group = params.get("group") ?? "";
  let commands: Command[] = [];

  const input = h("input", {
    id: "q",
    type: "search",
    placeholder: "search commands",
    autocomplete: "off",
    spellcheck: "false",
  });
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
        { class: "prompt" },
        h("span", { class: "prefix", "aria-hidden": "true" }, DEFAULT_PREFIX),
        h("label", { for: "q", class: "sr-only" }, "Search commands"),
        input,
      ),
      filters,
      summary,
      results,
    ),
  );

  const update = (): void => {
    let q = query.trim().toLowerCase();
    if (q.startsWith(DEFAULT_PREFIX)) q = q.slice(DEFAULT_PREFIX.length);
    const shown = commands.filter(
      (c) =>
        (!group || c.group === group) &&
        [c.name, c.description, ...c.aliases].some((s) => s.toLowerCase().includes(q)),
    );
    results.replaceChildren(...shown.map(row));
    summary.textContent = shown.length
      ? `${shown.length} ${shown.length === 1 ? "command" : "commands"}`
      : "No commands match. Try a shorter search or choose All.";

    const url = new URL(location.href);
    for (const [key, value] of [["q", query], ["group", group]] as const) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(null, "", url);
    for (const b of filters.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.group === group));
  };

  input.addEventListener("input", () => {
    query = input.value;
    if (commands.length) update();
  });

  const load = (): void => {
    summary.textContent = "Loading commands…";
    fetchCommands()
      .then((list) => {
        if (!list.length) throw new Error("No commands in response");
        commands = list;
        const names = [...new Set(list.map((c) => c.group))];
        if (group && !names.includes(group)) group = "";
        filters.replaceChildren(
          ...["", ...names].map((name) => {
            const b = h("button", { type: "button", "data-group": name }, name || "All");
            b.addEventListener("click", () => {
              group = name;
              update();
            });
            return b;
          }),
        );
        update();
      })
      .catch((err) => {
        console.warn(err);
        const retry = h("button", { type: "button", class: "button small" }, "Try again");
        retry.addEventListener("click", load);
        summary.replaceChildren("Commands couldn't be loaded. ", retry, " or ", link(SUPPORT_URL, "ask in the support server"), ".");
      });
  };
  load();
}
