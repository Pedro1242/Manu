const bgMusic = document.getElementById('bgMusic');
const audioToggle = document.getElementById('audioToggle');
const envelopeEl = document.getElementById('envelope');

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
const TARGET_VOLUME = 0.8;

function isAuthLocked() {
  if (document.documentElement.classList.contains('auth-locked')) return true;
  const portal = document.getElementById('manuAuthPortal');
  return Boolean(portal && !portal.classList.contains('auth-is-modal'));
}

function fadeInAudio() {
  bgMusic.volume = 0.45;
  const fadeInterval = setInterval(() => {
    if (bgMusic.paused) {
      clearInterval(fadeInterval);
      return;
    }
    if (bgMusic.volume < TARGET_VOLUME - 0.05) {
      bgMusic.volume = Math.min(TARGET_VOLUME, bgMusic.volume + 0.05);
    } else {
      bgMusic.volume = TARGET_VOLUME;
      clearInterval(fadeInterval);
    }
  }, 100);
}

function updateAudioUI(playing) {
  isPlaying = playing;
  audioToggle.classList.toggle('playing', playing);
}

function startMusic(e) {
  if (isAuthLocked()) return;
  if (e && e.target && e.target.closest && e.target.closest('#manuAuthPortal')) return;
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

  bgMusic.play()
    .then(() => updateAudioUI(true))
    .catch((err) => console.error('Error al cambiar de intro:', err));
});

// Si falta alguno de los archivos MP3, avisa y hace fallback suave sin romper el audio
bgMusic.addEventListener('error', () => {
  if (isAuthLocked() || !bgMusic.getAttribute('src')) return;
  const failed = playlist[currentTrack];
  console.warn('No se encontró la pista:', failed);
  if (currentTrack + 1 < playlist.length) {
    currentTrack += 1;
    bgMusic.src = playlist[currentTrack];
    if (!userPaused) bgMusic.play().catch(() => {});
  } else if (failed !== DEFAULT_FALLBACK_TRACK) {
    playlist = [DEFAULT_FALLBACK_TRACK];
    currentTrack = 0;
    bgMusic.src = DEFAULT_FALLBACK_TRACK;
    if (!userPaused) bgMusic.play().catch(() => {});
  } else {
    audioToggle.style.borderColor = '#f43f5e';
    audioToggle.title = 'No se encontró assets/audio/intro-jjk.mp3';
  }
});

// Permite que js/index-themes.js cambie la banda sonora según el personaje activo
window.setIndexPlaylist = function (newTracks, switchNow = false) {
  if (!Array.isArray(newTracks) || newTracks.length === 0) return;
  const firstTrack = newTracks[0];
  const currentSrcAttr = bgMusic.getAttribute('src') || '';
  const sameTrackLoaded = playlistConfigured && playlist[0] === firstTrack && currentSrcAttr === firstTrack;

  playlist = [...newTracks];
  currentTrack = 0;
  playlistConfigured = true;

  if (isAuthLocked()) {
    bgMusic.pause();
    updateAudioUI(false);
    return;
  }

  if (!sameTrackLoaded || switchNow) {
    const shouldPlay = isPlaying || switchNow || pendingAutoPlay;
    bgMusic.src = playlist[0];
    bgMusic.load();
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
  }
};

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