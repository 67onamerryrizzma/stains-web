import { BOT_NAME, CONTACT_EMAIL, INVITE_URL, PREMIUM_PERKS, SUPPORT_URL } from "./config";
import { h, link, optionalImage } from "./lib/dom";
import { navIcon, type IconName } from "./lib/icons";

export type PageId = "home" | "commands" | "servers" | "status" | "premium";

function navLink(href: string, label: string, icon: IconName): HTMLAnchorElement {
  const a = link(href, label);
  a.prepend(navIcon(icon));
  return a;
}

export function renderHeader(current: PageId): HTMLElement {
  const items: [PageId, string, string, IconName][] = [
    ["commands", "Commands", "/commands/", "commands"],
    ["servers", "Servers", "/servers/", "servers"],
    ["status", "Status", "/status/", "status"],
  ];
  if (PREMIUM_PERKS.length) items.push(["premium", "Premium", "/premium/", "premium"]);

  const nav = h("nav", { "aria-label": "Main" });
  for (const [id, label, href, icon] of items) {
    const a = navLink(href, label, icon);
    if (id === current) a.setAttribute("aria-current", "page");
    nav.append(a);
  }
  nav.append(navLink(SUPPORT_URL, "Support", "support"));

  const invite = navLink(INVITE_URL, "Invite", "invite");
  invite.className = "invite";

  return h(
    "header",
    { class: "top wrap" },
    // Put your logo at public/logo.png.
    h("a", { href: "/", class: "brand" }, optionalImage("/logo.png", "logo"), BOT_NAME),
    nav,
    invite,
  );
}

export function renderFooter(): HTMLElement {
  return h(
    "footer",
    { class: "wrap" },
    h("span", {}, `© ${new Date().getFullYear()} ${BOT_NAME}`),
    link(SUPPORT_URL, "Support server"),
    link(`mailto:${CONTACT_EMAIL}`, CONTACT_EMAIL),
  );
}
