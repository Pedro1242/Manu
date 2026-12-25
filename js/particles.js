const canvas = document.getElementById('cursedCanvas');
const ctx = canvas.getContext('2d');

let ambientParticles = [];
let burstParticles = [];

let isMobileViewport = window.innerWidth <= 768;
const isCompactMobile = () => isMobileViewport;
let lastCanvasW = 0;
let lastCanvasH = 0;
let particlesRafId = null;

function resizeCanvas(force = false) {
  const targetW = window.innerWidth;
  isMobileViewport = targetW <= 768;
  // En celular usa la altura máxima estable para evitar realojar el canvas al ocultarse la barra del navegador
  const targetH = isCompactMobile()
    ? Math.max(window.innerHeight, window.screen ? window.screen.height : window.innerHeight)
    : window.innerHeight;

  if (!force && lastCanvasW > 0 && Math.abs(targetW - lastCanvasW) < 4 && Math.abs(targetH - lastCanvasH) < 180) {
    return;
  }
  lastCanvasW = targetW;
  lastCanvasH = targetH;
  canvas.width = targetW;
  canvas.height = targetH;
}
window.addEventListener('resize', () => resizeCanvas(false));
window.addEventListener('orientationchange', () => setTimeout(() => resizeCanvas(true), 220));
resizeCanvas(true);

// Partículas ambientales constantes (movimiento lento tipo Vacío Inconmensurable)
let currentParticlePalette = ['rgba(56, 189, 248, 0.55)', 'rgba(168, 85, 247, 0.45)', 'rgba(255, 255, 255, 0.35)'];

function initAmbientParticles(count = isCompactMobile() ? 26 : 45) {
  ambientParticles = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.2 + 0.8,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -Math.random() * 0.35 - 0.1,
    color: currentParticlePalette[Math.floor(Math.random() * currentParticlePalette.length)]
  }));
}
initAmbientParticles();

window.setParticlePalette = function (palette) {
  if (!Array.isArray(palette) || palette.length === 0) return;
  currentParticlePalette = [...palette];
  ambientParticles.forEach((p, idx) => {
    p.color = currentParticlePalette[idx % currentParticlePalette.length];
  });
};

// Destello suave al interactuar con el sobre o los botones
window.emitCursedWave = function (x, y, amount = 35, customColors) {
  const colors = Array.isArray(customColors) && customColors.length
    ? customColors
    : ['#38bdf8', '#a855f7', '#f43f5e', '#e0f2fe'];
  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 2.4 + 0.6;
    burstParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: Math.random() * 3 + 1.2,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.9,
      decay: Math.random() * 0.012 + 0.006
    });
  }
};

function renderLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dibujar motas flotantes lentas (en móvil evita shadowBlur costoso en GPU)
  const useShadow = !isCompactMobile();
  for (const p of ambientParticles) {
    p.x += p.vx;
    p.y += p.vy;

    if (p.y < -10) p.y = canvas.height + 10;
    if (p.x < -10) p.x = canvas.width + 10;
    if (p.x > canvas.width + 10) p.x = -10;

    if (useShadow) {
      ctx.save();
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Dibujar ondas de interacción
  for (let i = burstParticles.length - 1; i >= 0; i--) {
    const b = burstParticles[i];
    b.x += b.vx;
    b.y += b.vy;
    b.vx *= 0.98;
    b.vy *= 0.98;
    b.alpha -= b.decay;

    if (b.alpha <= 0) {
      burstParticles.splice(i, 1);
    } else {
      ctx.save();
      ctx.globalAlpha = b.alpha;
      if (useShadow) {
        ctx.shadowBlur = 14;
        ctx.shadowColor = b.color;
      }
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  if (!document.hidden) {
    particlesRafId = requestAnimationFrame(renderLoop);
  } else {
    particlesRafId = null;
  }
}

function startParticlesLoop() {
  if (particlesRafId || document.hidden) return;
  particlesRafId = requestAnimationFrame(renderLoop);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (particlesRafId) {
      cancelAnimationFrame(particlesRafId);
      particlesRafId = null;
    }
  } else {
    startParticlesLoop();
  }
});

startParticlesLoop();

// ================= EASTER EGG MODULAR: CHIBI SEGÚN TEMÁTICA ACTIVA (GOJO / THOR / FUTUROS) =================
(function initCompanionEasterEgg() {
  window.CHIBI_COMPANIONS = window.CHIBI_COMPANIONS || {};

  const isDayPage = /\/dias\//i.test(window.location.pathname);
  const basePath = isDayPage ? '../' : '';
  const loadedScripts = {};
  const decksById = {};
  const lastIndexById = {};

  function resolveInitialCompanionId() {
    if (/dia-16\.html/i.test(window.location.pathname)) return 'thor';
    if (/dia-21\.html/i.test(window.location.pathname)) return 'tsukishima';
    const bodyTheme = document.body && document.body.dataset && document.body.dataset.indexTheme;
    if (bodyTheme) return bodyTheme;
    try {
      return (
        localStorage.getItem('manu_active_theme_id_v1') ||
        localStorage.getItem('manu_index_last_theme_v1') ||
        'gojo'
      );
    } catch {
      return 'gojo';
    }
  }

  let activeCompanionId = resolveInitialCompanionId();

  function loadCompanionScript(id) {
    const cleanId = String(id || 'gojo').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (window.CHIBI_COMPANIONS[cleanId]) {
      return Promise.resolve(window.CHIBI_COMPANIONS[cleanId]);
    }
    if (loadedScripts[cleanId]) {
      return loadedScripts[cleanId];
    }

    loadedScripts[cleanId] = new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = `${basePath}js/companions/${cleanId}.js?v=1`;
      script.async = true;
      script.onload = () => resolve(window.CHIBI_COMPANIONS[cleanId] || null);
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });

    return loadedScripts[cleanId];
  }

  function loadChibiImage(imgEl, candidates) {
    const list = (Array.isArray(candidates) ? candidates : []).map((p) =>
      /^(https?:|data:|\/|\.\.\/)/i.test(p) ? p : basePath + p
    );
    let idx = 0;
    function tryNext() {
      if (idx >= list.length) {
        imgEl.onerror = null;
        return;
      }
      imgEl.src = list[idx++];
    }
    imgEl.onerror = tryNext;
    tryNext();
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'gojo-easter-egg';
  wrapper.setAttribute('aria-live', 'polite');
  wrapper.innerHTML = `
    <div class="gojo-comic-bubble" title="Toca para otra frase">
      <span class="gojo-bubble-speaker" id="chibiBubbleSpeaker">Satoru Gojo ∞</span>
      <p class="gojo-bubble-text" id="gojoBubbleText"></p>
    </div>
    <img
      src="${basePath}assets/img/gojo-chibi.webp"
      alt="Compañero chibi"
      class="gojo-chibi-runner"
      id="chibiRunnerImg"
    />
  `;

  document.body.appendChild(wrapper);

  const bubbleEl = wrapper.querySelector('.gojo-comic-bubble');
  const speakerEl = wrapper.querySelector('#chibiBubbleSpeaker');
  const textEl = wrapper.querySelector('#gojoBubbleText');
  const imgEl = wrapper.querySelector('#chibiRunnerImg');

  let tapCount = 0;
  let tapResetTimer = null;
  let hideTimer = null;
  let spawnCount = 0;
  let appliedVisualId = '';

  function applyCompanionVisuals(comp) {
    if (!comp || appliedVisualId === comp.id) return;
    appliedVisualId = comp.id;
    wrapper.dataset.companion = comp.id;
    if (speakerEl) {
      speakerEl.textContent = comp.speaker || 'Satoru Gojo ∞';
      if (comp.accentColor) speakerEl.style.color = comp.accentColor;
    }
    if (bubbleEl) {
      if (comp.borderColor) bubbleEl.style.borderColor = comp.borderColor;
      if (comp.glowColor) bubbleEl.style.boxShadow = `0 14px 36px rgba(0, 0, 0, 0.72), 0 0 24px ${comp.glowColor}`;
    }
    if (imgEl) {
      imgEl.alt = comp.alt || comp.speaker || 'Chibi';
      loadChibiImage(imgEl, comp.imageCandidates);
    }
  }

  function pickNextLine(comp) {
    const lines = Array.isArray(comp && comp.lines) && comp.lines.length
      ? comp.lines
      : ['¡Hola, Manu! Sigue disfrutando tu calendario ∞'];
    const id = comp.id || 'gojo';

    if (!Array.isArray(decksById[id]) || decksById[id].length === 0) {
      const last = lastIndexById[id];
      decksById[id] = lines.map((_, i) => i).filter((i) => i !== last);
      if (decksById[id].length === 0) decksById[id] = [0];
    }

    const randPos = Math.floor(Math.random() * decksById[id].length);
    const chosenIndex = decksById[id].splice(randPos, 1)[0];
    lastIndexById[id] = chosenIndex;
    return lines[chosenIndex];
  }

  async function resolveActiveCompanion() {
    let comp = await loadCompanionScript(activeCompanionId);
    if (!comp && activeCompanionId !== 'gojo') {
      comp = await loadCompanionScript('gojo');
    }
    return comp;
  }

  async function showCompanion(changeSide = true) {
    const comp = await resolveActiveCompanion();
    if (!comp) return;

    applyCompanionVisuals(comp);

    if (changeSide) {
      spawnCount++;
      wrapper.classList.toggle('from-left', spawnCount % 2 === 0);
    }

    textEl.textContent = pickNextLine(comp);

    bubbleEl.style.animation = 'none';
    void bubbleEl.offsetWidth;
    bubbleEl.style.animation = '';

    wrapper.classList.add('active');

    if (window.emitCursedWave) {
      const x = wrapper.classList.contains('from-left') ? 80 : window.innerWidth - 80;
      window.emitCursedWave(x, window.innerHeight - 90, 26, comp.waveColors);
    }

    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      wrapper.classList.remove('active');
    }, 11500);
  }

  window.setActiveChibiCompanion = function (themeId) {
    if (!themeId) return;
    activeCompanionId = String(themeId).toLowerCase();
    loadCompanionScript(activeCompanionId).then((comp) => {
      if (comp) {
        applyCompanionVisuals(comp);
      } else {
        loadCompanionScript('gojo').then((fallback) => fallback && applyCompanionVisuals(fallback));
      }
    });
  };

  // Precarga silenciosa del compañero activo
  window.setActiveChibiCompanion(activeCompanionId);

  wrapper.addEventListener('click', (e) => {
    e.stopPropagation();
    showCompanion(false);
  });

  document.addEventListener('pointerdown', (e) => {
    const target = e.target;
    if (!target || wrapper.contains(target)) return;

    // No interrumpir juegos multitap, botones, canvas ni controles interactivos
    if (
      target.closest(
        'canvas, button, a, input, textarea, select, label, audio, video, [role="button"], .f1-activity-card, .salt-canvas-wrap, .emf-radar-box, .game-arena, [data-no-gojo]'
      )
    ) {
      return;
    }

    tapCount++;
    clearTimeout(tapResetTimer);
    tapResetTimer = setTimeout(() => {
      tapCount = 0;
    }, 3500);

    if (tapCount > 5) {
      tapCount = 0;
      showCompanion(true);
    }
  });
})();