/* A music player that plays each track's audio and shows its artwork. */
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
const BARS = 90;

const time = (s: number) => {
  const safe = Number.isFinite(s) && s > 0 ? s : 0;
  return `${Math.floor(safe / 60)}:${String(Math.floor(safe % 60)).padStart(2, "0")}`;
};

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
  let shuffle = false;

  const audio = new Audio();
  audio.preload = "metadata";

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

  const play = control("Play", "play", "play");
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
    row.addEventListener("click", () => select(i, true));
    return row;
  });

  const progress = () => {
    const duration = audio.duration;
    const ratio = Number.isFinite(duration) && duration > 0 ? audio.currentTime / duration : 0;
    bars.forEach((bar, i) => bar.classList.toggle("on", i / BARS < ratio));
    passed.textContent = time(audio.currentTime);
    left.textContent = `-${time(Number.isFinite(duration) ? duration - audio.currentTime : 0)}`;
  };

  const setPlaying = (playing: boolean) => {
    play.replaceChildren(icon(playing ? "pause" : "play"));
    play.setAttribute("aria-label", playing ? "Pause" : "Play");
  };

  const begin = () => {
    audio.play().catch(() => setPlaying(false));
  };

  // `shouldPlay` defaults to keeping whatever state the player is in now.
  function select(i: number, shouldPlay = !audio.paused): void {
    current = (i + TRACKS.length) % TRACKS.length;
    const track = TRACKS[current]!;
    audio.src = track.src;
    audio.currentTime = 0;
    counter.textContent = `${current + 1} of ${TRACKS.length}`;
    art.replaceChildren(cover(track.cover, "large"));
    artist.textContent = track.artist;
    title.textContent = track.title;
    rows.forEach((row, n) => row.setAttribute("aria-current", String(n === current)));
    progress();
    if (shouldPlay) begin();
    else setPlaying(false);
  }

  function skip(step: number, shouldPlay?: boolean): void {
    const random = 1 + Math.floor(Math.random() * (TRACKS.length - 1));
    select(current + (shuffle ? random : step), shouldPlay);
  }

  audio.addEventListener("timeupdate", progress);
  audio.addEventListener("loadedmetadata", progress);
  audio.addEventListener("durationchange", progress);
  audio.addEventListener("play", () => setPlaying(true));
  audio.addEventListener("pause", () => setPlaying(false));
  audio.addEventListener("error", () => setPlaying(false));
  audio.addEventListener("ended", () => skip(1, true));

  play.addEventListener("click", () => (audio.paused ? begin() : audio.pause()));
  previous.addEventListener("click", () => skip(-1));
  next.addEventListener("click", () => skip(1));
  mix.addEventListener("click", () => {
    shuffle = !shuffle;
    mix.setAttribute("aria-pressed", String(shuffle));
  });
  select(0, false);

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
        h("div", { class: "controls" }, mix, h("div", {}, previous, play, next), h("span", { class: "silent" })),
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
