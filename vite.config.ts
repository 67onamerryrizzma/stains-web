import { resolve } from "node:path";
import { defineConfig, loadEnv } from "vite";

const pages = {
  home: "index.html",
  commands: "commands/index.html",
  status: "status/index.html",
  premium: "premium/index.html",
  notFound: "404.html",
};

export default defineConfig(({ mode }) => {
  // API_ORIGIN comes from .env or the shell. It is only used by the local servers.
  const { API_ORIGIN } = loadEnv(mode, import.meta.dirname, "API_");

  return {
    appType: "mpa",
    server: {
      proxy: API_ORIGIN ? { "/api": { target: API_ORIGIN, changeOrigin: true } } : undefined,
    },
    build: {
      rolldownOptions: {
        input: Object.fromEntries(
          Object.entries(pages).map(([name, file]) => [name, resolve(import.meta.dirname, file)]),
        ),
      },
    },
  };
});
