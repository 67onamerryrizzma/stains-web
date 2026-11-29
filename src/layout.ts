import { BOT_NAME, CONTACT_EMAIL, INVITE_URL, PREMIUM_PERKS, SUPPORT_URL } from "./config";
import { fetchStatus } from "./lib/api";
import { h, link, optionalImage } from "./lib/dom";
import { icon as glyph, navIcon, type IconName } from "./lib/icons";

export type PageId = "home" | "commands" | "status" | "premium";

function navLink(href: string, label: string, icon: IconName): HTMLAnchorElement {
  const a = link(href, label);
  a.prepend(navIcon(icon));
  return a;
}

/** Uses public/logo.png if present, otherwise the bot's avatar from the status API. */
function brand(): HTMLElement {
  const a = h("a", { href: "/", class: "brand" }, BOT_NAME);
  const img = h("img", { alt: "", class: "logo" });
  img.addEventListener("error", () => {
    img.remove();
    fetchStatus()
      .then(({ avatar_url }) => {
        if (avatar_url) a.prepend(optionalImage(avatar_url, "logo round"));
      })
      .catch((err) => console.warn(err));
  });
  img.src = "/logo.png";
  a.prepend(img);
  return a;
}

export function renderHeader(current: PageId): HTMLElement {
  const items: [PageId, string, string, IconName][] = [
    ["commands", "Commands", "/commands/", "commands"],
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

  const header = h(
    "header",
    { class: "top" },
    // Put your logo at public/logo.png.
    brand(),
    nav,
    invite,
  );
  // The header turns into a floating bar once the page is scrolled.
  const update = () => header.classList.toggle("floating", scrollY > 24);
  addEventListener("scroll", update, { passive: true });
  update();
  return header;
}

export function renderToTop(): HTMLElement {
  const button = h("button", { type: "button", class: "to-top", "aria-label": "Back to top" });
  button.append(glyph("up"));
  button.addEventListener("click", () => scrollTo({ top: 0 }));
  const update = () => (button.hidden = scrollY < 500);
  addEventListener("scroll", update, { passive: true });
  update();
  return button;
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
