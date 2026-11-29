import { renderFooter, renderHeader, type PageId } from "./layout";
import { renderCommands } from "./pages/commands";
import { renderHome } from "./pages/home";
import { renderServers } from "./pages/servers";
import { renderPremium } from "./pages/premium";
import { renderStatus } from "./pages/status";

const pages: Record<PageId, (main: HTMLElement) => void> = {
  home: renderHome,
  commands: renderCommands,
  servers: renderServers,
  status: renderStatus,
  premium: renderPremium,
};

const page = (document.body.dataset.page ?? "home") as PageId;
const main = document.createElement("main");
main.id = "main";
document.body.append(renderHeader(page), main, renderFooter());
pages[page](main);
