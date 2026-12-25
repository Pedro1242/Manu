// ================= SISTEMA MODULAR DE PERSONAJES Y TEMÁTICAS DEL INDEX =================
// Para agregar un personaje nuevo (hasta 10+), solo añade un objeto a window.INDEX_THEMES.
// Al cargar index.html en modo "Aleatorio" (por defecto), elige uno al azar sin repetir el último.

window.INDEX_THEMES = [
  {
    id: 'gojo',
    name: 'Satoru Gojo',
    subtitle: 'Jujutsu Kaisen • Vacío Inconmensurable',
    eyebrow: 'Expansión de Dominio • Diciembre',
    whisper: 'Un fragmento del Infinito para ti',
    badgeEmoji: '∞',
    favicon: 'assets/img/favicon.svg',
    avatarCandidates: ['assets/img/mini satoru.gif'],
    introImgCandidates: ['assets/img/satoru.gif'],
    bgImageCandidates: [],
    playlist: ['assets/audio/intro-jjk.mp3', 'assets/audio/intro2-jjk.mp3'],
    floatingIcons: ['∞', '✦', '✦', '∞'],
    colors: {
      cyan: '#38bdf8',
      blue: '#2563eb',
      purple: '#a855f7',
      red: '#f43f5e',
      bodyBg:
        'radial-gradient(circle at 20% 25%, rgba(37, 99, 235, 0.16) 0%, transparent 45%), ' +
        'radial-gradient(circle at 80% 75%, rgba(168, 85, 247, 0.16) 0%, transparent 50%), ' +
        'radial-gradient(circle at 50% 50%, #0a0f24 0%, #04060e 100%)',
      particles: [
        'rgba(56, 189, 248, 0.55)',
        'rgba(168, 85, 247, 0.45)',
        'rgba(255, 255, 255, 0.35)'
      ]
    }
  },
  {
    id: 'thor',
    name: 'Thor',
    subtitle: 'Chris Hemsworth • Dios del Trueno',
    eyebrow: 'Tormenta de Asgard • Diciembre',
    whisper: 'Un destello de Asgard para ti ⚡',
    badgeEmoji: '⚡',
    favicon: 'assets/img/favicon-thor.svg',
    avatarCandidates: [
      'assets/img/themes/thor/thor-avatar.gif',
      'assets/img/themes/thor/thor-avatar.webp',
      'assets/img/themes/thor/thor-avatar.png',
      'assets/img/themes/thor/thor-avatar.jpg',
      'assets/img/themes/thor-avatar.gif',
      'assets/img/themes/thor-avatar.webp',
      'assets/img/themes/thor-avatar.png',
      'assets/img/themes/thor-avatar.jpg'
    ],
    introImgCandidates: [
      'assets/img/themes/thor/thor-intro.gif',
      'assets/img/themes/thor/thor-avatar.gif',
      'assets/img/themes/thor-intro.gif',
      'assets/img/themes/thor-avatar.gif'
    ],
    bgImageCandidates: [
      'assets/img/themes/thor/thor-bg.jpg',
      'assets/img/themes/thor/thor-bg.webp',
      'assets/img/themes/thor/thor-bg.png',
      'assets/img/themes/thor-bg.jpg',
      'assets/img/themes/thor-bg.webp',
      'assets/img/themes/thor-bg.png'
    ],
    playlist: [
      'assets/audio/thor-theme.mp3',
      'assets/audio/thor-theme2.mp3'
    ],
    floatingIcons: ['⚡', '🔨', '✦', '⚡'],
    colors: {
      cyan: '#60a5fa',
      blue: '#1d4ed8',
      purple: '#f59e0b',
      red: '#dc2626',
      bodyBg:
        'radial-gradient(circle at 22% 20%, rgba(56, 189, 248, 0.24) 0%, transparent 46%), ' +
        'radial-gradient(circle at 78% 76%, rgba(245, 158, 11, 0.18) 0%, transparent 48%), ' +
        'radial-gradient(circle at 50% 50%, #07132b 0%, #030712 100%)',
      particles: [
        'rgba(96, 165, 250, 0.68)',
        'rgba(250, 204, 21, 0.56)',
        'rgba(224, 242, 254, 0.50)'
      ]
    }
  },
  {
    id: 'tsukishima',
    name: 'Kei Tsukishima',
    subtitle: 'Haikyuu!! • Bloqueador Central #11',
    eyebrow: 'Luna de Karasuno • #11 Diciembre',
    whisper: 'Un destello de Karasuno bajo la luna 🌙',
    badgeEmoji: '🌙',
    favicon: 'assets/img/favicon-tsukishima.svg',
    avatarCandidates: [
      'assets/img/themes/kei/Kei.gif',
      'assets/img/themes/kei/kei.gif',
      'assets/img/themes/kei/kei-avatar.gif',
      'assets/img/themes/tsukishima/tsukishima-avatar.gif',
      'assets/img/themes/tsukishima/tsukishima-avatar.webp',
      'assets/img/themes/tsukishima/tsukishima-avatar.png',
      'assets/img/themes/tsukishima/tsukishima-emblem.svg'
    ],
    introImgCandidates: [
      'assets/img/themes/kei/Kei1.gif',
      'assets/img/themes/kei/kei-intro.gif',
      'assets/img/themes/kei/Kei.gif',
      'assets/img/themes/tsukishima/tsukishima-intro.gif',
      'assets/img/themes/tsukishima/tsukishima-avatar.gif',
      'assets/img/themes/tsukishima/tsukishima-emblem.svg'
    ],
    bgImageCandidates: [
      'assets/img/themes/kei/fondo.jpg',
      'assets/img/themes/kei/kei-bg.jpg',
      'assets/img/themes/kei/kei-bg.webp',
      'assets/img/themes/kei/kei-bg.png',
      'assets/img/themes/tsukishima/tsukishima-bg.jpg',
      'assets/img/themes/tsukishima/tsukishima-bg.webp',
      'assets/img/themes/tsukishima/tsukishima-bg.png'
    ],
    playlist: [
      'assets/audio/tsukishima-theme.mp3',
      'assets/audio/tsukishima-theme2.mp3'
    ],
    floatingIcons: ['🌙', '🏐', '👓', '✦'],
    colors: {
      cyan: '#fb923c',
      blue: '#f97316',
      purple: '#facc15',
      red: '#7dd3fc',
      bodyBg:
        'radial-gradient(circle at 22% 20%, rgba(249, 115, 22, 0.22) 0%, transparent 46%), ' +
        'radial-gradient(circle at 78% 76%, rgba(250, 204, 21, 0.16) 0%, transparent 48%), ' +
        'radial-gradient(circle at 50% 50%, #090e1e 0%, #04060d 100%)',
      particles: [
        'rgba(249, 115, 22, 0.66)',
        'rgba(250, 204, 21, 0.56)',
        'rgba(125, 211, 252, 0.48)'
      ]
    }
  }
];

(function initIndexThemeSystem() {
  'use strict';

  const MODE_KEY = 'manu_index_theme_mode_v2'; // 'random' | themeId
  const LAST_KEY = 'manu_index_last_theme_v1';
  const ACTIVE_KEY = 'manu_active_theme_id_v1';
  const isDayPage = window.location.pathname.includes('/dias/');
  const assetPrefix = isDayPage ? '../' : '';
  const themes = Array.isArray(window.INDEX_THEMES) ? window.INDEX_THEMES : [];
  if (!themes.length) return;

  let activeThemeId = themes[0].id;

  function withPrefix(list) {
    return (Array.isArray(list) ? list : []).filter(Boolean).map((p) => {
      if (/^(https?:|data:|\/|\.\.\/)/i.test(p)) return p;
      return assetPrefix + p;
    });
  }

  function makeSvgFallbackAvatar(theme) {
    const emoji = theme.badgeEmoji || '✦';
    const c1 = theme.colors?.blue || '#1d4ed8';
    const c2 = theme.colors?.purple || '#f59e0b';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="160" height="160" rx="80" fill="url(#g)"/><text x="80" y="96" font-size="68" text-anchor="middle">${emoji}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function loadImageWithCandidates(imgEl, candidates, fallbackDataUrl) {
    if (!imgEl) return;
    const list = Array.isArray(candidates) ? candidates.filter(Boolean) : [];
    let idx = 0;

    function tryNext() {
      if (idx >= list.length) {
        imgEl.onerror = null;
        if (fallbackDataUrl) imgEl.src = fallbackDataUrl;
        return;
      }
      imgEl.src = list[idx++];
    }

    imgEl.onerror = tryNext;
    tryNext();
  }

  function applyBackgroundPhoto(candidates) {
    const bgLayer = document.getElementById('indexThemeBgPhoto');
    if (!bgLayer) return;

    const list = Array.isArray(candidates) ? candidates.filter(Boolean) : [];
    if (list.length === 0) {
      bgLayer.style.backgroundImage = '';
      bgLayer.classList.remove('visible');
      return;
    }

    let idx = 0;
    function tryNext() {
      if (idx >= list.length) {
        bgLayer.style.backgroundImage = '';
        bgLayer.classList.remove('visible');
        return;
      }
      const url = list[idx++];
      const probe = new Image();
      probe.onload = () => {
        bgLayer.style.backgroundImage = `url('${url}')`;
        bgLayer.classList.add('visible');
      };
      probe.onerror = tryNext;
      probe.src = url;
    }
    tryNext();
  }

  function getSavedMode() {
    try {
      return localStorage.getItem(MODE_KEY) || 'random';
    } catch {
      return 'random';
    }
  }

  function setSavedMode(mode) {
    try {
      localStorage.setItem(MODE_KEY, mode);
    } catch {}
  }

  function pickInitialTheme() {
    if (isDayPage) {
      let currentId = '';
      try {
        currentId = localStorage.getItem(ACTIVE_KEY) || localStorage.getItem(LAST_KEY) || '';
      } catch {}
      const match = themes.find((t) => t.id === currentId);
      if (match) return match;
      const mode = getSavedMode();
      const pinned = themes.find((t) => t.id === mode);
      return pinned || themes[0];
    }

    if (document.documentElement.classList.contains('auth-locked')) {
      try {
        const savedId = localStorage.getItem(ACTIVE_KEY) || localStorage.getItem(LAST_KEY) || '';
        const lockedMatch = themes.find((t) => t.id === savedId);
        if (lockedMatch) return lockedMatch;
      } catch {}
      return themes[0];
    }

    const mode = getSavedMode();
    if (mode !== 'random') {
      const exact = themes.find((t) => t.id === mode);
      if (exact) return exact;
    }

    if (themes.length === 1) return themes[0];

    let lastId = '';
    try {
      lastId = localStorage.getItem(LAST_KEY) || '';
    } catch {}

    const pool = themes.filter((t) => t.id !== lastId);
    const chosen = pool[Math.floor(Math.random() * pool.length)] || themes[0];
    try {
      localStorage.setItem(LAST_KEY, chosen.id);
    } catch {}
    return chosen;
  }

  function applyTheme(theme, options = {}) {
    if (!theme) return;
    activeThemeId = theme.id;
    document.body.dataset.indexTheme = theme.id;
    document.documentElement.dataset.indexTheme = theme.id;
    if (!isDayPage) {
      try { localStorage.setItem(ACTIVE_KEY, theme.id); } catch {}
    }

    // 0. Favicon dinámico en la pestaña del navegador
    if (typeof window.setManuFavicon === 'function') {
      window.setManuFavicon(theme.id, theme.favicon);
    } else if (theme.favicon) {
      let link = document.querySelector('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/svg+xml';
        document.head.appendChild(link);
      }
      link.href = assetPrefix + theme.favicon;
    }

    const hasOwnBackdrop = isDayPage && Boolean(
      document.querySelector('.dawn-sky-backdrop, .dynamic-sky-layer, .tvd-bg-backdrop, .h50-bg-backdrop, .asgard-bg-backdrop, .spn-bg-backdrop, #f1BgBackdrop')
    );

    // 1. Paleta CSS y fondo
    const root = document.documentElement.style;
    if (theme.colors) {
      if (!hasOwnBackdrop) {
        root.setProperty('--gojo-cyan', theme.colors.cyan);
        root.setProperty('--gojo-blue', theme.colors.blue);
        root.setProperty('--hollow-purple', theme.colors.purple);
        root.setProperty('--reversal-red', theme.colors.red);
        if (theme.colors.bodyBg) {
          document.body.style.background = theme.colors.bodyBg;
        }
      }
      if (typeof window.setParticlePalette === 'function' && Array.isArray(theme.colors.particles)) {
        window.setParticlePalette(theme.colors.particles);
      }
    }

    // 2. Fondo fotográfico opcional (no sobreescribe días con fondo propio dedicado)
    if (!hasOwnBackdrop) {
      applyBackgroundPhoto(withPrefix(theme.bgImageCandidates));
    }

    // 3. Avatar superior y figura de intro
    const fallbackSvg = makeSvgFallbackAvatar(theme);
    const headerImg = document.querySelector('.header-cameo img');
    if (headerImg) {
      headerImg.alt = theme.name;
      loadImageWithCandidates(headerImg, withPrefix(theme.avatarCandidates), fallbackSvg);
    }

    const dayCameoImg = document.querySelector('.gojo-cameo-arch img');
    if (isDayPage && dayCameoImg) {
      dayCameoImg.alt = theme.name;
      const dayCandidates = theme.id === 'gojo'
        ? ['assets/img/mini satoru2.gif', 'assets/img/mini satoru.gif']
        : theme.avatarCandidates;
      loadImageWithCandidates(dayCameoImg, withPrefix(dayCandidates), fallbackSvg);
    }

    const introImg = document.querySelector('.satoru-intro-aura img');
    if (introImg) {
      introImg.alt = theme.name;
      loadImageWithCandidates(introImg, withPrefix(theme.introImgCandidates), fallbackSvg);
    }

    // 4. Textos de ambiente e íconos flotantes
    if (!isDayPage) {
      const eyebrowEl = document.querySelector('.calendar-eyebrow');
      if (eyebrowEl && theme.eyebrow) eyebrowEl.textContent = theme.eyebrow;

      const whisperEl = document.querySelector('.whisper-text');
      if (whisperEl && theme.whisper) whisperEl.textContent = theme.whisper;
    }

    const icons = theme.floatingIcons || ['∞', '✦', '✦', '∞'];
    for (let i = 0; i < 4; i++) {
      const el = document.querySelector(`.floating-icon.icon-${i + 1}`);
      if (el && icons[i]) el.textContent = icons[i];
    }

    // 5. Banda sonora del personaje (solo en index.html; en /dias/ se respeta la música de cada día)
    if (!isDayPage && typeof window.setIndexPlaylist === 'function' && Array.isArray(theme.playlist)) {
      window.setIndexPlaylist(theme.playlist, Boolean(options.switchAudioNow));
    }

    // 6. Sincronizar compañero chibi (Gojo / Thor / futuros) y símbolos del calendario
    if (typeof window.setActiveChibiCompanion === 'function') {
      window.setActiveChibiCompanion(theme.id);
    }
    if (!isDayPage) {
      const sym = theme.badgeEmoji || '∞';
      const sealSym = document.getElementById('envelopeSealSymbol');
      if (sealSym) sealSym.textContent = sym;
      document.querySelectorAll('.day-portal:not(.is-locked):not(.is-construction) [data-theme-symbol="1"]').forEach((el) => {
        el.textContent = sym;
      });
      if (typeof window.refreshCalendarThemeFrames === 'function') {
        window.refreshCalendarThemeFrames(theme.id);
      }
    }

    // 7. Actualizar estado visual del selector si está montado
    if (!isDayPage) {
      renderThemeModalCards();
    }
  }

  function renderThemeModalCards() {
    const grid = document.getElementById('themeSelectorGrid');
    const randomBtn = document.getElementById('themeRandomModeBtn');
    if (!grid) return;

    const currentMode = getSavedMode();
    if (randomBtn) {
      const activeObj = themes.find((t) => t.id === activeThemeId);
      const activeName = activeObj ? activeObj.name : activeThemeId;
      randomBtn.classList.toggle('active', currentMode === 'random');
      randomBtn.textContent = currentMode === 'random'
        ? '🎲 Aleatorio al entrar: ACTIVADO'
        : `📌 Fijado en ${activeName} • Activar aleatorio`;
    }

    grid.innerHTML = '';
    themes.forEach((theme) => {
      const isSelected = theme.id === activeThemeId;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `theme-pick-card ${isSelected ? 'active' : ''}`;
      card.innerHTML = `
        <div class="theme-pick-avatar">
          <img alt="${theme.name}" />
        </div>
        <div class="theme-pick-info">
          <strong>${theme.badgeEmoji || '✦'} ${theme.name}</strong>
          <span>${theme.subtitle}</span>
        </div>
        <span class="theme-pick-status">${isSelected ? 'Activo' : 'Elegir'}</span>
      `;
      loadImageWithCandidates(card.querySelector('img'), theme.avatarCandidates, makeSvgFallbackAvatar(theme));
      card.addEventListener('click', () => {
        // Cambia el personaje al instante sin apagar el modo aleatorio;
        // si el usuario lo tenía fijado manualmente, actualiza el personaje fijado.
        if (getSavedMode() !== 'random') {
          setSavedMode(theme.id);
        }
        try { localStorage.setItem(LAST_KEY, theme.id); } catch {}
        applyTheme(theme, { switchAudioNow: true });
      });
      grid.appendChild(card);
    });
  }

  function mountThemeSelector() {
    const introAura = document.querySelector('.satoru-intro-aura');
    if (introAura) {
      introAura.addEventListener('click', (e) => {
        e.stopPropagation();
        const modal = document.getElementById('themeSelectorModal');
        if (modal) {
          renderThemeModalCards();
          modal.classList.add('open');
        }
      });
      introAura.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          introAura.click();
        }
      });
    }

    const cameo = document.querySelector('.header-cameo');
    if (cameo) {
      cameo.setAttribute('role', 'button');
      cameo.setAttribute('tabindex', '0');
      cameo.setAttribute('title', 'Toca para cambiar de personaje y música');
      cameo.classList.add('theme-cameo-clickable');

      if (!cameo.querySelector('.cameo-switch-hint')) {
        const hint = document.createElement('span');
        hint.className = 'cameo-switch-hint';
        hint.textContent = '✨';
        cameo.appendChild(hint);
      }

      const openModal = (e) => {
        e.stopPropagation();
        const modal = document.getElementById('themeSelectorModal');
        if (modal) {
          renderThemeModalCards();
          modal.classList.add('open');
        }
      };
      cameo.addEventListener('click', openModal);
      cameo.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(e);
        }
      });
    }

    if (!document.getElementById('indexThemeBgPhoto')) {
      const bgDiv = document.createElement('div');
      bgDiv.id = 'indexThemeBgPhoto';
      bgDiv.className = 'index-theme-bg-photo';
      bgDiv.setAttribute('aria-hidden', 'true');
      document.body.prepend(bgDiv);
    }

    if (!document.getElementById('themeSelectorModal')) {
      const modal = document.createElement('div');
      modal.id = 'themeSelectorModal';
      modal.className = 'theme-modal-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.innerHTML = `
        <div class="theme-modal-card">
          <div class="theme-modal-header">
            <div>
              <span class="theme-modal-eyebrow">Multiverso del Calendario ∞</span>
              <h3 class="theme-modal-title">Elige tu Personaje &amp; Música</h3>
            </div>
            <button type="button" class="theme-modal-close" id="closeThemeModalBtn" aria-label="Cerrar">✕</button>
          </div>
          <p class="theme-modal-desc">
            Cambia la temática, las partículas y la banda sonora del calendario al instante.
          </p>
          <div class="theme-modal-mode-row">
            <button type="button" class="theme-random-btn" id="themeRandomModeBtn">🎲 Aleatorio al entrar</button>
            <button type="button" class="theme-surprise-btn" id="themeSurpriseBtn">⚡ Sorpréndeme</button>
          </div>
          <div class="theme-selector-grid" id="themeSelectorGrid"></div>
          <div class="theme-modal-footer-wish">
            <button type="button" class="theme-suggest-btn" id="themeSuggestCharBtn">
              ✨ ¿Qué otro personaje te gustaría ver aquí?
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      const closeModal = () => modal.classList.remove('open');
      modal.querySelector('#closeThemeModalBtn').addEventListener('click', closeModal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });

      modal.querySelector('#themeRandomModeBtn').addEventListener('click', () => {
        const cur = getSavedMode();
        if (cur === 'random') {
          setSavedMode(activeThemeId);
        } else {
          setSavedMode('random');
        }
        renderThemeModalCards();
      });

      modal.querySelector('#themeSurpriseBtn').addEventListener('click', () => {
        const pool = themes.length > 1 ? themes.filter((t) => t.id !== activeThemeId) : themes;
        const pick = pool[Math.floor(Math.random() * pool.length)] || themes[0];
        setSavedMode('random');
        try { localStorage.setItem(LAST_KEY, pick.id); } catch {}
        applyTheme(pick, { switchAudioNow: true });
      });

      const suggestBtn = modal.querySelector('#themeSuggestCharBtn');
      if (suggestBtn) {
        suggestBtn.addEventListener('click', () => {
          closeModal();
          if (typeof window.openCharacterWishModal === 'function') {
            window.openCharacterWishModal(true);
          }
        });
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('indexThemeBgPhoto')) {
      const bgDiv = document.createElement('div');
      bgDiv.id = 'indexThemeBgPhoto';
      bgDiv.className = 'index-theme-bg-photo';
      bgDiv.setAttribute('aria-hidden', 'true');
      document.body.prepend(bgDiv);
    }
    if (!isDayPage) {
      mountThemeSelector();
    }
    const initial = pickInitialTheme();
    applyTheme(initial, { switchAudioNow: false });
  });
})();
