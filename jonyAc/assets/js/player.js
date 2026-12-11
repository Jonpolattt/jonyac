/* ===== Video pleyer =====
 * Darsda video bo‘lmasa (hozircha hammasida shunday) — brend posteri ko‘rinadi.
 * Video qo‘shish uchun data.js dagi darsga: video: { src: 'video.mp4' } yoki video: { youtube: 'ID' }
 */
const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];
const clock = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};

function mountPlayer(root, lesson) {
  if (lesson.video?.youtube) {
    root.innerHTML = `<div class="player is-embed"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(lesson.video.youtube)}?rel=0&modestbranding=1" title="${esc(lesson.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
    return;
  }
  const src = lesson.video?.src;
  const playerState = {
    playing: false,
    current: 0,
    duration: toSeconds(lesson.duration),
    volume: 1,
    muted: false,
    rate: 1,
    speedOpen: false,
    fullscreen: false,
    notice: false,
  };

  root.innerHTML = `
    <div class="player" tabindex="0" aria-label="Video: ${esc(lesson.title)}">
      ${
        src
          ? `<video src="${esc(src)}" playsinline></video>`
          : `<button class="player-poster" aria-label="Videoni ijro etish">
            <span class="poster-grid"></span>
            <span class="poster-brand">${LOGO}<span>Jony ac<span class="brand-period">.</span></span></span>
            <span class="poster-play">${icon("play", 22)}</span>
            <span class="poster-title">${esc(lesson.title)}</span>
            <span class="poster-note" role="status" hidden>${icon("info", 14)} Bu dars videosi tez orada qo‘shiladi</span>
          </button>`
      }
      <div class="player-controls">
        <button class="player-button" data-p="toggle"></button>
        <div class="player-seek">
          <span class="seek-time"></span>
          <div class="seek-track"><span></span></div>
          <input type="range" min="0" step="0.1" aria-label="Video vaqti" data-p="seek"${src ? "" : " disabled"}>
        </div>
        <span class="player-time"></span>
        <div class="player-volume">
          <button class="player-button" data-p="mute"></button>
          <input type="range" min="0" max="1" step="0.05" aria-label="Ovoz balandligi" data-p="volume">
        </div>
        <div class="player-speed">
          <button class="player-button" data-p="speed" aria-label="Tezlik"></button>
          <div class="speed-menu" role="menu" hidden>
            ${RATES.map((r) => `<button role="menuitemradio" data-rate="${r}">${r === 1 ? "Oddiy" : `${r}×`}</button>`).join("")}
          </div>
        </div>
        <button class="player-button" data-p="pip" aria-label="Kichik oynada ko‘rish"${src ? "" : " disabled"}>${icon("pip", 18)}</button>
        <button class="player-button" data-p="fullscreen"></button>
      </div>
    </div>`;

  const frame = $(".player", root);
  const video = $("video", root);
  const controls = {
    toggle: $('[data-p="toggle"]', root),
    seek: $('[data-p="seek"]', root),
    seekTime: $(".seek-time", root),
    seekFill: $(".seek-track > span", root),
    time: $(".player-time", root),
    mute: $('[data-p="mute"]', root),
    volume: $('[data-p="volume"]', root),
    speed: $('[data-p="speed"]', root),
    speedMenu: $(".speed-menu", root),
    full: $('[data-p="fullscreen"]', root),
    note: $(".poster-note", root),
  };

  function update() {
    const percent = playerState.duration ? (playerState.current / playerState.duration) * 100 : 0;
    frame.classList.toggle("is-playing", playerState.playing);
    controls.toggle.innerHTML = icon(playerState.playing ? "pause" : "play", 18);
    controls.toggle.setAttribute("aria-label", playerState.playing ? "Pauza" : "Ijro etish");
    controls.seekTime.style.left = `${percent}%`;
    controls.seekTime.textContent = clock(playerState.current);
    controls.seekFill.style.width = `${percent}%`;
    controls.seek.max = playerState.duration || 1;
    controls.seek.value = playerState.current;
    controls.time.textContent = `${clock(playerState.current)} / ${clock(playerState.duration)}`;
    controls.mute.innerHTML = icon(playerState.muted || playerState.volume === 0 ? "mute" : "volume", 18);
    controls.mute.setAttribute(
      "aria-label",
      playerState.muted ? "Ovozni yoqish" : "Ovozni o‘chirish",
    );
    controls.volume.value = playerState.muted ? 0 : playerState.volume;
    controls.speed.innerHTML =
      icon("gauge", 18) + (playerState.rate !== 1 ? `<small>${playerState.rate}×</small>` : "");
    controls.speed.setAttribute("aria-expanded", playerState.speedOpen);
    controls.speedMenu.hidden = !playerState.speedOpen;
    $$("[data-rate]", controls.speedMenu).forEach((b) => {
      const active = Number(b.dataset.rate) === playerState.rate;
      b.classList.toggle("active", active);
      b.setAttribute("aria-checked", active);
    });
    controls.full.innerHTML = icon(playerState.fullscreen ? "shrink" : "expand", 18);
    controls.full.setAttribute(
      "aria-label",
      playerState.fullscreen ? "To‘liq ekrandan chiqish" : "To‘liq ekran",
    );
    if (controls.note) controls.note.hidden = !playerState.notice;
    if (video) {
      video.muted = playerState.muted;
      video.playbackRate = playerState.rate;
    }
  }

  const toggle = () => {
    if (!video) {
      playerState.notice = true;
      update();
      return;
    }
    if (video.paused) video.play();
    else video.pause();
  };
  const seek = (value) => {
    if (video) video.currentTime = value;
    playerState.current = value;
    update();
  };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else frame.requestFullscreen?.();
  };

  $(".player-poster", root)?.addEventListener("click", toggle);
  controls.toggle.addEventListener("click", toggle);
  controls.seek.addEventListener("input", () => seek(Number(controls.seek.value)));
  controls.mute.addEventListener("click", () => {
    playerState.muted = !playerState.muted;
    update();
  });
  controls.volume.addEventListener("input", () => {
    playerState.volume = Number(controls.volume.value);
    playerState.muted = playerState.volume === 0;
    if (video) video.volume = playerState.volume;
    update();
  });
  controls.speed.addEventListener("click", () => {
    playerState.speedOpen = !playerState.speedOpen;
    update();
  });
  controls.speedMenu.addEventListener("click", (e) => {
    const b = e.target.closest("[data-rate]");
    if (!b) return;
    playerState.rate = Number(b.dataset.rate);
    playerState.speedOpen = false;
    update();
  });
  $('[data-p="pip"]', root).addEventListener("click", async () => {
    if (!video || !document.pictureInPictureEnabled) return;
    if (document.pictureInPictureElement) await document.exitPictureInPicture();
    else await video.requestPictureInPicture();
  });
  controls.full.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", () => {
    playerState.fullscreen = document.fullscreenElement === frame;
    update();
  });

  if (video) {
    video.addEventListener("click", toggle);
    video.addEventListener("play", () => {
      playerState.playing = true;
      update();
    });
    video.addEventListener("pause", () => {
      playerState.playing = false;
      update();
    });
    video.addEventListener("timeupdate", () => {
      playerState.current = video.currentTime;
      update();
    });
    video.addEventListener("loadedmetadata", () => {
      playerState.duration = video.duration || toSeconds(lesson.duration);
      video.volume = playerState.volume;
      update();
    });
  }

  // Klaviatura: probel/k — ijro, ←/→ — 5 soniya, f — to‘liq ekran, m — ovoz
  frame.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    if (e.key === " " || e.key === "k") {
      e.preventDefault();
      toggle();
    } else if (e.key === "ArrowRight")
      seek(Math.min(playerState.duration, playerState.current + 5));
    else if (e.key === "ArrowLeft") seek(Math.max(0, playerState.current - 5));
    else if (e.key === "f") toggleFullscreen();
    else if (e.key === "m") {
      playerState.muted = !playerState.muted;
      update();
    }
  });
  update();
}

