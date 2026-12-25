const calendarGrid = document.getElementById('calendarGrid');

// Cambia a true (o abre index.html?calendario=1&preview=1) si quieres probar días futuros en tu PC
const TEST_UNLOCK_ALL = false;
const isPreviewMode = () =>
  TEST_UNLOCK_ALL ||
  new URLSearchParams(window.location.search).get('preview') === '1' ||
  window.__MANU_TEST_MODE__ === true;

// Días temporalmente marcados como "En construcción" en la cuadrícula del calendario
// (quitar el ID cuando termines de subir sus archivos)
const CONSTRUCTION_DAY_IDS = new Set(['dia-21']);
window.CONSTRUCTION_DAY_IDS = CONSTRUCTION_DAY_IDS;

// Micro-etiquetas temáticas (solo visibles en días ya desbloqueados — cero spoilers en días sellados)
const DAY_MICRO_TAGS = {
  'nov-28': '🎂 Cumpleaños',
  'nov-29': '📡 Señales',
  'nov-30': '🦁 León Blanco',
  'dia-1': '🎡 Ruleta',
  'dia-2': '📻 Frecuencia',
  'dia-3': '🌙 Noche & Ruta',
  'dia-4': '📸 Instagram',
  'dia-5': '🎪 Feria',
  'dia-6': '🎬 Autocine',
  'dia-7': '🕯️ Velitas',
  'dia-8': '🎙️ Cabina',
  'dia-9': '💚 El Grinch',
  'dia-10': '🎸 Rock',
  'dia-11': '🪐 Orbital 3D',
  'dia-12': '🧪 Alquimia',
  'dia-13': '🏎️ F1 GP',
  'dia-14': '🦇 Mystic Falls',
  'dia-15': '🔥 Supernatural',
  'dia-16': '⚡ Asgard',
  'dia-17': '🌺 Five-0',
  'dia-18': '🇧🇷 Río',
  'dia-19': '☕ Cafetería',
  'dia-20': '🥞 Brunch',
  'dia-21': '🎬 Backstage',
  'dia-22': '🔭 Estrellas',
  'dia-23': '🕯️ La Víspera',
  'dia-24': '📖 Gran Final'
};

const STORY_CLUE_KEYS = [
  'nov-28', 'nov-29', 'nov-30',
  'dia-1', 'dia-2', 'dia-3', 'dia-4', 'dia-5', 'dia-6',
  'dia-7', 'dia-8', 'dia-9', 'dia-10', 'dia-11', 'dia-12',
  'dia-13', 'dia-14', 'dia-15', 'dia-16', 'dia-17', 'dia-18',
  'dia-19', 'dia-20', 'dia-21', 'dia-22', 'dia-23'
];
const STORY_CLOUD_URL =
  'https://script.google.com/macros/s/AKfycbxBHfdHasn0zuCnAlrPsCqjlSMFBXIOvbfXymiN-5vSVVafuSnXONg5CdIxPFahj8Z-6w/exec';

// Marcos SVG ornamentales alrededor del arco de cada día según el personaje activo y si ya fue respondido
const PORTAL_THEME_FRAMES = {
  thor: `
    <svg class="day-theme-frame frame-thor" viewBox="0 0 180 220" preserveAspectRatio="none" aria-hidden="true">
      <!-- Filigrana metálica asgardiana alrededor del arco -->
      <path class="frame-filigree" d="M 16,96 A 74,74 0 0,1 164,96 L 164,190 Q 164,205 149,205 L 31,205 Q 16,205 16,190 Z" fill="none" stroke="#facc15" stroke-width="1.5" opacity="0.62"/>
      <!-- Corona de puntas / espinas asgardianas en la cima del óvalo -->
      <path class="frame-thorns" d="M 90,6 L 95,21 L 90,26 L 85,21 Z M 60,15 L 69,27 L 63,31 L 56,23 Z M 120,15 L 111,27 L 117,31 L 124,23 Z M 32,37 L 44,45 L 40,51 L 27,45 Z M 148,37 L 136,45 L 140,51 L 153,45 Z" fill="#fde047" opacity="0.9"/>
      <!-- Espinas metálicas laterales abrazando el borde del óvalo -->
      <path class="frame-thorns" d="M 6,78 L 17,74 L 16,84 Z M 174,78 L 163,74 L 164,84 Z M 7,128 L 17,122 L 17,134 Z M 173,128 L 163,122 L 163,134 Z M 8,172 L 17,165 L 18,176 Z M 172,172 L 163,165 L 162,176 Z" fill="#facc15" opacity="0.86"/>
      <!-- Relámpagos eléctricos recorriendo los bordes izquierdo y derecho -->
      <polyline class="frame-bolt bolt-a" points="24,42 12,56 21,62 9,82 19,88 11,110" fill="none" stroke="#60a5fa" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline class="frame-bolt bolt-b" points="156,42 168,56 159,62 171,82 161,88 169,110" fill="none" stroke="#38bdf8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline class="frame-bolt bolt-c" points="14,136 7,150 18,156 11,174 22,190" fill="none" stroke="#fde047" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline class="frame-bolt bolt-d" points="166,136 173,150 162,156 169,174 158,190" fill="none" stroke="#fde047" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Sello rúnico asgardiano en la base -->
      <path d="M 68,205 L 90,213 L 112,205 L 90,199 Z" fill="none" stroke="#fde047" stroke-width="1.5" opacity="0.88"/>
      <circle cx="90" cy="205" r="2.3" fill="#93c5fd"/>
    </svg>
  `,
  thorCompleted: `
    <svg class="day-theme-frame frame-thor frame-completed" viewBox="0 0 180 220" preserveAspectRatio="none" aria-hidden="true">
      <!-- Doble arco de oro real forjado de Asgard (capítulo completado) -->
      <path class="frame-filigree" d="M 14,96 A 76,76 0 0,1 166,96 L 166,190 Q 166,207 149,207 L 31,207 Q 14,207 14,190 Z" fill="none" stroke="#fde047" stroke-width="2.3" opacity="0.95"/>
      <path d="M 20,97 A 70,70 0 0,1 160,97 L 160,189 Q 160,201 148,201 L 32,201 Q 20,201 20,189 Z" fill="none" stroke="#f59e0b" stroke-width="1.25" stroke-dasharray="7 4" opacity="0.8"/>
      <!-- Corona real asgardiana con gema de rayo en la cima -->
      <path d="M 90,3 L 96,16 L 110,12 L 100,23 L 90,29 L 80,23 L 70,12 L 84,16 Z" fill="#fde047" opacity="0.98"/>
      <circle cx="90" cy="18" r="3" fill="#93c5fd"/>
      <circle cx="90" cy="18" r="1.4" fill="#ffffff"/>
      <!-- Alas / laureles de oro forjado abrazando los costados -->
      <path d="M 11,80 Q 3,115 11,152 M 169,80 Q 177,115 169,152" fill="none" stroke="#fde047" stroke-width="2.1" stroke-linecap="round" opacity="0.9"/>
      <path d="M 8,104 L 15,99 L 14,109 Z M 172,104 L 165,99 L 166,109 Z" fill="#facc15" opacity="0.92"/>
      <circle cx="11" cy="128" r="2.2" fill="#93c5fd"/>
      <circle cx="169" cy="128" r="2.2" fill="#93c5fd"/>
      <!-- Sello rúnico dorado en la base -->
      <path d="M 62,206 L 90,215 L 118,206 L 90,198 Z" fill="#f59e0b" opacity="0.34" stroke="#fde047" stroke-width="1.7"/>
      <circle cx="90" cy="206" r="2.8" fill="#fef08a"/>
    </svg>
  `,
  gojo: `
    <svg class="day-theme-frame frame-gojo" viewBox="0 0 180 220" preserveAspectRatio="none" aria-hidden="true">
      <!-- Filigrana de los Seis Ojos (disponible: Lapso Azul + Inversión Roja sin fusionar) -->
      <path class="frame-filigree" d="M 16,96 A 74,74 0 0,1 164,96 L 164,190 Q 164,205 149,205 L 31,205 Q 16,205 16,190 Z" fill="none" stroke="#38bdf8" stroke-width="1.45" opacity="0.62"/>
      <!-- Destello geométrico de los Seis Ojos en la cima -->
      <path d="M 90,7 L 93,18 L 101,21 L 93,24 L 90,33 L 87,24 L 79,21 L 87,18 Z" fill="#7dd3fc" opacity="0.94"/>
      <circle cx="90" cy="21" r="2" fill="#ffffff"/>
      <!-- Órbitas curvas de energía maldita laterales -->
      <path d="M 13,92 Q 5,126 14,160" fill="none" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>
      <path d="M 167,92 Q 175,126 166,160" fill="none" stroke="#f43f5e" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>
      <!-- Esfera Lapso Azul (izquierda) y Esfera Inversión Roja (derecha) esperando fusionarse -->
      <circle cx="24" cy="52" r="7.5" fill="#38bdf8" opacity="0.26"/>
      <circle cx="24" cy="52" r="4.2" fill="#38bdf8" opacity="0.94"/>
      <circle cx="24" cy="52" r="1.8" fill="#e0f2fe"/>
      <circle cx="156" cy="52" r="7.5" fill="#f43f5e" opacity="0.26"/>
      <circle cx="156" cy="52" r="4.2" fill="#f43f5e" opacity="0.94"/>
      <circle cx="156" cy="52" r="1.8" fill="#ffe4e6"/>
      <!-- Trazo inferior sereno -->
      <path d="M 70,205 Q 90,213 110,205" fill="none" stroke="#7dd3fc" stroke-width="1.5" stroke-linecap="round" opacity="0.78"/>
    </svg>
  `,
  gojoCompleted: `
    <svg class="day-theme-frame frame-gojo frame-completed" viewBox="0 0 180 220" preserveAspectRatio="none" aria-hidden="true">
      <!-- Doble anillo orbital del Vacío Inconmensurable (Técnica Imaginaria: Púrpura Vacío) -->
      <path class="frame-filigree" d="M 14,96 A 76,76 0 0,1 166,96 L 166,190 Q 166,207 149,207 L 31,207 Q 14,207 14,190 Z" fill="none" stroke="#c084fc" stroke-width="2.15" opacity="0.94"/>
      <path d="M 20,97 A 70,70 0 0,1 160,97 L 160,189 Q 160,201 148,201 L 32,201 Q 20,201 20,189 Z" fill="none" stroke="#38bdf8" stroke-width="1.15" stroke-dasharray="9 5" opacity="0.74"/>
      <!-- Orbe Púrpura Vacío (Hollow Purple) fusionado en la corona -->
      <circle cx="90" cy="18" r="13.5" fill="#a855f7" opacity="0.26"/>
      <circle cx="90" cy="18" r="8.2" fill="#c084fc" opacity="0.92"/>
      <circle cx="90" cy="18" r="4.1" fill="#ffffff"/>
      <path d="M 90,1 L 92,14 L 106,18 L 92,22 L 90,35 L 88,22 L 74,18 L 88,14 Z" fill="#f5d0fe" opacity="0.92"/>
      <!-- Órbitas de energía maldita y chispas violeta-cian abrazando el óvalo -->
      <path d="M 10,82 Q 2,126 11,168" fill="none" stroke="#c084fc" stroke-width="2" stroke-linecap="round" opacity="0.88"/>
      <path d="M 170,82 Q 178,126 169,168" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" opacity="0.86"/>
      <circle cx="29" cy="44" r="2.8" fill="#d8b4fe"/>
      <circle cx="151" cy="44" r="2.8" fill="#7dd3fc"/>
      <circle cx="10" cy="126" r="2.5" fill="#f0abfc"/>
      <circle cx="170" cy="126" r="2.5" fill="#7dd3fc"/>
      <!-- Sello del Infinito (∞) luminoso en la base -->
      <path d="M 74,206 C 74,201 82,201 90,206 C 98,211 106,211 106,206 C 106,201 98,201 90,206 C 82,211 74,211 74,206 Z" fill="none" stroke="#e9d5ff" stroke-width="1.9" stroke-linecap="round"/>
      <circle cx="90" cy="206" r="2" fill="#38bdf8"/>
    </svg>
  `,
  tsukishima: `
    <svg class="day-theme-frame frame-tsukishima" viewBox="0 0 180 220" preserveAspectRatio="none" aria-hidden="true">
      <!-- Arco nocturno de Karasuno con malla sutil de red y luna creciente -->
      <path class="frame-filigree" d="M 16,96 A 74,74 0 0,1 164,96 L 164,190 Q 164,205 149,205 L 31,205 Q 16,205 16,190 Z" fill="none" stroke="#fb923c" stroke-width="1.5" opacity="0.66"/>
      <!-- Luna creciente plateada-dorada (Tsuki) en la cima -->
      <path d="M 94,7 A 11,11 0 1,0 103,24 A 8.6,8.6 0 1,1 94,7 Z" fill="#fde047" opacity="0.95"/>
      <circle cx="77" cy="18" r="1.8" fill="#7dd3fc" opacity="0.9"/>
      <!-- Trazos finos de red de voleibol y reflejo de gafas en los costados -->
      <line x1="12" y1="86" x2="18" y2="86" stroke="#f97316" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="10" y1="116" x2="17" y2="116" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="12" y1="146" x2="18" y2="146" stroke="#f97316" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="162" y1="86" x2="168" y2="86" stroke="#f97316" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="163" y1="116" x2="170" y2="116" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="162" y1="146" x2="168" y2="146" stroke="#f97316" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M 13,90 L 13,152 M 167,90 L 167,152" fill="none" stroke="#fed7aa" stroke-width="1.15" stroke-dasharray="5 5" opacity="0.62"/>
      <!-- Destellos celestes sutiles (reflejo de gafas deportivas) -->
      <circle cx="24" cy="50" r="2.8" fill="#7dd3fc" opacity="0.88"/>
      <circle cx="156" cy="50" r="2.8" fill="#fb923c" opacity="0.88"/>
      <!-- Emblema #11 minimalista en la base -->
      <path d="M 68,205 L 90,212 L 112,205 L 90,199 Z" fill="none" stroke="#fb923c" stroke-width="1.45" opacity="0.86"/>
      <line x1="87.5" y1="202.2" x2="87.5" y2="208.8" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="92.5" y1="202.2" x2="92.5" y2="208.8" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/>
    </svg>
  `,
  tsukishimaCompleted: `
    <svg class="day-theme-frame frame-tsukishima frame-completed" viewBox="0 0 180 220" preserveAspectRatio="none" aria-hidden="true">
      <!-- Doble arco Luna Dorada de Karasuno (bloqueo perfecto • capítulo completado) -->
      <path class="frame-filigree" d="M 14,96 A 76,76 0 0,1 166,96 L 166,190 Q 166,207 149,207 L 31,207 Q 14,207 14,190 Z" fill="none" stroke="#fb923c" stroke-width="2.25" opacity="0.96"/>
      <path d="M 20,97 A 70,70 0 0,1 160,97 L 160,189 Q 160,201 148,201 L 32,201 Q 20,201 20,189 Z" fill="none" stroke="#fde047" stroke-width="1.25" stroke-dasharray="8 4" opacity="0.82"/>
      <!-- Corona Lunar Dorada (Luna llena + creciente de Karasuno) en la cima -->
      <circle cx="90" cy="18" r="13" fill="#f97316" opacity="0.26"/>
      <circle cx="90" cy="18" r="8.2" fill="#fde047" opacity="0.96"/>
      <path d="M 93,10 A 8.2,8.2 0 1,0 98,23 A 6.5,6.5 0 1,1 93,10 Z" fill="#fffbeb"/>
      <path d="M 68,20 L 76,17 L 74,23 Z M 112,20 L 104,17 L 106,23 Z" fill="#fb923c" opacity="0.94"/>
      <!-- Plumas doradas de cuervo y destellos de bloqueo en los costados -->
      <path d="M 10,80 Q 2,120 11,162 M 170,80 Q 178,120 169,162" fill="none" stroke="#fde047" stroke-width="2" stroke-linecap="round" opacity="0.9"/>
      <circle cx="28" cy="44" r="2.7" fill="#fde047"/>
      <circle cx="152" cy="44" r="2.7" fill="#7dd3fc"/>
      <circle cx="10" cy="122" r="2.5" fill="#fb923c"/>
      <circle cx="170" cy="122" r="2.5" fill="#fb923c"/>
      <!-- Sello #11 Karasuno iluminado en la base -->
      <path d="M 62,206 L 90,215 L 118,206 L 90,198 Z" fill="#f97316" opacity="0.34" stroke="#fde047" stroke-width="1.7"/>
      <line x1="87.2" y1="202.2" x2="87.2" y2="209.8" stroke="#fef9c3" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="92.8" y1="202.2" x2="92.8" y2="209.8" stroke="#fef9c3" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `
};

const completedDayIds = new Set();

const STORY_LOCAL_KEY = 'manu_advent_story_2026';

function readLocalStoryAnswers() {
  let merged = {};
  try {
    const legacy = JSON.parse(localStorage.getItem('manu_story_answers_v1') || '{}');
    if (legacy && typeof legacy === 'object') merged = { ...merged, ...legacy };
  } catch {}
  try {
    const current = JSON.parse(localStorage.getItem(STORY_LOCAL_KEY) || '{}');
    if (current && typeof current === 'object') merged = { ...merged, ...current };
  } catch {}
  return merged;
}

function hydrateCompletedDaysFromObj(obj) {
  if (!obj || typeof obj !== 'object') return;
  STORY_CLUE_KEYS.forEach((k) => {
    if (obj[k] && String(obj[k].answer || '').trim()) {
      completedDayIds.add(k);
    }
  });
}

hydrateCompletedDaysFromObj(readLocalStoryAnswers());

function navigateWithPortalVeil(href, saveScroll = true) {
  if (!href) return;
  if (saveScroll) {
    try { sessionStorage.setItem('manu_calendar_scroll_y', String(Math.round(window.scrollY || 0))); } catch {}
  }
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    window.location.href = href;
    return;
  }
  let veil = document.getElementById('manuPageVeil');
  if (!veil) {
    veil = document.createElement('div');
    veil.id = 'manuPageVeil';
    veil.className = 'manu-page-veil';
    document.body.appendChild(veil);
  }
  requestAnimationFrame(() => veil.classList.add('active'));
  setTimeout(() => {
    window.location.href = href;
  }, 175);
}

function getActiveThemeId() {
  return (
    document.body?.dataset?.indexTheme ||
    document.documentElement?.dataset?.indexTheme ||
    (() => { try { return localStorage.getItem('manu_active_theme_id_v1') || 'gojo'; } catch { return 'gojo'; } })()
  );
}

function getActiveThemeSymbol() {
  const id = getActiveThemeId();
  if (id === 'thor') return '⚡';
  if (id === 'tsukishima') return '🌙';
  return '∞';
}

function getPortalFrameHtml(themeId, isCompleted = false) {
  if (isCompleted) {
    if (themeId === 'thor') return PORTAL_THEME_FRAMES.thorCompleted;
    if (themeId === 'tsukishima') return PORTAL_THEME_FRAMES.tsukishimaCompleted;
    return PORTAL_THEME_FRAMES.gojoCompleted;
  }
  return PORTAL_THEME_FRAMES[themeId] || PORTAL_THEME_FRAMES.gojo;
}

window.refreshCalendarThemeFrames = function (themeId) {
  const id = themeId || getActiveThemeId();
  document.querySelectorAll('.day-portal:not(.is-locked):not(.is-construction)').forEach((portal) => {
    const isCompleted = completedDayIds.has(portal.dataset.dayId || '');
    portal.classList.toggle('is-completed', isCompleted);
    const old = portal.querySelector('.day-theme-frame');
    if (old) old.remove();
    portal.insertAdjacentHTML('afterbegin', getPortalFrameHtml(id, isCompleted));
    const existingSeal = portal.querySelector('.day-done-seal');
    if (existingSeal) existingSeal.remove();
  });
};

function isSameBogotaDay(dateA, dateB) {
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Bogota',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    return fmt.format(dateA) === fmt.format(dateB);
  } catch {
    return (
      dateA.getFullYear() === dateB.getFullYear() &&
      dateA.getMonth() === dateB.getMonth() &&
      dateA.getDate() === dateB.getDate()
    );
  }
}

const NOVEMBER_DAYS = [
  {
    day: 28,
    dayId: 'nov-28',
    month: '¡Cumpleaños!',
    fullDateLabel: '28 de Noviembre',
    symbol: '∞ ✦ ∞',
    file: 'dias/nov-28.html',
    specialClass: 'birthday-special',
    unlockDate: new Date('2026-11-28T10:00:00-05:00')
  },
  {
    day: 29,
    dayId: 'nov-29',
    month: 'Noviembre',
    fullDateLabel: '29 de Noviembre',
    symbol: '✦ ∞ ✦',
    file: 'dias/nov-29.html',
    specialClass: 'featured-nov',
    unlockDate: new Date('2026-11-29T10:00:00-05:00')
  },
  {
    day: 30,
    dayId: 'nov-30',
    month: 'Noviembre',
    fullDateLabel: '30 de Noviembre',
    symbol: '✦',
    file: 'dias/nov-30.html',
    specialClass: 'featured-nov',
    unlockDate: new Date('2026-11-30T10:00:00-05:00')
  }
];

const DECEMBER_DAYS = 24;

let lockModalTimer = null;

function ensureLockModal() {
  let modal = document.getElementById('adventLockModal');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'adventLockModal';
  modal.className = 'advent-lock-modal';
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="advent-lock-card" role="dialog" aria-modal="true" aria-labelledby="lockModalTitle">
      <span class="lock-modal-eyebrow">Sello del Infinito • Sobre Cerrado</span>
      <h2 class="lock-modal-title" id="lockModalTitle">29 de Noviembre</h2>
      <p class="lock-modal-text">
        Este capítulo de tu Calendario de Adviento aún está sellado. Vuelve cuando el tiempo se cumpla para abrirlo:
      </p>
      <div class="lock-modal-timer">
        <div class="lock-unit">
          <strong id="lkDays">00</strong>
          <span>Días</span>
        </div>
        <div class="lock-unit">
          <strong id="lkHours">00</strong>
          <span>Horas</span>
        </div>
        <div class="lock-unit">
          <strong id="lkMinutes">00</strong>
          <span>Min</span>
        </div>
        <div class="lock-unit">
          <strong id="lkSeconds">00</strong>
          <span>Seg</span>
        </div>
      </div>
      <button type="button" class="lock-modal-close" id="lockModalClose">Seguir esperando ∞</button>
    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (lockModalTimer) {
      clearInterval(lockModalTimer);
      lockModalTimer = null;
    }
  };

  modal.querySelector('#lockModalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  return modal;
}

function openLockModal(item) {
  const modal = ensureLockModal();
  const titleEl = modal.querySelector('#lockModalTitle');
  const daysEl = modal.querySelector('#lkDays');
  const hoursEl = modal.querySelector('#lkHours');
  const minsEl = modal.querySelector('#lkMinutes');
  const secsEl = modal.querySelector('#lkSeconds');

  titleEl.textContent = `Sobre del ${item.fullDateLabel}`;

  if (lockModalTimer) clearInterval(lockModalTimer);

  const updateCountdown = () => {
    const now = new Date();
    const diff = item.unlockDate - now;

    if (diff <= 0) {
      clearInterval(lockModalTimer);
      lockModalTimer = null;
      modal.classList.remove('open');
      buildAdventCalendar();
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minsEl.textContent = String(minutes).padStart(2, '0');
    secsEl.textContent = String(seconds).padStart(2, '0');
  };

  updateCountdown();
  lockModalTimer = setInterval(updateCountdown, 1000);

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function isDayLocked(unlockDate) {
  if (isPreviewMode()) return false;
  return new Date() < unlockDate;
}

function configurePortal(portal, item) {
  const locked = isDayLocked(item.unlockDate);
  const dayId = item.dayId || '';
  const isConstruction = CONSTRUCTION_DAY_IDS.has(dayId);
  const now = new Date();
  const isToday = !locked && !isConstruction && now >= item.unlockDate && isSameBogotaDay(now, item.unlockDate);
  const isCompleted = !locked && !isConstruction && Boolean(dayId && completedDayIds.has(dayId));

  portal.classList.toggle('is-locked', locked && !isConstruction);
  portal.classList.toggle('is-construction', isConstruction);
  portal.classList.toggle('is-today', isToday);
  portal.classList.toggle('is-completed', isCompleted);
  portal.dataset.unlockTs = String(item.unlockDate.getTime());
  if (dayId) portal.dataset.dayId = dayId;

  if (isConstruction) {
    const devHint = isPreviewMode();
    portal.innerHTML = `
      <span class="day-construction-pill">${devHint ? '🛠️ Dev' : '🛠️ Afinando'}</span>
      <span class="day-symbol">🚧</span>
      <span class="day-number">${item.day}</span>
      <span class="day-label">En obra</span>
    `;
  } else {
    const themeSym = item.useThemeSymbol ? getActiveThemeSymbol() : item.symbol;
    const frameHtml = locked ? '' : getPortalFrameHtml(getActiveThemeId(), isCompleted);
    const microTag = !locked && dayId && DAY_MICRO_TAGS[dayId]
      ? `<span class="day-micro-tag">${DAY_MICRO_TAGS[dayId]}</span>`
      : '';
    portal.innerHTML = `
      ${frameHtml}
      ${isToday ? '<span class="day-today-pill">✨ Hoy</span>' : ''}
      <span class="day-symbol" ${item.useThemeSymbol ? 'data-theme-symbol="1"' : ''}>${locked ? '🔒' : themeSym}</span>
      <span class="day-number">${item.day}</span>
      <span class="day-label">${locked ? 'Sellado' : item.month}</span>
      ${microTag}
    `;
  }

  portal.addEventListener('mouseenter', () => {
    if (window.emitCursedWave) {
      const rect = portal.getBoundingClientRect();
      window.emitCursedWave(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
    }
  });

  portal.addEventListener('click', (e) => {
    if (!isConstruction && isDayLocked(item.unlockDate)) {
      e.preventDefault();
      if (window.emitCursedWave) {
        const rect = portal.getBoundingClientRect();
        window.emitCursedWave(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
      }
      openLockModal(item);
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      if (window.emitCursedWave) {
        const rect = portal.getBoundingClientRect();
        window.emitCursedWave(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
      }
      navigateWithPortalVeil(portal.href, true);
    }
  });
}

function buildAdventCalendar() {
  if (!calendarGrid) return;
  calendarGrid.innerHTML = '';

  const existingRow = document.querySelector('.featured-days-row');
  if (existingRow) existingRow.remove();

  // 1. Fila superior: 28, 29 y 30 de noviembre
  const featuredRow = document.createElement('div');
  featuredRow.className = 'featured-days-row';

  NOVEMBER_DAYS.forEach((item, idx) => {
    const portal = document.createElement('a');
    portal.href = typeof window.withSiteVersion === 'function' ? window.withSiteVersion(item.file) : item.file;
    portal.className = `day-portal ${item.specialClass}`;
    portal.style.animationDelay = `${idx * 0.2}s`;

    configurePortal(portal, item);
    featuredRow.appendChild(portal);
  });

  calendarGrid.parentNode.insertBefore(featuredRow, calendarGrid);

  // 2. Cuadrícula del 1 al 24 de diciembre
  for (let day = 1; day <= DECEMBER_DAYS; day++) {
    const paddedDay = String(day).padStart(2, '0');
    const item = {
      day,
      dayId: `dia-${day}`,
      month: 'Diciembre',
      fullDateLabel: `${day} de Diciembre`,
      symbol: day % 2 === 0 ? '∞' : '✦',
      useThemeSymbol: day % 2 === 0,
      file: `dias/dia-${day}.html`,
      unlockDate: new Date(`2026-12-${paddedDay}T10:00:00-05:00`)
    };

    const portal = document.createElement('a');
    portal.href = typeof window.withSiteVersion === 'function' ? window.withSiteVersion(item.file) : item.file;
    portal.className = 'day-portal';
    portal.style.animationDelay = `${(day % 6) * 0.25}s`;

    configurePortal(portal, item);
    calendarGrid.appendChild(portal);
  }
}

buildAdventCalendar();

function countStoryCluesFromObj(obj) {
  if (!obj || typeof obj !== 'object') return 0;
  return STORY_CLUE_KEYS.filter((k) => Boolean(obj[k] && String(obj[k].answer || '').trim())).length;
}

function updateJourneyStrip() {
  const cluesEl = document.getElementById('journeyCluesPill');
  const nextEl = document.getElementById('journeyNextPill');

  if (cluesEl) {
    const localCount = countStoryCluesFromObj(readLocalStoryAnswers());
    if (!cluesEl.dataset.cloudSynced) {
      cluesEl.textContent = `📖 ${localCount} / 26 pistas para el 24`;
    }
  }

  if (nextEl) {
    const now = new Date();
    let nextDay = null;
    for (let d = 1; d <= DECEMBER_DAYS; d++) {
      const padded = String(d).padStart(2, '0');
      const dt = new Date(`2026-12-${padded}T10:00:00-05:00`);
      if (now < dt) {
        nextDay = { day: d, date: dt };
        break;
      }
    }
    if (!nextDay) {
      nextEl.textContent = '✨ ¡Todos los sobres están abiertos!';
    } else {
      const diff = nextDay.date - now;
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const timeStr = days > 0 ? `${days}d ${hours}h ${mins}m` : `${hours}h ${mins}m`;
      nextEl.textContent = `⏳ Día ${nextDay.day} abre en ${timeStr}`;
    }
  }
}

async function syncJourneyCluesFromCloud() {
  const cluesEl = document.getElementById('journeyCluesPill');
  if (!cluesEl || document.documentElement.classList.contains('auth-locked')) return;
  try {
    const res = await fetch(STORY_CLOUD_URL, { method: 'GET', cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    completedDayIds.clear();
    hydrateCompletedDaysFromObj(data);
    try {
      const mergedLocal = { ...readLocalStoryAnswers(), ...data };
      localStorage.setItem(STORY_LOCAL_KEY, JSON.stringify(mergedLocal));
    } catch {}
    const count = countStoryCluesFromObj(data);
    cluesEl.dataset.cloudSynced = '1';
    cluesEl.textContent = `📖 ${count} / 26 pistas para el 24`;
    if (typeof window.refreshCalendarThemeFrames === 'function') {
      window.refreshCalendarThemeFrames(getActiveThemeId());
    }
  } catch {}
}

updateJourneyStrip();
setTimeout(syncJourneyCluesFromCloud, 900);

// Transición suave al abrir "Mi Progreso" y memoria de scroll al volver al calendario
['openProgressBtn', 'journeyCluesPill'].forEach((id) => {
  const link = document.getElementById(id);
  if (!link) return;
  link.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigateWithPortalVeil(link.href, true);
  });
});

(function restoreCalendarScrollIfReturning() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('calendario') !== '1') return;
  let savedY = 0;
  try {
    savedY = parseInt(sessionStorage.getItem('manu_calendar_scroll_y') || '0', 10) || 0;
  } catch {}
  if (savedY <= 40) return;
  const applyScroll = () => {
    const stage = document.getElementById('calendarStage');
    if (stage && stage.classList.contains('active')) {
      window.scrollTo({ top: savedY, behavior: 'auto' });
      try { sessionStorage.removeItem('manu_calendar_scroll_y'); } catch {}
      return true;
    }
    return false;
  };
  if (!applyScroll()) {
    setTimeout(applyScroll, 120);
    setTimeout(applyScroll, 420);
  }
})();

// Revisa cada 30 segundos por si llegan las 10:00 a. m. mientras está abierto
setInterval(() => {
  updateJourneyStrip();
  const lockedPortals = Array.from(document.querySelectorAll('.day-portal.is-locked'));
  if (lockedPortals.length > 0) {
    const shouldRefresh = lockedPortals.some(
      (portal) => !isDayLocked(new Date(Number(portal.dataset.unlockTs)))
    );
    if (shouldRefresh) buildAdventCalendar();
  }
}, 30000);