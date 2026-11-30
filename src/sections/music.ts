/* A music player that plays each track's audio and shows its artwork and waveform. */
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
const SEEK_STEP = 5; // seconds, for arrow keys

// Placeholder shape shown until a track's real waveform has been analysed
// (or if it can't be, e.g. the file blocks cross-origin fetches).
const FALLBACK_HEIGHTS = Array.from({ length: BARS }, (_, i) =>
  Math.round(18 + Math.abs(Math.sin(i * 0.9) * 40 + Math.sin(i * 0.23) * 42)),
);

const peaksCache = new Map<string, number[]>();
let audioContext: AudioContext | undefined;

/** Reduces decoded audio to one loudness value (10-100) per bar. */
function computePeaks(buffer: AudioBuffer): number[] {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, c) => buffer.getChannelData(c));
  const size = Math.max(1, Math.floor(buffer.length / BARS));
  const stride = Math.max(1, Math.floor(size / 400));
  const levels: number[] = [];

  for (let i = 0; i < BARS; i++) {
    const start = i * size;
    const end = Math.min(buffer.length, start + size);
    let sum = 0;
    let count = 0;
    for (const data of channels) {
      for (let j = start; j < end; j += stride) {
        const v = data[j] ?? 0;
        sum += v * v;
        count++;
      }
    }
    levels.push(count ? Math.sqrt(sum / count) : 0);
  }

  const max = Math.max(...levels);
  if (max === 0) return FALLBACK_HEIGHTS;
  return levels.map((v) => Math.round(10 + 90 * Math.pow(v / max, 0.85)));
}

async function loadPeaks(src: string): Promise<number[] | undefined> {
  const cached = peaksCache.get(src);
  if (cached) return cached;
  try {
    const response = await fetch(src);
    if (!response.ok) return undefined;
    if (!audioContext) audioContext = new AudioContext();
    const buffer = await audioContext.decodeAudioData(await response.arrayBuffer());
    const peaks = computePeaks(buffer);
    peaksCache.set(src, peaks);
    return peaks;
  } catch {
    return undefined;
  }
}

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
  let dragging = false;

  const audio = new Audio();
  audio.preload = "metadata";

  const counter = h("p", { class: "counter" });
  const art = h("div", {});
  const artist = h("p", { class: "artist" });
  const title = h("h3", {});
  const bars = Array.from({ length: BARS }, () => {
    const bar = h("i", {});
    bar.style.transition = "height 0.35s ease";
    return bar;
  });
  const wave = h(
    "div",
    { class: "wave", role: "slider", tabindex: "0", "aria-label": "Seek", "aria-valuemin": "0", "aria-valuenow": "0", "aria-valuemax": "0" },
    ...bars,
  );
  wave.style.cursor = "pointer";
  wave.style.touchAction = "pan-y";
  wave.style.userSelect = "none";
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

  const setBars = (heights: number[]) => {
    bars.forEach((bar, i) => {
      bar.style.height = `${heights[i] ?? 10}%`;
    });
  };

  const progress = () => {
    const duration = audio.duration;
    const known = Number.isFinite(duration) && duration > 0;
    const ratio = known ? audio.currentTime / duration : 0;
    bars.forEach((bar, i) => bar.classList.toggle("on", i / BARS < ratio));
    passed.textContent = time(audio.currentTime);
    left.textContent = `-${time(known ? duration - audio.currentTime : 0)}`;
    wave.setAttribute("aria-valuemax", String(known ? Math.round(duration) : 0));
    wave.setAttribute("aria-valuenow", String(Math.round(audio.currentTime)));
    wave.setAttribute("aria-valuetext", `${time(audio.currentTime)} of ${time(known ? duration : 0)}`);
  };

  const setPlaying = (playing: boolean) => {
    play.replaceChildren(icon(playing ? "pause" : "play"));
    play.setAttribute("aria-label", playing ? "Pause" : "Play");
  };

  const begin = () => {
    audio.play().catch(() => setPlaying(false));
  };

  const seekToTime = (seconds: number) => {
    const duration = audio.duration;
    if (!Number.isFinite(duration) || duration <= 0) return;
    audio.currentTime = Math.min(duration, Math.max(0, seconds));
    progress();
  };

  const seekToPointer = (clientX: number) => {
    const rect = wave.getBoundingClientRect();
    if (rect.width === 0 || !Number.isFinite(audio.duration)) return;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    seekToTime(ratio * audio.duration);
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

    const cached = peaksCache.get(track.src);
    setBars(cached ?? FALLBACK_HEIGHTS);
    if (!cached) {
      void loadPeaks(track.src).then((peaks) => {
        if (peaks && TRACKS[current] === track) setBars(peaks);
      });
    }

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

  // Click or drag on the waveform to seek.
  wave.addEventListener("pointerdown", (e: PointerEvent) => {
    dragging = true;
    wave.setPointerCapture(e.pointerId);
    seekToPointer(e.clientX);
  });
  wave.addEventListener("pointermove", (e: PointerEvent) => {
    if (dragging) seekToPointer(e.clientX);
  });
  const release = (e: PointerEvent) => {
    dragging = false;
    if (wave.hasPointerCapture(e.pointerId)) wave.releasePointerCapture(e.pointerId);
  };
  wave.addEventListener("pointerup", release);
  wave.addEventListener("pointercancel", release);

  // Keyboard seeking for accessibility.
  wave.addEventListener("keydown", (e: KeyboardEvent) => {
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        seekToTime(audio.currentTime + SEEK_STEP);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        seekToTime(audio.currentTime - SEEK_STEP);
        break;
      case "Home":
        seekToTime(0);
        break;
      case "End":
        seekToTime(audio.duration);
        break;
      default:
        return;
    }
    e.preventDefault();
  });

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
          wave,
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
