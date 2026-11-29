// Builds the site into dist/. With --dev it also serves it and rebuilds on changes.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import * as esbuild from "esbuild";

const dev = process.argv.includes("--dev");
const pages = [
  ["", "home", "stains"],
  ["commands", "commands", "Commands | stains"],
  ["servers", "servers", "Servers | stains"],
  ["status", "status", "Status | stains"],
  ["premium", "premium", "Premium | stains"],
];

await rm("dist", { recursive: true, force: true });
await mkdir("dist/assets", { recursive: true });
await cp("public", "dist", { recursive: true });

for (const [dir, id, title] of pages) {
  await mkdir(join("dist", dir), { recursive: true });
  await writeFile(
    join("dist", dir, "index.html"),
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="moderation and tools to run a versatile community.">
<meta name="theme-color" content="#0a0a0b">
<link rel="icon" href="/favicon.png">
<link rel="stylesheet" href="/assets/styles.css">
<script type="module" src="/assets/main.js"></script>
</head>
<body data-page="${id}">
<noscript>This site needs JavaScript.</noscript>
</body>
</html>
`,
  );
}

const options = {
  entryPoints: ["src/main.ts", "src/styles.css"],
  outdir: "dist/assets",
  bundle: true,
  format: "esm",
  target: "es2022",
  external: ["/fonts/*"],
  minify: !dev,
  sourcemap: dev,
  logLevel: "info",
};

if (!dev) {
  await esbuild.build(options);
} else {
  const ctx = await esbuild.context(options);
  await ctx.watch();

  // Set API_ORIGIN to your live site or local bot API, e.g. http://localhost:8080
  const apiOrigin = process.env.API_ORIGIN;
  const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".otf": "font/otf", ".png": "image/png" };

  createServer(async (req, res) => {
    const { pathname, search } = new URL(req.url, "http://localhost");
    try {
      if (pathname.startsWith("/api/")) {
        if (!apiOrigin) return void res.writeHead(503).end("Set API_ORIGIN to use the API in development.");
        const upstream = await fetch(new URL(pathname + search, apiOrigin));
        res.writeHead(upstream.status, { "content-type": upstream.headers.get("content-type") ?? "application/json" });
        return void res.end(Buffer.from(await upstream.arrayBuffer()));
      }
      let file = join("dist", normalize(pathname));
      if (!extname(file)) {
        if (!pathname.endsWith("/")) return void res.writeHead(301, { location: `${pathname}/${search}` }).end();
        file = join(file, "index.html");
      }
      const body = await readFile(file);
      res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(body);
    } catch {
      res.writeHead(pathname.startsWith("/api/") ? 502 : 404).end("Not available");
    }
  }).listen(5173, "127.0.0.1", () => console.log("http://localhost:5173"));
}
