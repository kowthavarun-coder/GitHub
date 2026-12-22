/**
 * ============================================================================
 * Module 3 & 6: State-Driven Vanilla JS Architecture + Web Audio Synthesizer
 * ============================================================================
 */

// 1. Structured Track & Playlist Catalog (Simulating JSON from a REST API)
const TRACKS = [
  {
    id: "t1",
    title: "Async Await Midnight",
    artist: "Event Loop Collective",
    album: "Non-Blocking I/O",
    playlist: "Deep Focus",
    duration: 145,
    freq: 220.0, // A3
    gradient: "linear-gradient(135deg, #1db954, #191414)"
  },
  {
    id: "t2",
    title: "CSS Grid Symphony",
    artist: "Flexbox & The Tokens",
    album: "Two-Dimensional",
    playlist: "Frontend Flow",
    duration: 182,
    freq: 261.63, // C4
    gradient: "linear-gradient(135deg, #3b82f6, #1e1b4b)"
  },
  {
    id: "t3",
    title: "Virtual DOM Reconciliation",
    artist: "Hooks & State",
    album: "Declarative UI",
    playlist: "Deep Focus",
    duration: 164,
    freq: 293.66, // D4
    gradient: "linear-gradient(135deg, #8b5cf6, #311042)"
  },
  {
    id: "t4",
    title: "Zero Trust Browser",
    artist: "OWASP Defenders",
    album: "Sanitized Inputs",
    playlist: "Cyber Synth",
    duration: 198,
    freq: 329.63, // E4
    gradient: "linear-gradient(135deg, #ec4899, #4c0519)"
  },
  {
    id: "t5",
    title: "Dependency Injection Blues",
    artist: "Angular CLI",
    album: "Opinionated Architecture",
    playlist: "Frontend Flow",
    duration: 155,
    freq: 392.0, // G4
    gradient: "linear-gradient(135deg, #f59e0b, #451a03)"
  },
  {
    id: "t6",
    title: "Git Rebase Interactive",
    artist: "Clean Commit History",
    album: "Main Branch",
    playlist: "Cyber Synth",
    duration: 171,
    freq: 440.0, // A4
    gradient: "linear-gradient(135deg, #10b981, #064e3b)"
  }
];

const PLAYLISTS = [
  { name: "All Songs", subtitle: "Complete Catalog", gradient: "linear-gradient(135deg, #1db954, #0f172a)" },
  { name: "Deep Focus", subtitle: "Playlist • Coding & Architecture", gradient: "linear-gradient(135deg, #6366f1, #1e1b4b)" },
  { name: "Frontend Flow", subtitle: "Playlist • UI & Design Systems", gradient: "linear-gradient(135deg, #0ea5e9, #082f49)" },
  { name: "Cyber Synth", subtitle: "Playlist • Security & DevOps", gradient: "linear-gradient(135deg, #f43f5e, #4c0519)" }
];

// 2. Centralized Application State
const state = {
  currentTrackIndex: 0,
  isPlaying: false,
  isShuffle: false,
  currentTime: 0,
  volume: 0.7,
  isMuted: false,
  activePlaylist: "All Songs",
  onlyLiked: false,
  searchQuery: "",
  likedIds: new Set(["t1", "t3"])
};

// 3. Lightweight Web Audio Synthesizer (Produces real audio without external MP3s)
class AmbientSynthEngine {
  constructor() {
    this.ctx = null;
    this.osc = null;
    this.gain = null;
  }

  start(frequency, volume) {
    this.stop();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!this.ctx) this.ctx = new AudioCtx();
    if (this.ctx.state === "suspended") this.ctx.resume();

    this.osc = this.ctx.createOscillator();
    this.gain = this.ctx.createGain();

    this.osc.type = "triangle";
    this.osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);

    // Keep synth gentle on the ears
    this.gain.gain.setValueAtTime(volume * 0.12, this.ctx.currentTime);

    this.osc.connect(this.gain);
    this.gain.connect(this.ctx.destination);
    this.osc.start();
  }

  setVolume(volume) {
    if (this.gain && this.ctx) {
      this.gain.gain.setValueAtTime(volume * 0.12, this.ctx.currentTime);
    }
  }

  stop() {
    if (this.osc) {
      try {
        this.osc.stop();
        this.osc.disconnect();
      } catch (_) {
        // Ignore already-stopped oscillator
      }
      this.osc = null;
    }
  }
}

const audioEngine = new AmbientSynthEngine();
let playbackTimer = null;

// 4. DOM References
const dom = {
  playlistSidebarList: document.getElementById("playlist-sidebar-list"),
  quickPicksGrid: document.getElementById("quick-picks-grid"),
  trackList: document.getElementById("track-list"),
  sectionTitle: document.getElementById("section-title"),
  trackCount: document.getElementById("track-count"),
  searchInput: document.getElementById("search-input"),
  likedFilterBtn: document.getElementById("liked-filter-btn"),
  greetingHeading: document.getElementById("greeting-heading"),
  // Player controls
  playerCover: document.getElementById("player-cover"),
  playerTitle: document.getElementById("player-title"),
  playerArtist: document.getElementById("player-artist"),
  likeCurrentBtn: document.getElementById("like-current-btn"),
  shuffleBtn: document.getElementById("shuffle-btn"),
  prevBtn: document.getElementById("prev-btn"),
  playPauseBtn: document.getElementById("play-pause-btn"),
  nextBtn: document.getElementById("next-btn"),
  progressSlider: document.getElementById("progress-slider"),
  currentTimeEl: document.getElementById("current-time"),
  totalTimeEl: document.getElementById("total-time"),
  muteBtn: document.getElementById("mute-btn"),
  volumeSlider: document.getElementById("volume-slider")
};

// 5. Helper Utilities
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function getFilteredTracks() {
  return TRACKS.filter((track) => {
    const matchesPlaylist =
      state.activePlaylist === "All Songs" || track.playlist === state.activePlaylist;
    const matchesLiked = !state.onlyLiked || state.likedIds.has(track.id);
    const query = state.searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      track.title.toLowerCase().includes(query) ||
      track.artist.toLowerCase().includes(query) ||
      track.album.toLowerCase().includes(query);

    return matchesPlaylist && matchesLiked && matchesSearch;
  });
}

function setGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) dom.greetingHeading.textContent = "Good morning";
  else if (hour < 18) dom.greetingHeading.textContent = "Good afternoon";
  else dom.greetingHeading.textContent = "Good evening";
}

// 6. Render Functions (Module 6: Safe DOM creation without raw innerHTML XSS risks)
function renderSidebarPlaylists() {
  dom.playlistSidebarList.replaceChildren();

  PLAYLISTS.forEach((pl) => {
    const li = document.createElement("li");
    li.className = `playlist-item ${state.activePlaylist === pl.name && !state.onlyLiked ? "active" : ""}`;
    li.dataset.playlist = pl.name;

    const thumb = document.createElement("div");
    thumb.className = "playlist-thumb";
    thumb.style.background = pl.gradient;

    const info = document.createElement("div");
    info.className = "playlist-info";

    const title = document.createElement("strong");
    title.textContent = pl.name;

    const sub = document.createElement("span");
    sub.textContent = pl.subtitle;

    info.append(title, sub);
    li.append(thumb, info);
    dom.playlistSidebarList.appendChild(li);
  });
}

function renderQuickPicks() {
  dom.quickPicksGrid.replaceChildren();

  PLAYLISTS.forEach((pl) => {
    const card = document.createElement("div");
    card.className = "quick-card";
    card.dataset.playlist = pl.name;
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");

    const art = document.createElement("div");
    art.className = "quick-card-art";
    art.style.background = pl.gradient;

    const title = document.createElement("span");
    title.className = "quick-card-title";
    title.textContent = pl.name;

    card.append(art, title);
    dom.quickPicksGrid.appendChild(card);
  });
}

function renderTrackList() {
  const filtered = getFilteredTracks();
  const currentTrack = TRACKS[state.currentTrackIndex];

  dom.sectionTitle.textContent = state.onlyLiked
    ? "Liked Songs"
    : state.activePlaylist;
  dom.trackCount.textContent = `${filtered.length} ${filtered.length === 1 ? "song" : "songs"}`;

  dom.trackList.replaceChildren();

  if (filtered.length === 0) {
    const empty = document.createElement("li");
    empty.className = "muted-text";
    empty.style.padding = "24px 12px";
    empty.textContent = "No tracks match your current filter.";
    dom.trackList.appendChild(empty);
    return;
  }

  filtered.forEach((track, idx) => {
    const isCurrent = currentTrack && currentTrack.id === track.id;

    const li = document.createElement("li");
    li.className = `track-row ${isCurrent ? "playing" : ""}`;
    li.dataset.trackId = track.id;
    li.setAttribute("tabindex", "0");

    const indexEl = document.createElement("span");
    indexEl.className = "track-index";
    indexEl.textContent = isCurrent && state.isPlaying ? "▶" : String(idx + 1);

    const mainInfo = document.createElement("div");
    mainInfo.className = "track-main-info";

    const miniArt = document.createElement("div");
    miniArt.className = "track-mini-art";
    miniArt.style.background = track.gradient;

    const textWrap = document.createElement("div");
    textWrap.className = "track-text";

    const nameEl = document.createElement("div");
    nameEl.className = "track-name";
    nameEl.textContent = track.title;

    const artistEl = document.createElement("div");
    artistEl.className = "track-sub";
    artistEl.textContent = track.artist;

    textWrap.append(nameEl, artistEl);
    mainInfo.append(miniArt, textWrap);

    const albumEl = document.createElement("span");
    albumEl.className = "track-album hide-mobile";
    albumEl.textContent = track.album;

    const durationEl = document.createElement("span");
    durationEl.className = "track-duration align-right";
    durationEl.textContent = formatTime(track.duration);

    li.append(indexEl, mainInfo, albumEl, durationEl);
    dom.trackList.appendChild(li);
  });
}

function renderPlayerBar() {
  const track = TRACKS[state.currentTrackIndex];
  if (!track) return;

  dom.playerCover.style.background = track.gradient;
  dom.playerTitle.textContent = track.title;
  dom.playerArtist.textContent = track.artist;

  const isLiked = state.likedIds.has(track.id);
  dom.likeCurrentBtn.setAttribute("aria-pressed", String(isLiked));
  dom.likeCurrentBtn.textContent = isLiked ? "♥" : "♡";

  dom.playPauseBtn.textContent = state.isPlaying ? "⏸" : "▶";
  dom.playPauseBtn.setAttribute("aria-label", state.isPlaying ? "Pause" : "Play");
  dom.shuffleBtn.setAttribute("aria-pressed", String(state.isShuffle));

  dom.progressSlider.max = String(track.duration);
  dom.progressSlider.value = String(state.currentTime);
  dom.currentTimeEl.textContent = formatTime(state.currentTime);
  dom.totalTimeEl.textContent = formatTime(track.duration);

  dom.muteBtn.textContent = state.isMuted || state.volume === 0 ? "🔇" : "🔊";
}

function renderAll() {
  renderSidebarPlaylists();
  renderTrackList();
  renderPlayerBar();
}

// 7. Playback Actions
function startPlayback() {
  const track = TRACKS[state.currentTrackIndex];
  state.isPlaying = true;
  const effectiveVolume = state.isMuted ? 0 : state.volume;
  audioEngine.start(track.freq, effectiveVolume);

  clearInterval(playbackTimer);
  playbackTimer = setInterval(() => {
    if (state.currentTime < track.duration) {
      state.currentTime += 1;
      renderPlayerBar();
    } else {
      playNextTrack();
    }
  }, 1000);

  renderAll();
}

function pausePlayback() {
  state.isPlaying = false;
  audioEngine.stop();
  clearInterval(playbackTimer);
  renderAll();
}

function togglePlayPause() {
  if (state.isPlaying) pausePlayback();
  else startPlayback();
}

function selectTrackById(trackId) {
  const idx = TRACKS.findIndex((t) => t.id === trackId);
  if (idx === -1) return;
  state.currentTrackIndex = idx;
  state.currentTime = 0;
  startPlayback();
}

function playNextTrack() {
  if (state.isShuffle) {
    state.currentTrackIndex = Math.floor(Math.random() * TRACKS.length);
  } else {
    state.currentTrackIndex = (state.currentTrackIndex + 1) % TRACKS.length;
  }
  state.currentTime = 0;
  startPlayback();
}

function playPrevTrack() {
  if (state.currentTime > 3) {
    state.currentTime = 0;
    renderPlayerBar();
    return;
  }
  state.currentTrackIndex =
    (state.currentTrackIndex - 1 + TRACKS.length) % TRACKS.length;
  state.currentTime = 0;
  startPlayback();
}

// 8. Event Listeners (Module 3: Event Delegation & Keyboard Accessibility)
dom.trackList.addEventListener("click", (e) => {
  const row = e.target.closest(".track-row");
  if (row && row.dataset.trackId) {
    selectTrackById(row.dataset.trackId);
  }
});

dom.playlistSidebarList.addEventListener("click", (e) => {
  const item = e.target.closest(".playlist-item");
  if (!item) return;
  state.activePlaylist = item.dataset.playlist;
  state.onlyLiked = false;
  dom.likedFilterBtn.setAttribute("aria-pressed", "false");
  renderAll();
});

dom.quickPicksGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".quick-card");
  if (!card) return;
  state.activePlaylist = card.dataset.playlist;
  state.onlyLiked = false;
  dom.likedFilterBtn.setAttribute("aria-pressed", "false");
  renderAll();
});

dom.likedFilterBtn.addEventListener("click", () => {
  state.onlyLiked = !state.onlyLiked;
  dom.likedFilterBtn.setAttribute("aria-pressed", String(state.onlyLiked));
  renderAll();
});

dom.searchInput.addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  renderTrackList();
});

dom.playPauseBtn.addEventListener("click", togglePlayPause);
dom.nextBtn.addEventListener("click", playNextTrack);
dom.prevBtn.addEventListener("click", playPrevTrack);

dom.shuffleBtn.addEventListener("click", () => {
  state.isShuffle = !state.isShuffle;
  renderPlayerBar();
});

dom.likeCurrentBtn.addEventListener("click", () => {
  const currentId = TRACKS[state.currentTrackIndex].id;
  if (state.likedIds.has(currentId)) state.likedIds.delete(currentId);
  else state.likedIds.add(currentId);
  renderAll();
});

dom.progressSlider.addEventListener("input", (e) => {
  state.currentTime = Number(e.target.value);
  renderPlayerBar();
});

dom.volumeSlider.addEventListener("input", (e) => {
  state.volume = Number(e.target.value);
  state.isMuted = state.volume === 0;
  audioEngine.setVolume(state.volume);
  renderPlayerBar();
});

dom.muteBtn.addEventListener("click", () => {
  state.isMuted = !state.isMuted;
  audioEngine.setVolume(state.isMuted ? 0 : state.volume);
  renderPlayerBar();
});

// Keyboard shortcut: Spacebar toggles playback when not typing in search
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && document.activeElement !== dom.searchInput) {
    e.preventDefault();
    togglePlayPause();
  }
});

// 9. Initialize App
setGreeting();
renderQuickPicks();
renderAll();