/* A visual preview of the music player. It plays no audio. */
import { h, optionalImage } from "../lib/dom";
import { icon } from "../lib/icons";
import { sectionHead } from "./head";

type Track = {
  title: string;
  artist: string;
  src: string;
  cover: string;
};

const TRACKS: Track[] = [
  { title: "#getdrained #101", artist: "*67", src: "https://stains.bot/music/getdrained.mp3", cover: "https://stains.bot/music/covers/getdrained.jpg" },
  { title: "FATHER (feat. Travis Scott)", artist: "Kanye West", src: "https://stains.bot/music/FATHER.mp3", cover: "https://stains.bot/music/covers/FATHER.jpg" },
  { title: "RAGING WOLF", artist: "Sematary", src: "https://stains.bot/music/RAGING.mp3", cover: "https://stains.bot/music/covers/RAGING.jpg" },
  { title: "classified", artist: "selectkill", src: "https://stains.bot/music/classified.mp3", cover: "https://stains.bot/music/covers/classified.jpg" },
  { title: "its easier to talk to uu in my head, i like that version of you more instead", artist: "wifiskeleton", src: "https://stains.bot/music/easier.mp3", cover: "https://stains.bot/music/covers/easier.jpg" },
  { title: "drama (feat. luvbackpack)", artist: "osquinn", src: "https://stains.bot/music/drama.mp3", cover: "https://cdn.stains.rocks/stains-l41qc80fnb.jpg" },
];
const SERVICES: [string, string][] = [
  ["Tidal", "#f4f4f5"],
  ["Deezer", "#a238ff"],
  ["Spotify", "#1ed760"],
  ["YouTube", "#ff2a2a"],
  ["Apple Music", "#fa3d55"],
  ["SoundCloud", "#ff6a1a"],
];
const LENGTH = 80; // preview length in seconds
const BARS = 90;

const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function cover(src: string, className: string): HTMLElement {
  return h("span", { class: `cover ${className}` }, optionalImage(src, ""));
}

function control(label: string, name: Parameters<typeof icon>[0], className = ""): HTMLButtonElement {
  const b = h("button", { type: "button", class: `control ${className}`, "aria-label": label });
  b.append(icon(name));
  return b;
}

export function musicSection(): HTMLElement {
  let current = 0;
  let elapsed = 0;
  let timer: number | undefined;
  let shuffle = false;

  const counter = h("p", { class: "counter" });
  const art = h("div", {});
  const artist = h("p", { class: "artist" });
  const title = h("h3", {});
  const bars = Array.from({ length: BARS }, (_, i) => {
    const bar = h("i", {});
    bar.style.height = `${Math.round(18 + Math.abs(Math.sin(i * 0.9) * 40 + Math.sin(i * 0.23) * 42))}%`;
    return bar;
  });
  const passed = h("span", {});
  const left = h("span", {});

  const play = control("Play preview", "play", "play");
  const previous = control("Previous track", "previous");
  const next = control("Next track", "next");
  const mix = control("Shuffle", "shuffle");
  mix.setAttribute("aria-pressed", "false");

  const rows = TRACKS.map((t, i) => {
    const row = h(
      "button",
      { type: "button", class: "track" },
      cover(t.cover, "small"),
      h("span", {}, h("strong", {}, t.title), h("small", {}, t.artist)),
    );
    row.addEventListener("click", () => select(i));
    return row;
  });

  const progress = () => {
    bars.forEach((bar, i) => bar.classList.toggle("on", i / BARS < elapsed / LENGTH));
    passed.textContent = time(elapsed);
    left.textContent = `-${time(LENGTH - elapsed)}`;
  };

  const stop = () => {
    clearInterval(timer);
    timer = undefined;
    play.replaceChildren(icon("play"));
    play.setAttribute("aria-label", "Play preview");
  };

  const start = () => {
    play.replaceChildren(icon("pause"));
    play.setAttribute("aria-label", "Pause preview");
    timer = window.setInterval(() => {
      elapsed += 0.25;
      if (elapsed >= LENGTH) skip(1);
      else progress();
    }, 250);
  };

  function select(i: number): void {
    current = (i + TRACKS.length) % TRACKS.length;
    elapsed = 0;
    const track = TRACKS[current]!;
    counter.textContent = `${current + 1} of ${TRACKS.length}`;
    art.replaceChildren(cover(track.cover, "large"));
    artist.textContent = track.artist;
    title.textContent = track.title;
    rows.forEach((row, n) => row.setAttribute("aria-current", String(n === current)));
    progress();
  }

  function skip(step: number): void {
    const random = 1 + Math.floor(Math.random() * (TRACKS.length - 1));
    select(current + (shuffle ? random : step));
  }

  play.addEventListener("click", () => (timer === undefined ? start() : stop()));
  previous.addEventListener("click", () => skip(-1));
  next.addEventListener("click", () => skip(1));
  mix.addEventListener("click", () => {
    shuffle = !shuffle;
    mix.setAttribute("aria-pressed", String(shuffle));
  });
  select(0);

  return h(
    "section",
    { class: "wrap feature", id: "music" },
    sectionHead("Play Music", "Premium audio quality and commands for a superior music experience."),
    h(
      "div",
      { class: "music" },
      h(
        "div",
        { class: "player" },
        h(
          "div",
          { class: "now" },
          counter,
          h("div", { class: "now-track" }, art, h("div", {}, artist, title)),
          h("div", { class: "wave", "aria-hidden": "true" }, ...bars),
          h("div", { class: "times" }, passed, left),
        ),
        h("div", { class: "queue" }, h("p", {}, "Up next"), ...rows),
        h("div", { class: "controls" }, mix, h("div", {}, previous, play, next), h("span", { class: "silent" }, "Preview has no sound")),
      ),
      h(
        "ul",
        { class: "services", "aria-label": "Music services" },
        ...SERVICES.map(([name, color]) => {
          const mark = h("i", { "aria-hidden": "true" });
          mark.style.background = color;
          return h("li", {}, mark, name);
        }),
      ),
    ),
  );
}
