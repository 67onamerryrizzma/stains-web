# stains website

TypeScript with no UI framework. esbuild bundles it into static files.

    npm install
    API_ORIGIN=https://your-api.example npm run dev   # http://localhost:5173
    npm run build                                     # output in dist/

(On Windows PowerShell: `$env:API_ORIGIN="https://your-api.example"; npm run dev`)

## Deploying
Serve `dist/` at the root of your domain. `/api/commands`, `/api/status` and
`/api/servers` must be on the same domain (reverse proxy them to your bot).
`API_ORIGIN` only applies to the dev server.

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

## Settings
Edit `src/config.ts`.
- The Premium link appears when `PREMIUM_PERKS` has entries.
- The "Powering X users across Y servers" line uses `STATS`, or `/api/status` while
  `STATS` is null. `TESTIMONIALS` are hidden while empty.
- If `SHOWCASE_SERVERS` is empty, the home page uses `/api/servers` under the hero. It shows the
  12 largest, so only return servers that agreed to be listed.
- Page titles and the meta description are in `scripts/build.mjs`.

## API formats
These are assumptions. Adjust `src/lib/api.ts` if yours differ.

`/api/commands`: a list, `{ "commands": [...] }`, or an object keyed by group.

    { "name": "example", "group": "General", "description": "...", "usage": "<arg>", "aliases": [] }

`/api/status` (latency in milliseconds, uptime in seconds or as text)

    { "online": true, "latency": 42, "uptime": 3600, "servers": 1, "users": 1,
      "shards": [{ "id": 0, "online": true, "latency": 42, "servers": 1 }] }

`/api/servers`: a list or `{ "servers": [...] }`

    { "name": "...", "iconUrl": "https://...", "members": 1 }
