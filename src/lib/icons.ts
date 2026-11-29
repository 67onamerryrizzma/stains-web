const paths = {
  commands: "M3 4h18v16H3z M7 9l3 3-3 3 M12.5 15H17",
  status: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M8 12l3 3 5-6",
  support: "M4 4h16v12H9l-5 4z",
  premium: "M12 3l3 6 6 .8-4.4 4.2 1.1 6-5.7-3-5.7 3 1.1-6L3 9.8 9 9z",
  invite: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8v8 M8 12h8",
  play: "M8 5l11 7-11 7z",
  pause: "M8 5v14 M16 5v14",
  previous: "M6 5v14 M19 5l-9 7 9 7z",
  next: "M18 5v14 M5 5l9 7-9 7z",
  shuffle: "M3 6h4l10 12h4 M3 18h4l3-3.6 M14 9.600l3-3.6h4 M19 4l2 2-2 2 M19 16l2 2-2 2",
  gift: "M4 11h16v9H4z M3 7h18v4H3z M12 7v13 M12 7C9 7 7 6 7 4.500S10 3 12 7c2-4 5-4 5-2.500S15 7 12 7z",
  check: "M5 12l5 5 9-10",
  role: "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z M8.500 12l2.500 2.500 4.500-5",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 2",
  voice: "M4 15v-3a8 8 0 0 1 16 0v3 M4 14h4v6H4z M16 14h4v6h-4z",
  reroll: "M19 8a8 8 0 1 0 1 6 M20 3v6h-6",
  edit: "M4 20l1-5L16 4l4 4L9 19z M13.500 6.500l4 4",
  end: "M5 21V4h13l-3 4.500 3 4.500H5",
  up: "M12 20V5 M5 11l7-7 7 7",
};

export type IconName = keyof typeof paths;

export function icon(name: IconName, className = "glyph"): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const attrs = { viewBox: "0 0 24 24", class: className, fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linejoin": "round", "stroke-linecap": "round", "aria-hidden": "true" };
  for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, v);
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", paths[name]);
  svg.append(path);
  return svg;
}

export const navIcon = (name: IconName): SVGSVGElement => icon(name, "nav-icon");
