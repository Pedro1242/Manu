const bgMusic = document.getElementById('bgMusic');
const audioToggle = document.getElementById('audioToggle');
const audioTrackLabel = document.getElementById('audioTrackLabel');
const audioNextBtn = document.getElementById('audioNextBtn');
const indexAudioPill = document.getElementById('indexAudioPill');
const envelopeEl = document.getElementById('envelope');

const TRACK_PRETTY_NAMES = {
  'intro-jjk.mp3': 'Gojo OST • I',
  'intro2-jjk.mp3': 'Gojo OST • II',
  'gojo-theme3.mp3': 'Gojo OST • III',
  'gojo-theme4.mp3': 'Gojo OST • IV',
  'thor-theme.mp3': 'Asgard OST • I',
  'thor-theme2.mp3': 'Asgard OST • II',
  'tsukishima-theme.mp3': "I'm a Believer • Haikyuu!!",
  'tsukishima-theme2.mp3': 'Fly High!! • Haikyuu!!',
  'tsukishima-theme3.mp3': 'Karasuno OST • III'
};

function formatTrackLabel(src) {
  const file = String(src || '').split('/').pop().split('?')[0].toLowerCase();
  if (!file) return '♫ Banda sonora';
  if (TRACK_PRETTY_NAMES[file]) return `♫ ${TRACK_PRETTY_NAMES[file]}`;
  const clean = file
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return `♫ ${clean}`;
}

function updateTrackPillUI() {
  const activeSrc = playlist[currentTrack] || bgMusic.getAttribute('src') || '';
  if (audioTrackLabel) {
    audioTrackLabel.textContent = formatTrackLabel(activeSrc);
  }
  if (audioNextBtn) {
    audioNextBtn.style.display = playlist.length > 1 ? 'inline-flex' : 'none';
  }
  if (indexAudioPill) {
    indexAudioPill.classList.toggle('is-playing', isPlaying);
  }
}

let playlist = [
  'assets/audio/intro-jjk.mp3',
  'assets/audio/intro2-jjk.mp3'
];
const DEFAULT_FALLBACK_TRACK = 'assets/audio/intro-jjk.mp3';

let currentTrack = 0;
let isPlaying = false;
let userPaused = false;
let playlistConfigured = false;
let pendingAutoPlay = false;
let consecutiveErrors = 0;
const TARGET_VOLUME = 0.8;
const LAST_TRACK_KEY = 'manu_last_index_track_map_v1';

function pickRandomStartTrack(tracks) {
  if (!Array.isArray(tracks) || tracks.length <= 1) return 0;
  const key = tracks.join('|');
  let lastIdx = -1;
  try {
    const map = JSON.parse(localStorage.getItem(LAST_TRACK_KEY) || '{}');
    if (typeof map[key] === 'number') lastIdx = map[key];
  } catch {}

  const candidates = tracks
    .map((_, i) => i)
    .filter((i) => i !== lastIdx);
  const pool = candidates.length > 0 ? candidates : tracks.map((_, i) => i);
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  try {
    const map = JSON.parse(localStorage.getItem(LAST_TRACK_KEY) || '{}');
    map[key] = chosen;
    localStorage.setItem(LAST_TRACK_KEY, JSON.stringify(map));
  } catch {}

  return chosen;
}

function isAuthLocked() {
  if (document.documentElement.classList.contains('auth-locked')) return true;
  const portal = document.getElementById('manuAuthPortal');
  return Boolean(portal && !portal.classList.contains('auth-is-modal'));
}

let activeFadeInterval = null;

function fadeInAudio() {
  if (activeFadeInterval) {
    clearInterval(activeFadeInterval);
    activeFadeInterval = null;
  }
  bgMusic.volume = 0.45;
  activeFadeInterval = setInterval(() => {
    if (bgMusic.paused) {
      clearInterval(activeFadeInterval);
      activeFadeInterval = null;
      return;
    }
    if (bgMusic.volume < TARGET_VOLUME - 0.05) {
      bgMusic.volume = Math.min(TARGET_VOLUME, bgMusic.volume + 0.05);
    } else {
      bgMusic.volume = TARGET_VOLUME;
      clearInterval(activeFadeInterval);
      activeFadeInterval = null;
    }
  }, 100);
}

function updateAudioUI(playing) {
  isPlaying = playing;
  audioToggle.classList.toggle('playing', playing);
  updateTrackPillUI();
}

function startMusic(e) {
  if (isAuthLocked()) return;
  if (e && e.target && e.target.closest && e.target.closest('#manuAuthPortal, #audioNextBtn')) return;
  if (e && audioToggle.contains(e.target)) return;
  if (isPlaying || userPaused) return;

  // Esperar a que js/index-themes.js defina el personaje activo antes de reproducir
  if (!playlistConfigured) {
    pendingAutoPlay = true;
    return;
  }

  if (!bgMusic.getAttribute('src')) {
    bgMusic.src = playlist[currentTrack] || DEFAULT_FALLBACK_TRACK;
  }

  bgMusic.play()
    .then(() => {
      pendingAutoPlay = false;
      fadeInAudio();
      updateAudioUI(true);
      removeUnlockListeners();
    })
    .catch(() => {
      updateAudioUI(false);
    });
}

function removeUnlockListeners() {
  document.removeEventListener('click', startMusic);
  document.removeEventListener('keydown', startMusic);
}

// Al terminar una pista, cambia automáticamente a la siguiente del personaje activo
bgMusic.addEventListener('ended', () => {
  if (userPaused || isAuthLocked()) return;

  currentTrack = (currentTrack + 1) % playlist.length;
  bgMusic.src = playlist[currentTrack];
  bgMusic.volume = TARGET_VOLUME;
  updateTrackPillUI();

  bgMusic.play()
    .then(() => updateAudioUI(true))
    .catch((err) => console.error('Error al cambiar de intro:', err));
});

// Si falta alguno de los archivos MP3, avisa y hace fallback suave sin romper el audio
bgMusic.addEventListener('error', () => {
  if (isAuthLocked() || !bgMusic.getAttribute('src')) return;
  const failed = playlist[currentTrack];
  console.warn('No se encontró la pista:', failed);
  consecutiveErrors += 1;
  if (playlist.length > 1 && consecutiveErrors < playlist.length) {
    currentTrack = (currentTrack + 1) % playlist.length;
    bgMusic.src = playlist[currentTrack];
    updateTrackPillUI();
    if (!userPaused) bgMusic.play().catch(() => {});
  } else if (failed !== DEFAULT_FALLBACK_TRACK) {
    playlist = [DEFAULT_FALLBACK_TRACK];
    currentTrack = 0;
    consecutiveErrors = 0;
    bgMusic.src = DEFAULT_FALLBACK_TRACK;
    updateTrackPillUI();
    if (!userPaused) bgMusic.play().catch(() => {});
  } else {
    audioToggle.style.borderColor = '#f43f5e';
    audioToggle.title = 'No se encontró assets/audio/intro-jjk.mp3';
  }
});

bgMusic.addEventListener('playing', () => {
  consecutiveErrors = 0;
});

// Permite que js/index-themes.js cambie la banda sonora según el personaje activo
window.setIndexPlaylist = function (newTracks, switchNow = false) {
  if (!Array.isArray(newTracks) || newTracks.length === 0) return;
  const incomingKey = newTracks.join('|');
  const currentKey = playlist.join('|');
  const currentSrcAttr = bgMusic.getAttribute('src') || '';
  const samePlaylistLoaded = playlistConfigured && currentKey === incomingKey && Boolean(currentSrcAttr);

  if (samePlaylistLoaded && !switchNow) {
    return;
  }

  playlist = [...newTracks];
  currentTrack = pickRandomStartTrack(playlist);
  consecutiveErrors = 0;
  playlistConfigured = true;
  updateTrackPillUI();

  if (isAuthLocked()) {
    bgMusic.pause();
    updateAudioUI(false);
    return;
  }

  const shouldPlay = isPlaying || switchNow || pendingAutoPlay;
  bgMusic.src = playlist[currentTrack] || DEFAULT_FALLBACK_TRACK;
  bgMusic.load();
  updateTrackPillUI();
  if (shouldPlay && !userPaused) {
    bgMusic.play()
      .then(() => {
        pendingAutoPlay = false;
        fadeInAudio();
        updateAudioUI(true);
        removeUnlockListeners();
      })
      .catch(() => updateAudioUI(false));
  }
};

window.nextIndexTrack = function () {
  if (isAuthLocked() || playlist.length <= 1) return;
  userPaused = false;
  currentTrack = (currentTrack + 1) % playlist.length;
  try {
    const key = playlist.join('|');
    const map = JSON.parse(localStorage.getItem(LAST_TRACK_KEY) || '{}');
    map[key] = currentTrack;
    localStorage.setItem(LAST_TRACK_KEY, JSON.stringify(map));
  } catch {}
  bgMusic.src = playlist[currentTrack];
  bgMusic.load();
  updateTrackPillUI();
  bgMusic.play()
    .then(() => {
      bgMusic.volume = TARGET_VOLUME;
      updateAudioUI(true);
      removeUnlockListeners();
    })
    .catch(() => updateAudioUI(false));
};

if (audioNextBtn) {
  audioNextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    window.nextIndexTrack();
  });
}

// Intento automático al cargar + respaldo en el primer clic (nunca mientras esté el Login activo)
window.addEventListener('DOMContentLoaded', () => startMusic());
document.addEventListener('click', startMusic);
document.addEventListener('keydown', startMusic);

if (envelopeEl) {
  envelopeEl.addEventListener('click', startMusic);
}

// Control manual desde el botón superior izquierdo
audioToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  if (isAuthLocked()) return;
  if (isPlaying) {
    bgMusic.pause();
    userPaused = true;
    updateAudioUI(false);
  } else {
    userPaused = false;
    if (!bgMusic.getAttribute('src')) {
      bgMusic.src = playlist[currentTrack] || DEFAULT_FALLBACK_TRACK;
    }
    bgMusic.play()
      .then(() => {
        bgMusic.volume = TARGET_VOLUME;
        updateAudioUI(true);
        removeUnlockListeners();
      })
      .catch((err) => console.error('Error al reproducir:', err));
  }
});