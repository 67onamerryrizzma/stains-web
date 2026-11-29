const paths = {
  commands: "M3 4h18v16H3z M7 9l3 3-3 3 M12.5 15H17",
  servers: "M4 4h16v7H4z M4 13h16v7H4z M8 7.5h.01 M8 16.5h.01",
  status: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M8 12l3 3 5-6",
  support: "M4 4h16v12H9l-5 4z",
  premium: "M12 3l3 6 6 .8-4.4 4.2 1.1 6-5.7-3-5.7 3 1.1-6L3 9.8 9 9z",
  invite: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8v8 M8 12h8",
};

export type IconName = keyof typeof paths;

export function navIcon(name: IconName): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const attrs = { viewBox: "0 0 24 24", class: "nav-icon", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linejoin": "round", "stroke-linecap": "round", "aria-hidden": "true" };
  for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, v);
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", paths[name]);
  svg.append(path);
  return svg;
}
