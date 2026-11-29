# stains website

TypeScript with no UI framework, built with Vite into static files.
Needs Node.js 20.19+ or 22.12+.

    npm install
    npm run dev       # http://localhost:5173
    npm run build     # type check, then output in dist/
    npm run preview   # serve the built site locally

To load API data locally, copy `.env.example` to `.env`, set `API_ORIGIN` to your
live site or bot API, then restart the dev server.

Each page has its own HTML file. To add a page, create its HTML file and add it to
`input` in `vite.config.ts`.

## Deploying
Serve `dist/` at the root of your domain. `/api/commands`, `/api/status` and
`/api/servers` must be on the same domain (reverse proxy them to your bot).
`API_ORIGIN` only applies to the local dev and preview servers.

## Your images
Add these to `public/`. The site works without them and shows them once added.
- `mascot.png`: the character art, ideally with a transparent background
- `logo.png`: the small logo next to the name
- `favicon.png`: the browser tab icon
- `music/1.jpg` to `music/6.jpg`: covers for the music preview

The music and giveaway sections are in `src/sections/`. They are illustrations:
the player has no audio, and the giveaway values are examples.

The headline and intro text are in `src/pages/home.ts`. "Purchase" opens the
support server until `PREMIUM_PERKS` has entries, then the Premium page.

### Vercel
`vercel.json` makes Vercel run the build and publish `dist/`. Without it, a project
set to "Other" publishes `public/`, which has no home page, so you get a 404.
If this folder is inside a bigger repository, set it as the project's Root Directory.

The `/api/...` paths also need to work on Vercel. If your API runs on another server,
add this to `vercel.json`, using your API's address (not the website's own):

    "rewrites": [{ "source": "/api/:path*", "destination": "https://your-api.example/api/:path*" }]

Because `trailingSlash` is on, check that the API paths still respond after deploying.

## Settings
Edit `src/config.ts`.
- The Premium link appears when `PREMIUM_PERKS` has entries.
- The "Powering X users across Y servers" line uses `STATS`, or `/api/status` while
  `STATS` is null. `TESTIMONIALS` are hidden while empty.
- If `SHOWCASE_SERVERS` is empty, the home page uses `/api/servers` under the hero. It shows the
  12 largest, so only return servers that agreed to be listed.
- Page titles and the meta description are in each page's HTML file.

## API formats
These are assumptions. Adjust `src/lib/api.ts` if yours differ.

`/api/commands`: a list, `{ "commands": [...] }`, or an object keyed by group.

    { "name": "example", "group": "General", "description": "...", "usage": "<arg>", "aliases": [] }

`/api/status` (latency in milliseconds, uptime in seconds or as text)

    { "online": true, "latency": 42, "uptime": 3600, "servers": 1, "users": 1,
      "shards": [{ "id": 0, "online": true, "latency": 42, "servers": 1 }] }

`/api/servers`: a list or `{ "servers": [...] }`

    { "name": "...", "iconUrl": "https://...", "members": 1 }
