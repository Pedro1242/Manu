// ================= GUARDIA DE DÍA EN CONSTRUCCIÓN / SELLADO =================
(function initDayConstructionGuard() {
  const params = new URLSearchParams(window.location.search);
  const isPreview = params.get('preview') === '1';
  const forceShowGate = params.get('showgate') === '1';
  const isDevMode =
    window.__MANU_TEST_MODE__ === true ||
    Boolean(window.ManuAuth && typeof window.ManuAuth.isTestMode === 'function' && window.ManuAuth.isTestMode());

  // En Modo Dev o ?preview=1 se salta el bloqueo automáticamente (salvo ?showgate=1 para probar la pantalla)
  if ((isPreview || isDevMode) && !forceShowGate) return;

  const match = window.location.pathname.match(/\/(nov-(\d+)|dia-(\d+))\.html$/i);
  if (!match && !forceShowGate) return;

  let unlockDate = null;
  if (match && match[2]) {
    const dayNum = String(match[2]).padStart(2, '0');
    unlockDate = new Date(`2026-11-${dayNum}T10:00:00-05:00`);
  } else if (match && match[3]) {
    const dayNum = String(match[3]).padStart(2, '0');
    unlockDate = new Date(`2026-12-${dayNum}T10:00:00-05:00`);
  }

  const forcedConstruction = document.body?.dataset?.construction === 'true';
  const isLockedByDate = Boolean(unlockDate && new Date() < unlockDate);

  if (!forcedConstruction && !isLockedByDate && !forceShowGate) return;

  const CONSTRUCTION_GUARDS = {
    gojo: {
      themeClass: 'theme-gojo',
      imgSrc: '../assets/img/satoru-man1.png',
      imgAlt: 'Satoru Gojo avisando que la página está en construcción',
      badge: 'Satoru Gojo • Zona en Construcción',
      title: '¡Alto ahí, Manu! Esta página aún está en construcción 🚧',
      text: 'Pedro me dejó cuidando esta entrada con mi banderín de Tokio porque todavía está preparando los últimos detalles de este capítulo. ¡Vuelve cuando llegue su día!',
      symbol: '∞'
    },
    thor: {
      themeClass: 'theme-thor',
      imgSrc: '../assets/img/thor/thor-chibi.png',
      imgAlt: 'Thor custodiando el portal con Mjölnir',
      badge: 'Thor • Portal de Asgard Sellado',
      title: '¡Alto ahí, Manu! Ni siquiera con Mjölnir se abre todavía ⚡',
      text: 'Pedro me dejó custodiando este portal con mi martillo porque todavía está forjando los últimos detalles de este capítulo. ¡Vuelve cuando llegue la hora y lo abrimos con trueno!',
      symbol: '⚡'
    },
    tsukishima: {
      themeClass: 'theme-tsukishima',
      imgSrc: '../assets/img/themes/kei/kei-chibi.png',
      fallbackSrc: '../assets/img/themes/tsukishima/tsukishima-chibi-fallback.svg',
      imgAlt: 'Kei Tsukishima bloqueando la red de Karasuno',
      badge: 'Kei Tsukishima • Cancha de Karasuno Cerrada',
      title: 'Tsk… alto ahí, Manu. Este partido todavía no empieza 🌙🏐',
      text: 'Pedro me dejó bloqueando esta entrada con el #11 de Karasuno porque todavía está afinando los últimos detalles de este capítulo. Vuelve cuando suene el silbato.',
      symbol: '🌙'
    }
  };

  function resolveGuardKey() {
    const forcedGuard = String(params.get('guard') || '').trim().toLowerCase();
    if (forcedGuard && CONSTRUCTION_GUARDS[forcedGuard]) return forcedGuard;

    if (window.IndexThemes && typeof window.IndexThemes.getActiveTheme === 'function') {
      const active = window.IndexThemes.getActiveTheme();
      if (active && active.id && CONSTRUCTION_GUARDS[active.id]) return active.id;
    }

    const domTheme = String(
      document.body?.dataset?.indexTheme || document.documentElement?.dataset?.indexTheme || ''
    ).trim().toLowerCase();
    if (domTheme && CONSTRUCTION_GUARDS[domTheme]) return domTheme;

    try {
      const saved = String(localStorage.getItem('manu_active_theme_id_v1') || '').trim().toLowerCase();
      if (saved && CONSTRUCTION_GUARDS[saved]) return saved;
    } catch (e) {}

    return 'gojo';
  }

  const guard = CONSTRUCTION_GUARDS[resolveGuardKey()] || CONSTRUCTION_GUARDS.gojo;
  const backHref = typeof window.withSiteVersion === 'function'
    ? window.withSiteVersion('../index.html?calendario=1')
    : '../index.html?calendario=1';

  document.body.classList.add('is-under-construction');

  // Evita que suene la música del día mientras está en construcción
  const bgMusic = document.getElementById('dayBgMusic');
  if (bgMusic) {
    bgMusic.pause();
    bgMusic.removeAttribute('src');
  }

  const gate = document.createElement('div');
  gate.className = `construction-gate ${guard.themeClass}`;
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.innerHTML = `
    <div class="construction-stage">
      <img
        src="${guard.imgSrc}"
        ${guard.fallbackSrc ? `onerror="this.onerror=null;this.src='${guard.fallbackSrc}';"` : ''}
        alt="${guard.imgAlt}"
        class="satoru-full-figure"
      />
      <div class="construction-bubble">
        <span class="construction-badge">${guard.badge}</span>
        <h1 class="construction-title">${guard.title}</h1>
        <p class="construction-text">
          ${guard.text}
        </p>
        <div class="construction-countdown" id="constructionTimer" style="display:none;"></div>
        <br />
        <a href="${backHref}" class="construction-back-btn">← Volver al calendario</a>
      </div>
    </div>
  `;

  gate.addEventListener('click', (e) => e.stopPropagation());
  document.body.appendChild(gate);

  if (isLockedByDate) {
    const timerEl = gate.querySelector('#constructionTimer');
    timerEl.style.display = 'inline-block';

    const updateTimer = () => {
      const diff = unlockDate - new Date();
      if (diff <= 0) {
        window.location.reload();
        return;
      }
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      timerEl.textContent = `Se abre en ${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s ${guard.symbol}`;
    };

    updateTimer();
    setInterval(updateTimer, 1000);
  }
})();

// ================= BÓVEDA DE PISTAS PARA EL CUENTO DEL 24 DE DICIEMBRE =================
const CLOUD_API_URL = 'https://script.google.com/macros/s/AKfycbxBHfdHasn0zuCnAlrPsCqjlSMFBXIOvbfXymiN-5vSVVafuSnXONg5CdIxPFahj8Z-6w/exec';

const STORY_QUESTIONS = {
  'nov-28': {
    tag: 'Pista 01 • El inicio dulce',
    question: 'Para empezar a escribir tu cuento: ¿cuál es tu sabor de helado favorito?',
    placeholder: 'Ej. Ron con pasas, chocolate, frutos rojos...'
  },
  'nov-29': {
    tag: 'Pista 02 • Tu aura',
    question: '¿Cuál es tu color favorito o el que sientes que más te representa?',
    placeholder: 'Escribe tu color favorito...'
  },
  'nov-30': {
    tag: 'Pista 03 • Compañero de viaje',
    question: 'Si pudieras tener un animal compañero en una aventura, ¿cuál elegirías?',
    placeholder: 'Ej. Un gato negro, un lobo, un zorro...'
  },
  'dia-1': {
    tag: 'Pista 04 • El escenario',
    question: '¿Cuál es tu lugar favorito en el mundo para desconectarte?',
    placeholder: 'Ej. La playa de noche, un bosque con neblina...'
  },
  'dia-2': {
    tag: 'Pista 05 • Banda sonora',
    question: '¿Qué canción nunca te cansas de escuchar?',
    placeholder: 'Nombre de la canción...'
  },
  'dia-3': {
    tag: 'Pista 06 • El banquete',
    question: '¿Cuál es tu comida favorita en todo el mundo?',
    placeholder: 'Tu plato favorito...'
  },
  'dia-4': {
    tag: 'Pista 07 • Poción de energía',
    question: '¿Cuál es tu bebida favorita?',
    placeholder: 'Ej. Café frío, malteada, limonada de coco...'
  },
  'dia-5': {
    tag: 'Pista 08 • Naturaleza',
    question: '¿Cuál es tu flor o planta favorita?',
    placeholder: 'Ej. Girasoles, tulipanes, rosas...'
  },
  'dia-6': {
    tag: 'Pista 09 • La hora mágica',
    question: '¿Cuál es tu momento favorito del día?',
    placeholder: 'Ej. El atardecer, la madrugada, una tarde de lluvia...'
  },
  'dia-7': {
    tag: 'Pista 10 • Pantalla favorita',
    question: '¿Qué película o serie volverías a ver mil veces sin aburrirte?',
    placeholder: 'Tu peli o serie favorita...'
  },
  'dia-8': {
    tag: 'Pista 11 • Antojo',
    question: '¿Qué postre o dulce te arregla cualquier día pesado?',
    placeholder: 'Tu postre infalible...'
  },
  'dia-9': {
    tag: 'Pista 12 • Técnica especial',
    question: 'Si pudieras tener un superpoder o habilidad mágica, ¿cuál elegirías?',
    placeholder: 'Ej. Teletransportarme, detener el tiempo...'
  },
  'dia-10': {
    tag: 'Pista 13 • El clima',
    question: '¿Cuál es tu clima favorito?',
    placeholder: 'Ej. Frío con lluvia suave, noche estrellada...'
  },
  'dia-11': {
    tag: 'Pista 14 • Destino soñado',
    question: '¿Qué país o ciudad sueñas conocer algún día?',
    placeholder: 'Un lugar en el mapa...'
  },
  'dia-12': {
    tag: 'Pista 15 • Aromas',
    question: '¿Cuál es tu olor favorito?',
    placeholder: 'Ej. Tierra mojada, vainilla, café recién hecho...'
  },
  'dia-13': {
    tag: 'Pista 16 • Tu ritmo',
    question: '¿Cuál es tu plan tranquilo favorito?',
    placeholder: 'Tu plan ideal sin afán...'
  },
  'dia-14': {
    tag: 'Pista 17 • Fruto del bosque',
    question: '¿Cuál es tu fruta favorita?',
    placeholder: 'Tu fruta favorita...'
  },
  'dia-15': {
    tag: 'Pista 18 • Sello personal',
    question: '¿Qué palabra o frase sientes que dices muchísimo?',
    placeholder: 'Esa frase muy tuya...'
  },
  'dia-16': {
    tag: 'Pista 19 • Talento',
    question: '¿Qué actividad o hobby disfrutas más cuando tienes tiempo libre?',
    placeholder: 'Algo que amas hacer...'
  },
  'dia-17': {
    tag: 'Pista 20 • Amuleto',
    question: '¿Qué objeto siempre llevas contigo o sientes que te da suerte?',
    placeholder: 'Un accesorio, un libro, tus audífonos...'
  },
  'dia-18': {
    tag: 'Pista 21 • Ritmo',
    question: '¿Cuál es tu artista o género musical favorito?',
    placeholder: 'Tu artista o género...'
  },
  'dia-19': {
    tag: 'Pista 22 • Refugio',
    question: '¿Qué paisaje te transmite más paz?',
    placeholder: 'Describe ese paisaje...'
  },
  'dia-20': {
    tag: 'Pista 23 • Mañana perfecta',
    question: '¿Cuál sería tu desayuno ideal?',
    placeholder: 'Tu desayuno favorito...'
  },
  'dia-21': {
    tag: 'Pista 24 • Tu fuerza',
    question: '¿De qué cualidad tuya te sientes más orgullosa?',
    placeholder: 'Algo bonito de ti...'
  },
  'dia-22': {
    tag: 'Pista 25 • Estrella guía',
    question: '¿Qué deseo grande quieres cumplir en tus 20 años?',
    placeholder: 'Un sueño o meta...'
  },
  'dia-23': {
    tag: 'Pista 26 • Último detalle',
    question: '¿Qué cosa pequeña siempre logra sacarte una sonrisa?',
    placeholder: 'Un detalle sencillo...'
  }
};

const STORAGE_KEY = 'manu_advent_story_2026';

function hasCloudConfigured() {
  return CLOUD_API_URL && CLOUD_API_URL.startsWith('https://script.google.com/');
}

function normalizeDayKey(rawKey) {
  const k = String(rawKey || '').trim();
  if (!k) return '';
  if (Object.prototype.hasOwnProperty.call(STORY_QUESTIONS, k)) return k;
  const lower = k.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(STORY_QUESTIONS, lower)) return lower;
  // Google Sheets suele auto-convertir 'nov-28', 'nov-29', 'nov-30' en objetos Date
  const novMatch =
    k.match(/\bNov\s+(28|29|30)\b/i) ||
    k.match(/^\d{4}-11-(28|29|30)(?:T|$)/) ||
    k.match(/^(28|29|30)\/11\/\d{4}/);
  if (novMatch) return `nov-${novMatch[1]}`;
  return k;
}

function normalizeAnswersMap(rawMap) {
  const clean = {};
  Object.entries(rawMap || {}).forEach(([rawKey, val]) => {
    const key = normalizeDayKey(rawKey);
    if (!key || !val) return;
    clean[key] = val;
  });
  return clean;
}

function getLocalAnswers() {
  try {
    return normalizeAnswersMap(JSON.parse(localStorage.getItem(STORAGE_KEY)) || {});
  } catch {
    return {};
  }
}

function setLocalAnswers(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizeAnswersMap(data)));
}

async function fetchAllAnswers() {
  const localData = getLocalAnswers();
  if (!hasCloudConfigured()) return localData;

  try {
    const res = await fetch(CLOUD_API_URL);
    const cloudData = normalizeAnswersMap(await res.json());
    const merged = { ...localData, ...cloudData };
    setLocalAnswers(merged);
    return merged;
  } catch {
    return localData;
  }
}

async function saveDayAnswer(dayId, questionText, answerText) {
  const cleanAnswer = answerText.trim();
  const data = getLocalAnswers();
  data[dayId] = {
    question: questionText,
    answer: cleanAnswer,
    updatedAt: new Date().toISOString()
  };
  setLocalAnswers(data);

  if (!hasCloudConfigured()) return true;

  try {
    const res = await fetch(CLOUD_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        dayId,
        question: questionText,
        answer: cleanAnswer
      })
    });
    const result = await res.json();
    return Boolean(result.ok);
  } catch {
    return false;
  }
}

async function saveGameResult(dia, juego, resultado, detalle = '') {
  if (!hasCloudConfigured()) return true;
  try {
    await fetch(CLOUD_API_URL, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        tipo: 'juego',
        dia: String(dia || 'Calendario'),
        juego: String(juego || 'Minijuego'),
        resultado: String(resultado || ''),
        detalle: String(detalle || '')
      })
    });
    return true;
  } catch {
    return false;
  }
}
window.saveGameResult = saveGameResult;

function initDailyQuestionBox() {
  if (document.body.classList.contains('is-under-construction')) return;

  const container = document.getElementById('dailyQuestionBox');
  if (!container) return;

  const dayId = container.dataset.dayId;
  const config = STORY_QUESTIONS[dayId];
  if (!config) return;

  const localSaved = getLocalAnswers();
  const currentAnswer = localSaved[dayId]?.answer || '';
  const countStoryClues = (obj) =>
    Object.keys(obj || {}).filter((k) => Object.prototype.hasOwnProperty.call(STORY_QUESTIONS, k)).length;
  const totalSaved = countStoryClues(localSaved);

  container.innerHTML = `
    <div class="story-prompt-card">
      <span class="story-prompt-tag">${config.tag} • Cuento del 24 de Dic</span>
      <h3 class="story-prompt-title">${config.question}</h3>
      <p class="story-prompt-sub">
        Guarda tu respuesta aquí. El <strong>24 de diciembre</strong> todas tus pistas se unirán para crear tu propio cuento ∞
      </p>
      <div class="story-input-group">
        <input
          type="text"
          id="storyAnswerInput"
          class="story-answer-input"
          placeholder="${config.placeholder}"
          value="${currentAnswer.replace(/"/g, '&quot;')}"
          maxlength="160"
        />
        <button type="button" id="storySaveBtn" class="story-save-btn">
          ${currentAnswer ? 'Actualizar pista ✦' : 'Guardar pista ✦'}
        </button>
      </div>
      <div class="story-status-row">
        <span class="story-feedback" id="storyFeedback">
          ${currentAnswer ? '✓ Pista guardada en tu cuento' : `Pistas reunidas hasta hoy: ${totalSaved} / 26`}
        </span>
      </div>
    </div>
  `;

  const input = document.getElementById('storyAnswerInput');
  const saveBtn = document.getElementById('storySaveBtn');
  const feedback = document.getElementById('storyFeedback');

  fetchAllAnswers().then((cloudSaved) => {
    const cloudAnswer = cloudSaved[dayId]?.answer;
    const count = countStoryClues(cloudSaved);
    if (cloudAnswer && !input.value) {
      input.value = cloudAnswer;
      saveBtn.textContent = 'Actualizar pista ✦';
      feedback.textContent = '✓ Pista guardada en tu cuento';
    } else if (!input.value) {
      feedback.textContent = `Pistas reunidas hasta hoy: ${count} / 26`;
    }
  });

  const handleSave = async () => {
    const val = input.value.trim();
    if (!val) {
      feedback.textContent = 'Escribe una respuesta corta antes de guardar ✦';
      feedback.style.color = '#f43f5e';
      return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = 'Guardando...';

    await saveDayAnswer(dayId, config.question, val);
    const updatedCount = countStoryClues(getLocalAnswers());

    saveBtn.disabled = false;
    saveBtn.textContent = 'Actualizar pista ✦';
    feedback.style.color = '#38bdf8';
    feedback.textContent = `✓ ¡Pista guardada! Llevas ${updatedCount} de 26 pistas listas para el 24 de diciembre.`;

    const card = container.querySelector('.story-prompt-card');
    if (card) {
      card.classList.remove('is-just-saved');
      void card.offsetWidth;
      card.classList.add('is-just-saved');
    }
    if (typeof window.emitCursedWave === 'function') {
      const rect = saveBtn.getBoundingClientRect();
      const activeTheme = document.body?.dataset?.indexTheme || 'gojo';
      const palette = activeTheme === 'thor'
        ? ['#facc15', '#60a5fa', '#fef08a', '#38bdf8']
        : (activeTheme === 'tsukishima'
          ? ['#f97316', '#facc15', '#7dd3fc', '#fef08a']
          : ['#38bdf8', '#c084fc', '#f472b6', '#e0f2fe']);
      window.emitCursedWave(rect.left + rect.width / 2, rect.top + rect.height / 2, 34, palette);
    }
  };

  saveBtn.addEventListener('click', handleSave);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSave();
  });

  renderSequentialDayNav(container, dayId);
}

const ORDERED_DAYS_NAV = [
  { id: 'nov-28', label: '28 Nov', file: 'nov-28.html', unlock: '2026-11-28T10:00:00-05:00' },
  { id: 'nov-29', label: '29 Nov', file: 'nov-29.html', unlock: '2026-11-29T10:00:00-05:00' },
  { id: 'nov-30', label: '30 Nov', file: 'nov-30.html', unlock: '2026-11-30T10:00:00-05:00' },
  ...Array.from({ length: 24 }, (_, idx) => {
    const d = idx + 1;
    return {
      id: `dia-${d}`,
      label: `Día ${d}`,
      file: `dia-${d}.html`,
      unlock: `2026-12-${String(d).padStart(2, '0')}T10:00:00-05:00`
    };
  })
];

function renderSequentialDayNav(anchorEl, currentDayId) {
  if (!anchorEl || document.getElementById('daySequentialNav')) return;
  const idx = ORDERED_DAYS_NAV.findIndex((d) => d.id === currentDayId);
  if (idx === -1) return;

  const params = new URLSearchParams(window.location.search);
  const isDev =
    window.__MANU_TEST_MODE__ === true ||
    params.get('preview') === '1' ||
    Boolean(window.ManuAuth && typeof window.ManuAuth.isTestMode === 'function' && window.ManuAuth.isTestMode());
  const now = new Date();
  const isUnlocked = (entry) => Boolean(entry && (isDev || now >= new Date(entry.unlock)));

  const prevDay = idx > 0 && isUnlocked(ORDERED_DAYS_NAV[idx - 1]) ? ORDERED_DAYS_NAV[idx - 1] : null;
  const nextDay = idx < ORDERED_DAYS_NAV.length - 1 && isUnlocked(ORDERED_DAYS_NAV[idx + 1]) ? ORDERED_DAYS_NAV[idx + 1] : null;

  const toHref = (url) => (typeof window.withSiteVersion === 'function' ? window.withSiteVersion(url) : url);
  const calHref = toHref('../index.html?calendario=1');

  const nav = document.createElement('nav');
  nav.id = 'daySequentialNav';
  nav.className = 'day-seq-nav';
  nav.setAttribute('aria-label', 'Navegación entre capítulos');
  nav.innerHTML = `
    ${prevDay
      ? `<a class="day-seq-btn is-prev" href="${toHref(prevDay.file)}">← ${prevDay.label}</a>`
      : '<span class="day-seq-spacer"></span>'}
    <a class="day-seq-btn is-center" href="${calHref}">🗓️ Calendario</a>
    ${nextDay
      ? `<a class="day-seq-btn is-next" href="${toHref(nextDay.file)}">${nextDay.label} →</a>`
      : '<span class="day-seq-spacer"></span>'}
  `;
  anchorEl.insertAdjacentElement('afterend', nav);
}

initDailyQuestionBox();

// ================= TRANSICIÓN SUAVE DE SALIDA + REVELADO GPU AL SCROLL =================
(function initDayTransitionsAndReveal() {
  if (document.body.classList.contains('is-under-construction')) return;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function triggerPageExit(href) {
    if (!href) return;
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
    }, 170);
  }

  document.addEventListener('click', (e) => {
    const link = e.target && e.target.closest
      ? e.target.closest('a.back-portal-btn, a.day-seq-btn, a.construction-back-btn')
      : null;
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (!href || href.startsWith('#') || link.target === '_blank') return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    triggerPageExit(link.href);
  });

  if (prefersReduced || !('IntersectionObserver' in window)) return;

  const setupReveal = () => {
    const candidates = Array.from(document.querySelectorAll(
      '.day-wrapper > section, .day-wrapper > .daily-letter-card, .day-wrapper > .story-prompt-card, #dailyQuestionBox'
    )).filter((el) => !el.classList.contains('journey-step'));
    if (!candidates.length) return;

    const revealEl = (el, ioRef) => {
      el.classList.add('is-revealed');
      if (ioRef) ioRef.unobserve(el);
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealEl(entry.target, io);
        }
      });
    }, { threshold: 0, rootMargin: '160px 0px 160px 0px' });

    const revealInOrAboveView = () => {
      const vh = window.innerHeight || 800;
      candidates.forEach((el) => {
        if (el.classList.contains('is-revealed')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh + 160) {
          revealEl(el, io);
        }
      });
    };

    const vh = window.innerHeight || 800;
    candidates.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > vh * 0.95) {
        el.classList.add('manu-reveal');
        io.observe(el);
      }
    });

    // Si la página abrió tras auth-gate o se salta por ancla (#sec...), garantizar que nada quede oculto
    window.addEventListener('hashchange', () => setTimeout(revealInOrAboveView, 80), { passive: true });
    let scrollTick = false;
    window.addEventListener('scroll', () => {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        scrollTick = false;
        revealInOrAboveView();
      });
    }, { passive: true });

    if (document.documentElement.classList.contains('auth-locked') && 'MutationObserver' in window) {
      const mo = new MutationObserver(() => {
        if (!document.documentElement.classList.contains('auth-locked')) {
          mo.disconnect();
          setTimeout(revealInOrAboveView, 120);
        }
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }
    setTimeout(revealInOrAboveView, 900);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupReveal);
  } else {
    setupReveal();
  }
})();

// =========================================================================
// COORDINADOR GLOBAL DE AUDIO PARA TODOS LOS DÍAS
// Evita que la música de fondo (#dayBgMusic) tape videos, YouTube, notas de
// voz, radios o actividades con sonido propio.
// =========================================================================
(function initSmartDayAudioCoordinator() {
  if (window.__MANU_AUDIO_COORDINATOR__) return;
  window.__MANU_AUDIO_COORDINATOR__ = true;
  window.__MANU_AUDIO_LOCKED__ = false;

  let explicitOrbClick = false;
  let explicitOrbTimer = null;
  let autoPausedForMedia = false;
  let duckRestoreTimer = null;
  let duckFadeTimer = null;
  let savedVolumeBeforeDuck = null;

  function getBgEl() {
    return document.getElementById('dayBgMusic');
  }

  function getOrbEl() {
    return document.getElementById('audioToggle') || document.getElementById('soundOrbBtn');
  }

  function hasVisibleVideoIframe() {
    const frames = document.querySelectorAll(
      'iframe[src*="youtube"], iframe[src*="youtu.be"], iframe[src*="drive.google.com/file"]'
    );
    for (let i = 0; i < frames.length; i++) {
      const f = frames[i];
      const rect = f.getBoundingClientRect();
      const style = window.getComputedStyle(f);
      if (rect.width > 40 && rect.height > 40 && style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0') {
        return true;
      }
    }
    return false;
  }

  function hasPlayingForegroundMedia() {
    if (window.__MANU_AUDIO_LOCKED__) return true;
    const bg = getBgEl();
    const videos = document.querySelectorAll('video');
    for (let i = 0; i < videos.length; i++) {
      const v = videos[i];
      if (!v.paused && !v.ended && !v.muted) return true;
    }
    const audios = document.querySelectorAll('audio');
    for (let i = 0; i < audios.length; i++) {
      const a = audios[i];
      if (a === bg || a.id === 'podcastBgMusic') continue;
      if (!a.paused && !a.ended) return true;
    }
    if (hasVisibleVideoIframe()) return true;
    return false;
  }

  function pauseBgNow(markAuto = true) {
    const bg = getBgEl();
    if (!bg) return;
    if (!bg.paused) {
      if (markAuto) autoPausedForMedia = true;
      bg.pause();
    }
    const orb = getOrbEl();
    if (orb) orb.classList.remove('playing');
  }

  window.setDayAudioLock = function (locked, resumeOnUnlock = false) {
    window.__MANU_AUDIO_LOCKED__ = Boolean(locked);
    if (locked) {
      pauseBgNow(true);
    } else if (resumeOnUnlock && autoPausedForMedia && !hasPlayingForegroundMedia()) {
      autoPausedForMedia = false;
      const bg = getBgEl();
      if (bg && bg.paused && bg.getAttribute('src')) {
        bg.play().then(() => {
          const orb = getOrbEl();
          if (orb) orb.classList.add('playing');
        }).catch(() => {});
      }
    }
  };

  window.duckDayBgMusic = function (durationMs = 3400, targetVol = 0.09) {
    const bg = getBgEl();
    if (!bg || bg.paused) return;
    if (savedVolumeBeforeDuck === null && bg.volume > targetVol + 0.02) {
      savedVolumeBeforeDuck = bg.volume;
    }
    if (duckFadeTimer) { clearInterval(duckFadeTimer); duckFadeTimer = null; }
    bg.volume = Math.min(bg.volume, targetVol);

    if (duckRestoreTimer) clearTimeout(duckRestoreTimer);
    duckRestoreTimer = setTimeout(() => {
      if (!bg || savedVolumeBeforeDuck === null) return;
      const goal = savedVolumeBeforeDuck;
      savedVolumeBeforeDuck = null;
      if (bg.paused) {
        bg.volume = goal;
        return;
      }
      duckFadeTimer = setInterval(() => {
        if (!bg || bg.paused || bg.volume >= goal - 0.02) {
          if (bg) bg.volume = goal;
          clearInterval(duckFadeTimer);
          duckFadeTimer = null;
          return;
        }
        bg.volume = Math.min(goal, bg.volume + 0.03);
      }, 80);
    }, durationMs);
  };

  function bindBgGuard() {
    const bg = getBgEl();
    if (!bg || bg.__manuGuardBound) return;
    bg.__manuGuardBound = true;

    const nativePlay = bg.play.bind(bg);
    bg.play = function () {
      if (!explicitOrbClick && hasPlayingForegroundMedia()) {
        bg.pause();
        const orb = getOrbEl();
        if (orb) orb.classList.remove('playing');
        return Promise.resolve();
      }
      return nativePlay();
    };
  }

  document.addEventListener('pointerdown', (e) => {
    const orb = getOrbEl();
    if (orb && e.target && orb.contains(e.target)) {
      explicitOrbClick = true;
      window.__MANU_AUDIO_LOCKED__ = false;
      clearTimeout(explicitOrbTimer);
      explicitOrbTimer = setTimeout(() => { explicitOrbClick = false; }, 350);
    }
  }, true);

  document.addEventListener('play', (e) => {
    const target = e.target;
    if (!target || (target.tagName !== 'VIDEO' && target.tagName !== 'AUDIO')) return;
    const bg = getBgEl();
    if (target === bg || target.id === 'podcastBgMusic') return;
    if (target.tagName === 'VIDEO' && target.muted) return;
    pauseBgNow(true);
  }, true);

  document.addEventListener('ended', (e) => {
    const target = e.target;
    if (!target || target.tagName !== 'AUDIO') return;
    const bg = getBgEl();
    if (target === bg || target.id === 'podcastBgMusic') return;
    if (autoPausedForMedia && !hasPlayingForegroundMedia() && bg && bg.paused && bg.getAttribute('src')) {
      autoPausedForMedia = false;
      bg.play().then(() => {
        const orb = getOrbEl();
        if (orb) orb.classList.add('playing');
      }).catch(() => {});
    }
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindBgGuard);
  } else {
    bindBgGuard();
  }
})();

// ================= AVISO TEMÁTICO DE ACTIVIDADES EN PREPARACIÓN (GOJO / THOR) =================
(function initActivitiesWipNotice() {
  if (!document.body || document.body.dataset.activitiesWip !== 'true') return;

  const params = new URLSearchParams(window.location.search);
  const isPreview = params.get('preview') === '1';
  const isDevMode = () =>
    isPreview ||
    window.__MANU_TEST_MODE__ === true ||
    Boolean(window.ManuAuth && typeof window.ManuAuth.isTestMode === 'function' && window.ManuAuth.isTestMode());

  const dayMatch = window.location.pathname.match(/\/(nov-\d+|dia-\d+)\.html$/i);
  const dayId = (document.body.dataset.wipDay || (dayMatch ? dayMatch[1].toLowerCase() : '')).trim();

  const WIP_COPY = {
    'dia-21': {
      gojo: {
        kickerRole: 'Satoru Gojo',
        kickerState: 'Backstage en preparación',
        title: 'Estoy cuidando el Backstage mientras Pedro afina los videos',
        copy: 'Pedro todavía está terminando de preparar los videos y las sorpresas especiales de esta sala para que queden brutales. Mientras tanto, no te quedas con las manos vacías.',
        ready: 'Abajo ya están 100 % listos tu Cuponera VIP y la pregunta del cuento del Día 21 para que quede guardada en tu libro.'
      },
      thor: {
        kickerRole: 'Thor Odinson',
        kickerState: 'Forjando el Backstage',
        title: 'Custodio el Backstage mientras Pedro forja los videos',
        copy: 'Con Mjölnir en mano cuido esta sala mientras Pedro termina de grabar y pulir las sorpresas del canal para ti. Cuando esté listo, lo abriremos con trueno.',
        ready: 'Mientras tanto, tu Cuponera VIP y la pregunta del cuento del Día 21 ya están abiertas aquí abajo.'
      },
      primaryAction: { label: 'Responder la pregunta de hoy', target: '#dailyQuestionBox', focusInput: true },
      secondaryAction: { label: 'Ir a la Cuponera', target: '#infinityCouponsPanel' }
    },
    'dia-22': {
      gojo: {
        kickerRole: 'Satoru Gojo',
        kickerState: 'Observatorio en preparación',
        title: 'Calibrando las estrellas de este cielo',
        copy: 'Mantengo la cúpula guardada un ratito mientras Pedro termina de pulir las actividades especiales de este día para que disfrutes cada detalle.',
        ready: 'Aquí abajo ya puedes abrir tu Cuponera VIP y dejar tu pista del Día 22 para que entre en tu libro.'
      },
      thor: {
        kickerRole: 'Thor Odinson',
        kickerState: 'Alineando constelaciones',
        title: 'Alineando los cielos de los nueve reinos',
        copy: 'Guardo este observatorio bajo mi guardia mientras Pedro le da los últimos destellos a las sorpresas de hoy.',
        ready: 'Tu Cuponera VIP y la pregunta del cuento del Día 22 ya te esperan abiertas aquí abajo.'
      },
      primaryAction: { label: 'Responder la pregunta de hoy', target: '#dailyQuestionBox', focusInput: true },
      secondaryAction: { label: 'Ir a la Cuponera', target: '#infinityCouponsPanel' }
    },
    'dia-23': {
      gojo: {
        kickerRole: 'Satoru Gojo',
        kickerState: 'Víspera en preparación',
        title: 'Guardando las sorpresas de la Víspera',
        copy: 'A nada de abrir el gran final del 24, estoy cuidando esta galería mientras Pedro termina de afinar sus actividades especiales.',
        ready: 'Aquí abajo tienes tu Cuponera VIP y la última pregunta del cuento para completar tus 26 pistas.'
      },
      thor: {
        kickerRole: 'Thor Odinson',
        kickerState: 'Víspera bajo guardia',
        title: 'Últimos destellos antes del gran final',
        copy: 'Esta galería descansa bajo mi custodia mientras Pedro termina de forjar los detalles especiales de la víspera.',
        ready: 'Tu Cuponera VIP y la última pregunta del cuento ya están abiertas aquí abajo para cerrar tus pistas.'
      },
      primaryAction: { label: 'Responder la última pregunta', target: '#dailyQuestionBox', focusInput: true },
      secondaryAction: { label: 'Ir a la Cuponera', target: '#infinityCouponsPanel' }
    },
    'dia-24': {
      gojo: {
        kickerRole: 'Satoru Gojo',
        kickerState: 'Sorpresas extra en preparación',
        title: 'Tu Libro del Infinito ya está abierto arriba',
        copy: 'Ya puedes abrir y leer tu cuento completo con todas las pistas reales que dejaste en diciembre. Yo me quedo cuidando el escenario mientras Pedro termina de preparar los recuerdos extra del cierre.',
        ready: 'Disfruta tu Libro del Infinito arriba y tu Cuponera VIP aquí abajo; pronto se sumarán las sorpresas finales.'
      },
      thor: {
        kickerRole: 'Thor Odinson',
        kickerState: 'Forjando el cierre extra',
        title: 'Tu Libro del Infinito ya brilla arriba con honores',
        copy: 'El cuento completo con todas tus pistas del mes ya está listo para leer allá arriba. Mientras Pedro forja las sorpresas finales de cierre, yo custodio este rincón.',
        ready: 'Puedes volver a tu Libro del Infinito arriba o bajar a disfrutar tu Cuponera VIP aquí abajo.'
      },
      primaryAction: { label: 'Leer El Libro del Infinito', target: '#sec-libro' },
      secondaryAction: { label: 'Ir a la Cuponera', target: '#infinityCouponsPanel' }
    }
  };

  const DEFAULT_COPY = {
    gojo: {
      kickerRole: 'Satoru Gojo',
      kickerState: 'En preparación',
      title: 'Estoy cuidando esta sala mientras Pedro afina los detalles',
      copy: 'Las actividades especiales de hoy están terminándose de preparar para que queden increíbles.',
      ready: 'Mientras tanto, tu Cuponera VIP y la pregunta de hoy están listas aquí abajo.'
    },
    thor: {
      kickerRole: 'Thor Odinson',
      kickerState: 'Forjando detalles',
      title: 'Custodio esta sala mientras Pedro forja los últimos detalles',
      copy: 'Las actividades especiales de hoy se están afinando para abrirlas como se merecen.',
      ready: 'Mientras tanto, tu Cuponera VIP y la pregunta de hoy ya están disponibles aquí abajo.'
    },
    primaryAction: { label: 'Responder la pregunta de hoy', target: '#dailyQuestionBox', focusInput: true },
    secondaryAction: { label: 'Ir a la Cuponera', target: '#infinityCouponsPanel' }
  };

  const THEME_VISUALS = {
    gojo: {
      themeClass: 'theme-gojo',
      imgSrc: '../assets/img/satoru-man1.png',
      imgAlt: 'Satoru Gojo cuidando las actividades en preparación',
      fallbackSymbol: '∞'
    },
    thor: {
      themeClass: 'theme-thor',
      imgSrc: '../assets/img/thor/thor-chibi.png',
      imgAlt: 'Thor cuidando las actividades en preparación con Mjölnir',
      fallbackSymbol: '⚡'
    }
  };

  function resolveThemeKey() {
    const forced = String(params.get('guard') || '').trim().toLowerCase();
    if (forced && THEME_VISUALS[forced]) return forced;

    if (window.IndexThemes && typeof window.IndexThemes.getActiveTheme === 'function') {
      const active = window.IndexThemes.getActiveTheme();
      if (active && active.id && THEME_VISUALS[active.id]) return active.id;
    }

    const domTheme = String(
      document.body.dataset.indexTheme || document.documentElement.dataset.indexTheme || ''
    ).trim().toLowerCase();
    if (domTheme && THEME_VISUALS[domTheme]) return domTheme;

    try {
      const saved = String(localStorage.getItem('manu_active_theme_id_v1') || '').trim().toLowerCase();
      if (saved && THEME_VISUALS[saved]) return saved;
    } catch (e) {}

    return 'gojo';
  }

  function scrollToTarget(selector, focusInput) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (focusInput) {
      setTimeout(() => {
        const input = el.querySelector('textarea, input[type="text"]');
        if (input && typeof input.focus === 'function') input.focus({ preventScroll: true });
      }, 420);
    }
  }

  function renderWipNotice() {
    const host = document.getElementById('dayWipNotice');
    if (!host) return;

    const themeKey = resolveThemeKey();
    const visual = THEME_VISUALS[themeKey] || THEME_VISUALS.gojo;
    const dayData = WIP_COPY[dayId] || DEFAULT_COPY;
    const text = dayData[themeKey] || dayData.gojo;
    const showDevControls = isDevMode();
    const revealed = document.body.classList.contains('wip-dev-revealed');

    host.className = 'day-wip-shell';
    host.setAttribute('data-no-gojo', '1');
    host.innerHTML = `
      <section class="day-wip-card ${visual.themeClass}" aria-label="Aviso de actividades en preparación">
        <div class="day-wip-figure-wrap">
          <img
            src="${visual.imgSrc}"
            alt="${visual.imgAlt}"
            class="day-wip-figure"
            loading="eager"
            decoding="async"
          />
          <div class="day-wip-figure-fallback" aria-hidden="true">${visual.fallbackSymbol}</div>
        </div>
        <div class="day-wip-content">
          <div class="day-wip-kicker">
            <span>${text.kickerRole}</span>
            <span aria-hidden="true">·</span>
            <span>${text.kickerState}</span>
          </div>
          <h2 class="day-wip-title">${text.title}</h2>
          <p class="day-wip-copy">${text.copy}</p>
          <p class="day-wip-ready-note">${text.ready}</p>
          <div class="day-wip-actions">
            <button type="button" class="day-wip-btn day-wip-btn-primary" data-wip-jump="${dayData.primaryAction.target}" data-wip-focus="${dayData.primaryAction.focusInput ? '1' : '0'}">${dayData.primaryAction.label}</button>
            <button type="button" class="day-wip-btn day-wip-btn-secondary" data-wip-jump="${dayData.secondaryAction.target}" data-wip-focus="0">${dayData.secondaryAction.label}</button>
          </div>
        </div>
      </section>
      ${showDevControls ? `
        <div class="day-wip-dev-bar" data-no-gojo="1">
          <span>${revealed ? 'Modo Dev: estás viendo las actividades ocultas para testear.' : 'Modo Dev: estás viendo el aviso tal como lo ve Manu.'}</span>
          <button type="button" class="day-wip-dev-toggle" id="dayWipDevToggleBtn">
            ${revealed ? 'Volver a vista de Manu' : 'Ver actividades ocultas'}
          </button>
        </div>
      ` : ''}
    `;

    const imgEl = host.querySelector('.day-wip-figure');
    const wrapEl = host.querySelector('.day-wip-figure-wrap');
    if (imgEl && wrapEl) {
      imgEl.addEventListener('error', () => {
        wrapEl.classList.add('is-fallback');
      });
    }

    host.querySelectorAll('[data-wip-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-wip-jump');
        const shouldFocus = btn.getAttribute('data-wip-focus') === '1';
        scrollToTarget(target, shouldFocus);
      });
    });

    const devBtn = host.querySelector('#dayWipDevToggleBtn');
    if (devBtn) {
      devBtn.addEventListener('click', () => {
        const nextRevealed = !document.body.classList.contains('wip-dev-revealed');
        document.body.classList.toggle('wip-dev-revealed', nextRevealed);
        renderWipNotice();
        if (nextRevealed) {
          window.dispatchEvent(new Event('resize'));
          setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
        }
      });
    }
  }

  function mount() {
    renderWipNotice();
    if (window.MutationObserver && document.body) {
      let lastTheme = resolveThemeKey();
      const obs = new MutationObserver(() => {
        const current = resolveThemeKey();
        if (current !== lastTheme) {
          lastTheme = current;
          renderWipNotice();
        }
      });
      obs.observe(document.body, { attributes: true, attributeFilter: ['data-index-theme'] });
    }
    window.addEventListener('storage', (e) => {
      if (e.key === 'manu_active_theme_id_v1') renderWipNotice();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();