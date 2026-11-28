const canvas = document.getElementById('cursedCanvas');
const ctx = canvas.getContext('2d');

let ambientParticles = [];
let burstParticles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Partículas ambientales constantes (movimiento lento tipo Vacío Inconmensurable)
function initAmbientParticles(count = 45) {
  const palette = ['rgba(56, 189, 248, 0.55)', 'rgba(168, 85, 247, 0.45)', 'rgba(255, 255, 255, 0.35)'];
  ambientParticles = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.2 + 0.8,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -Math.random() * 0.35 - 0.1,
    color: palette[Math.floor(Math.random() * palette.length)]
  }));
}
initAmbientParticles();

// Destello suave al interactuar con el sobre o los botones
window.emitCursedWave = function (x, y, amount = 35) {
  const colors = ['#38bdf8', '#a855f7', '#f43f5e', '#e0f2fe'];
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

  // Dibujar motas flotantes lentas
  for (const p of ambientParticles) {
    p.x += p.vx;
    p.y += p.vy;

    if (p.y < -10) p.y = canvas.height + 10;
    if (p.x < -10) p.x = canvas.width + 10;
    if (p.x > canvas.width + 10) p.x = -10;

    ctx.save();
    ctx.shadowBlur = 10;
    ctx.shadowColor = p.color;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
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
      ctx.shadowBlur = 14;
      ctx.shadowColor = b.color;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  requestAnimationFrame(renderLoop);
}
renderLoop();

// ================= EASTER EGG: SATORU CHIBI AL TOCAR +5 VECES =================
(function initGojoEasterEgg() {
  const GOJO_LINES = [
    '¿Tocas tanto la pantalla porque me buscabas? Tranquila, Manu, ya llegó el más fuerte a desearte feliz cumple ∞',
    'Con mis Seis Ojos puedo ver muchas cosas... y confirmo que la sonrisa de Manu es más poderosa que mi Vacío Inconmensurable.',
    'Pedro me pidió que vigilara este calendario, pero entre tú y yo: él se la pasa pensando en ti 24/7.',
    'Normalmente nadie atraviesa mi Infinito... excepto los abrazos de Manu. Esos tienen nivel Especial.',
    '¡Oye, Manu! Menos toques a la pantalla y más pedir deseos por tus 20 años. ¡Yo invito los dulces!',
    'Técnica Maldita: ¡Cumpleaños Épico! Efecto secundario: que Manu tenga el mejor día de todos.',
    '¿Sabías que Pedro programó todo esto solo para verte sonreír? Qué cursi... pero le quedó nivel Dios, ¿no?',
    'En el cielo y en la tierra, hoy la cumpleañera más top es Manu. Y lo dice Satoru Gojo, así que es ley.',
    '¡Alto ahí! Detecté exceso de curiosidad. Sigue abriendo los sobres, que lo mejor apenas empieza ✦',
    'Si alguien intenta arruinarte el día, le aplico un Púrpura. Hoy solo se vale celebrar tus 20, Manu.'
  ];

  const basePath = window.location.pathname.includes('/dias/') ? '../' : '';
  const wrapper = document.createElement('div');
  wrapper.className = 'gojo-easter-egg';
  wrapper.setAttribute('aria-live', 'polite');
  wrapper.innerHTML = `
    <div class="gojo-comic-bubble" title="Toca para otra frase">
      <span class="gojo-bubble-speaker">Satoru Gojo ∞</span>
      <p class="gojo-bubble-text" id="gojoBubbleText"></p>
    </div>
    <img
      src="${basePath}assets/img/gojo-chibi.webp"
      alt="Satoru Gojo chibi"
      class="gojo-chibi-runner"
    />
  `;

  document.body.appendChild(wrapper);

  const bubbleEl = wrapper.querySelector('.gojo-comic-bubble');
  const textEl = wrapper.querySelector('#gojoBubbleText');
  const imgEl = wrapper.querySelector('.gojo-chibi-runner');

  let tapCount = 0;
  let tapResetTimer = null;
  let hideTimer = null;
  let lastLineIndex = -1;
  let spawnCount = 0;

  function pickRandomLine() {
    let idx;
    do {
      idx = Math.floor(Math.random() * GOJO_LINES.length);
    } while (idx === lastLineIndex && GOJO_LINES.length > 1);
    lastLineIndex = idx;
    return GOJO_LINES[idx];
  }

  function showGojo(changeSide = true) {
    if (changeSide) {
      spawnCount++;
      wrapper.classList.toggle('from-left', spawnCount % 2 === 0);
    }

    textEl.textContent = pickRandomLine();

    // Reinicia la animación de la viñeta
    bubbleEl.style.animation = 'none';
    void bubbleEl.offsetWidth;
    bubbleEl.style.animation = '';

    wrapper.classList.add('active');

    if (window.emitCursedWave) {
      const x = wrapper.classList.contains('from-left') ? 80 : window.innerWidth - 80;
      window.emitCursedWave(x, window.innerHeight - 90, 26);
    }

    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      wrapper.classList.remove('active');
    }, 6500);
  }

  // Si toca a Satoru o su viñeta mientras está visible, dice otra frase al instante
  wrapper.addEventListener('click', (e) => {
    e.stopPropagation();
    showGojo(false);
  });

  // Cuenta toques en cualquier parte de la pantalla
  document.addEventListener('pointerdown', (e) => {
    if (wrapper.contains(e.target)) return;

    tapCount++;
    clearTimeout(tapResetTimer);
    tapResetTimer = setTimeout(() => {
      tapCount = 0;
    }, 3500);

    if (tapCount > 5) {
      tapCount = 0;
      showGojo(true);
    }
  });
})();