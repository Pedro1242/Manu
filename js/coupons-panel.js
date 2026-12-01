/* ================= MOTOR MODULAR: CUPONERA DEL INFINITO ================= */
(function () {
  const container = document.getElementById('infinityCouponsPanel');
  if (!container) return;

  // URL oficial de Google Apps Script
  const SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbxBHfdHasn0zuCnAlrPsCqjlSMFBXIOvbfXymiN-5vSVVafuSnXONg5CdIxPFahj8Z-6w/exec';

  const isPreviewMode = new URLSearchParams(window.location.search).get('preview') === '1';
  const STORAGE_KEY = isPreviewMode ? 'manu_coupons_test_sandbox_v2' : 'manu_coupons_wallet_v2';
  const COOKIE_KEY = isPreviewMode ? 'manu_cpn_test_v2' : 'manu_cpn_prod_v2';
  const COOLDOWN_MS = 6 * 60 * 60 * 1000; // 6 horas exactas
  const MAX_PER_DAY = 2;

  // Catálogo de 50 cupones variados (25 días x 2 cupones/día = 0 repeticiones hasta el 24 de dic)
  const COUPONS_DECK = [
    { id: 1, cat: 'Sinceridad Total', emoji: '🔮', title: 'Pregunta con 100% Sinceridad', desc: 'Válido para hacerme cualquier pregunta y recibir una respuesta totalmente honesta, sin filtros ni rodeos.' },
    { id: 2, cat: 'Humor & Confianza', emoji: '😈', title: 'Bullying Libre Todo el Día', desc: 'Válido para molestarme, hacerme bromas o burlarte de mí hoy sin que tenga derecho a enojarme.' },
    { id: 3, cat: 'Talento Vocal', emoji: '🎤', title: 'Cantar en Audio tu Canción', desc: 'Elige la canción que quieras y te mando una nota de voz cantándola especialmente para ti.' },
    { id: 4, cat: 'Deseos del Infinito', emoji: '🌠', title: 'Confesar un Deseo', desc: 'Válido para pedirme o contarme un deseo que tengas este mes y buscar cómo hacerlo realidad.' },
    { id: 5, cat: 'Carta Blanca', emoji: '🃏', title: 'Pregunta Libre Sin Escapatoria', desc: 'Pregunta absolutamente lo que quieras; tengo prohibido decir "paso" o cambiar de tema.' },
    { id: 6, cat: 'Metas & Futuro', emoji: '🌙', title: 'Contar tu Mayor Sueño', desc: 'Un espacio dedicado a escuchar tu mayor sueño y hablar de cómo voy a estar ahí apoyándote.' },
    { id: 7, cat: 'Modo Freestyle', emoji: '🎙️', title: 'Improvisación en Vivo', desc: 'Válido para pedirme que improvise un rap, poema o historia loca en audio en menos de 2 minutos.' },
    { id: 8, cat: 'Soundtrack', emoji: '🎧', title: 'Pedir tu Canción Favorita', desc: 'Me pides tu canción favorita del momento, la escucho completa y te mando mi reacción.' },
    { id: 9, cat: 'Antojo Real', emoji: '🍓', title: 'Vale por tu Antojo Favorito', desc: 'Canjeable por un café, postre o snack que se te antoje la próxima vez que nos veamos.' },
    { id: 10, cat: 'Expansión ∞', emoji: '∞', title: 'Te Doy la Razón Automáticamente', desc: 'Úsalo en cualquier debate o conversación de hoy y automáticamente ganas la discusión.' },
    { id: 11, cat: 'Sinceridad Total', emoji: '💌', title: 'Tres Cosas que Admiro de Ti', desc: 'Te digo con total sinceridad tres cosas de tu forma de ser que me encantan.' },
    { id: 12, cat: 'Humor & Confianza', emoji: '📸', title: 'Foto Random al Instante', desc: 'Apenas lo canjees, tengo que enviarte una foto de lo que estoy haciendo en ese preciso segundo.' },
    { id: 13, cat: 'Talento Vocal', emoji: '🎶', title: 'Dedicatoria Musical Sorpresa', desc: 'Te envío una canción que me recuerde a ti explicándote exactamente por qué la elegí.' },
    { id: 14, cat: 'Planes Juntos', emoji: '🚌', title: 'Copiloto Oficial de Ruta', desc: 'Yo me encargo de la música, la charla y los snacks en nuestro próximo trayecto juntos.' },
    { id: 15, cat: 'Humor & Confianza', emoji: '🏷️', title: 'Apodo Oficial por 24 Horas', desc: 'Tú eliges el apodo con el que tengo que llamarte (o llamarme) durante todo un día.' },
    { id: 16, cat: 'Sinceridad Total', emoji: '🕯️', title: 'Confesión Nocturna', desc: 'Te cuento algo personal o una anécdota que casi nadie sabe de mí.' },
    { id: 17, cat: 'Modo Freestyle', emoji: '✍️', title: 'Poema Express para Manu', desc: 'Me das 3 palabras al azar y te escribo un poema corto improvisado con ellas.' },
    { id: 18, cat: 'Deseos del Infinito', emoji: '🎬', title: 'Noche de Película o Serie', desc: 'Tú eliges qué vemos (en cine o por videollamada) sin que yo pueda quejarme.' },
    { id: 19, cat: 'Apoyo Total', emoji: '📚', title: 'Rescate en Noche de Estudio', desc: 'Válido para acompañarte por Meet, ayudarte a buscar info o hacerte barra mientras estudias.' },
    { id: 20, cat: 'Humor & Confianza', emoji: '😂', title: 'Anécdota Vergonzosa Mía', desc: 'Te cuento con lujo de detalles un momento en el que pasé mucha pena.' },
    { id: 21, cat: 'Talento Vocal', emoji: '🗣️', title: 'Imitación en Nota de Voz', desc: 'Elige un personaje, acento o frase famosa y te mando un audio imitándolo.' },
    { id: 22, cat: 'Sinceridad Total', emoji: '✨', title: 'Primera Impresión Honesta', desc: 'Te cuento qué fue lo primero que pensé de ti cuando empezamos a hablar.' },
    { id: 23, cat: 'Planes Juntos', emoji: '☕', title: 'Tarde de Café y Chisme', desc: 'Cupón oficial para sentarnos a ponernos al día de todo sin mirar el reloj.' },
    { id: 24, cat: 'Humor & Confianza', emoji: '🎭', title: '15 Minutos Solo Emojis', desc: 'Durante 15 minutos solo puedo responderte usando emojis mientras tú me preguntas cosas.' },
    { id: 25, cat: 'Soundtrack', emoji: '🎵', title: 'Mini Playlist Personalizada', desc: 'Te armo una lista de 5 canciones elegidas especialmente para tu vibra de hoy.' },
    { id: 26, cat: 'Carta Blanca', emoji: '🎲', title: 'Verdad o Reto por Chat', desc: 'Tú decides si me toca responder una verdad incómoda o cumplir un reto rápido.' },
    { id: 27, cat: 'Deseos del Infinito', emoji: '🧭', title: 'Tú Eliges el Próximo Plan', desc: 'Cero excusas: tú propones a dónde vamos o qué hacemos y yo me apunto.' },
    { id: 28, cat: 'Modo Gojo', emoji: '🔵', title: 'Audio Motivacional Estilo Gojo', desc: 'Te mando una nota de voz recordándote por qué eres imparable a tus 20 años.' },
    { id: 29, cat: 'Humor & Confianza', emoji: '🛡️', title: 'Defensa Incondicional', desc: 'Hoy te doy la razón y te defiendo en cualquier chisme o situación del día.' },
    { id: 30, cat: 'Metas & Futuro', emoji: '🚀', title: 'Plan de Conquista 2027', desc: 'Hablamos de tus próximos proyectos y anotamos metas para celebrarlas cuando las cumplas.' },
    { id: 31, cat: 'Talento Vocal', emoji: '🎸', title: 'Coro a Todo Pulmón', desc: 'Me pides el coro de una canción intensa y te lo mando cantado con sentimiento.' },
    { id: 32, cat: 'Planes Juntos', emoji: '📷', title: 'Selfie Obligatoria Juntos', desc: 'Válido para tomarnos una foto nueva la próxima vez que coincidamos.' },
    { id: 33, cat: 'Sinceridad Total', emoji: '🌌', title: 'Lo Mejor de Esta Semana Contigo', desc: 'Te digo cuál fue mi momento o conversación favorita contigo de los últimos días.' },
    { id: 34, cat: 'Humor & Confianza', emoji: '🧩', title: 'Sticker Personalizado', desc: 'Te creo o consigo un sticker épico basado en alguna frase o cara tuya.' },
    { id: 35, cat: 'Apoyo Total', emoji: '🫂', title: 'Modo Escucha Sin Juzgar', desc: 'Para cuando necesites desahogarte de cualquier tema con total confianza.' },
    { id: 36, cat: 'Modo Freestyle', emoji: '📖', title: 'Cuento Corto Contigo de Heroína', desc: 'Invento una mini historia de 1 minuto donde tú eres la protagonista principal.' },
    { id: 37, cat: 'Antojo Real', emoji: '🍦', title: 'Helado o Postre Pendiente', desc: 'Canjeable por un helado o algo dulce cuando salgamos a caminar.' },
    { id: 38, cat: 'Carta Blanca', emoji: '❓', title: 'Doble Pregunta Rápida', desc: 'Tienes derecho a hacerme dos preguntas seguidas y debo responder en menos de 1 minuto.' },
    { id: 39, cat: 'Humor & Confianza', emoji: '⚖️', title: 'Prohibido Decir "No Sé"', desc: 'Hoy me toca elegir comida, música o plan sin poder responder "lo que tú quieras".' },
    { id: 40, cat: 'Expansión ∞', emoji: '💎', title: 'Comodín Repetir Cupón', desc: 'Válido para volver a usar cualquiera de los cupones que ya hayas desbloqueado antes.' },
    { id: 41, cat: 'Talento Vocal', emoji: '🎼', title: 'Tararear Adivina la Canción', desc: 'Te mando un audio tarareando una canción y si la adivinas te debo un dulce.' },
    { id: 42, cat: 'Sinceridad Total', emoji: '🌟', title: 'Un Recuerdo Tuyo Favorito', desc: 'Te cuento cuál es uno de los recuerdos más bonitos que guardo contigo.' },
    { id: 43, cat: 'Humor & Confianza', emoji: '👑', title: 'Reina del Día', desc: 'Hoy se hace todo exactamente en el orden y horario que tú digas.' },
    { id: 44, cat: 'Modo Freestyle', emoji: '🎤', title: 'Payada o Rima Improvisada', desc: 'Te mando un audio rimando sobre cómo estuvo tu día hoy.' },
    { id: 45, cat: 'Deseos del Infinito', emoji: '🎁', title: 'Mini Detalle Sorpresa', desc: 'Válido para recibir un detalle pequeño pensado especialmente en ti la próxima vez que nos veamos.' },
    { id: 46, cat: 'Carta Blanca', emoji: '🔎', title: 'Curiosidad Sin Límite', desc: 'Puedes revisarme mi playlist o galería reciente para responder una duda tuya.' },
    { id: 47, cat: 'Apoyo Total', emoji: '⚡', title: 'Recarga de Energía Express', desc: 'Me avisas si estás cansada o estresada y me encargo de subirte el ánimo como sea.' },
    { id: 48, cat: 'Planes Juntos', emoji: '🌅', title: 'Caminata sin Prisa', desc: 'Salir a caminar, hablar de la vida y despejar la mente sin mirar el reloj.' },
    { id: 49, cat: 'Humor & Confianza', emoji: '🎯', title: 'Reto a Elección de Manu', desc: 'Me pones un reto sano y divertido por chat y tengo que cumplirlo hoy mismo.' },
    { id: 50, cat: 'Expansión ∞', emoji: '♾️', title: 'Pase Dorado del Infinito', desc: 'El cupón supremo: combina dos cupones cualquiera o úsalo para un plan especial.' }
  ];

  let simulatedOffsetMs = 0;

  // 2. Envía el evento a la pestaña "Cupones" de Google Sheets en segundo plano
  function notifyCouponSheet(evento, coupon, ticketNumber) {
    if (!SHEETS_WEBHOOK_URL || SHEETS_WEBHOOK_URL.includes('PEGA_AQUI')) return;
    if (isPreviewMode) return; // En ?preview=1 no registra datos de prueba en tu hoja real

    const payload = {
      tipo: 'cupon',
      evento: evento,
      numero: `#${String(ticketNumber).padStart(2, '0')}`,
      categoria: coupon.cat,
      titulo: coupon.title
    };

    try {
      fetch(SHEETS_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
    } catch (err) {}
  }

  function getNow() {
    return Date.now() + simulatedOffsetMs;
  }

  function getLocalDateKey(ts) {
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function formatShortDate(ts) {
    const d = new Date(ts);
    return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' }) +
      ' • ' +
      d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  }

  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  }

  function readCookie(name) {
    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
  }

  function writeCookie(name, value) {
    document.cookie = `${name}=${encodeURIComponent(value)}; max-age=31536000; path=/; SameSite=Lax`;
  }

  function loadState() {
    const defaultState = { u: [], d: '', c: 0, n: 0, t: {}, p: null };
    try {
      const rawLocal = localStorage.getItem(STORAGE_KEY);
      const rawCookie = readCookie(COOKIE_KEY);
      const chosen = rawLocal || rawCookie;
      if (!chosen) return defaultState;
      const parsed = JSON.parse(chosen);
      return {
        u: Array.isArray(parsed.u) ? parsed.u : [],
        d: typeof parsed.d === 'string' ? parsed.d : '',
        c: Number(parsed.c) || 0,
        n: Number(parsed.n) || 0,
        t: parsed.t && typeof parsed.t === 'object' ? parsed.t : {},
        p: typeof parsed.p === 'number' ? parsed.p : null
      };
    } catch (e) {
      return defaultState;
    }
  }

  function saveState(currentState) {
    const compact = JSON.stringify(currentState);
    try {
      localStorage.setItem(STORAGE_KEY, compact);
    } catch (e) {}
    writeCookie(COOKIE_KEY, compact);
  }

  let state = loadState();

  function syncDailyRollover() {
    const today = getLocalDateKey(getNow());
    if (state.d !== today) {
      state.d = today;
      state.c = 0;
      state.n = 0;
      saveState(state);
      return true;
    }
    return false;
  }

  function getRemainingDeck() {
    const unlockedSet = new Set(state.u);
    return COUPONS_DECK.filter((item) => !unlockedSet.has(item.id));
  }

  function getNextCouponCandidate() {
    const unlockedSet = new Set(state.u);

    if (state.p !== null && !unlockedSet.has(state.p)) {
      const existing = COUPONS_DECK.find((item) => item.id === state.p);
      if (existing) return existing;
    }

    const remaining = getRemainingDeck();
    const pool = remaining.length > 0 ? remaining : COUPONS_DECK;
    const randomPick = pool[Math.floor(Math.random() * pool.length)];

    state.p = randomPick.id;
    saveState(state);
    return randomPick;
  }

  container.innerHTML = `
    <section class="coupons-panel-section" aria-label="Cuponera del Infinito">
      <div class="coupons-panel-header">
        <span class="coupons-eyebrow">03 • Recompensas del Infinito ∞</span>
        <h2 class="coupons-title">Tu Cuponera Oficial</h2>
        <p class="coupons-subtitle">
          Tienes acceso a <strong>2 cupones sorpresa por día</strong> (se habilita uno nuevo cada 6 horas). Los que ya reclamaste quedan guardados en tu billetera y mañana seguirás descubriendo entre los restantes ✨
        </p>
      </div>

      <div class="coupons-status-bar">
        <div class="status-pill-group">
          <span>Cupos de hoy:</span>
          <span class="status-badge-count" id="cpnDailyBadge">0 / 2 usados</span>
        </div>
        <div class="status-timer-box" id="cpnStatusTimer">Listo para raspar ✦</div>
      </div>

      <div class="coupon-unlock-arena" id="cpnUnlockArena"></div>

      <div class="wallet-header">
        <h3 class="wallet-title">🎟️ Mi Billetera de Cupones</h3>
        <span class="wallet-counter" id="cpnWalletCount">0 usados • 50 restantes</span>
      </div>
      <div class="wallet-grid" id="cpnWalletGrid"></div>

      ${isPreviewMode ? `
        <div class="coupon-dev-bar">
          <span>🛠️ <strong>Modo Prueba Aislado:</strong> No afecta los cupones reales de Manu.</span>
          <div class="coupon-dev-btns">
            <button type="button" class="coupon-dev-btn" id="devPlus6hBtn">⏩ Simular +6 horas</button>
            <button type="button" class="coupon-dev-btn" id="devNextDayBtn">📅 Simular mañana</button>
            <button type="button" class="coupon-dev-btn" id="devResetBtn">🔄 Reiniciar pruebas</button>
          </div>
        </div>
      ` : ''}
    </section>

    <div class="coupon-modal-backdrop" id="cpnImageModal" role="dialog" aria-modal="true">
      <div class="coupon-modal-card">
        <img id="cpnModalImg" class="coupon-modal-preview-img" alt="Cupón oficial para descargar" />
        <p class="coupon-modal-hint">
          Si estás en celular o dentro de WhatsApp, también puedes mantener presionada la imagen para guardarla o enviarla directo.
        </p>
        <div class="coupon-modal-actions">
          <button type="button" class="modal-primary-btn" id="cpnModalDownloadBtn">⬇️ Guardar / Compartir PNG</button>
          <button type="button" class="modal-close-btn" id="cpnModalCloseBtn">Cerrar</button>
        </div>
      </div>
    </div>
  `;

  const dailyBadge = document.getElementById('cpnDailyBadge');
  const statusTimer = document.getElementById('cpnStatusTimer');
  const unlockArena = document.getElementById('cpnUnlockArena');
  const walletCount = document.getElementById('cpnWalletCount');
  const walletGrid = document.getElementById('cpnWalletGrid');

  const imageModal = document.getElementById('cpnImageModal');
  const modalImg = document.getElementById('cpnModalImg');
  const modalDownloadBtn = document.getElementById('cpnModalDownloadBtn');
  const modalCloseBtn = document.getElementById('cpnModalCloseBtn');

  let currentModalBlob = null;
  let currentModalDataUrl = '';
  let currentModalFilename = 'cupon-infinito.png';
  let activeScratchCouponId = null;

  modalCloseBtn.addEventListener('click', () => imageModal.classList.remove('open'));
  imageModal.addEventListener('click', (e) => {
    if (e.target === imageModal) imageModal.classList.remove('open');
  });

  modalDownloadBtn.addEventListener('click', async () => {
    if (currentModalBlob && navigator.canShare && navigator.share) {
      try {
        const file = new File([currentModalBlob], currentModalFilename, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'Cupón Oficial del Infinito ∞',
            text: '¡Vengo a cobrar este cupón! ∞'
          });
          return;
        }
      } catch (err) {}
    }

    if (currentModalDataUrl) {
      const a = document.createElement('a');
      a.href = currentModalDataUrl;
      a.download = currentModalFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  });

  function generateCouponImage(coupon, indexNumber, unlockedLabel) {
    // 3. Registra en Google Sheets cuando descarga el cupón para cobrártelo
    notifyCouponSheet('Descargado para Canje', coupon, indexNumber);

    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 520;
    const ctx = canvas.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 900, 520);
    bg.addColorStop(0, '#050918');
    bg.addColorStop(0.5, '#101938');
    bg.addColorStop(1, '#221042');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 520);

    const glow1 = ctx.createRadialGradient(140, 100, 10, 140, 100, 260);
    glow1.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
    glow1.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, 900, 520);

    const glow2 = ctx.createRadialGradient(780, 420, 10, 780, 420, 280);
    glow2.addColorStop(0, 'rgba(192, 132, 252, 0.25)');
    glow2.addColorStop(1, 'rgba(192, 132, 252, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, 900, 520);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    roundRect(ctx, 24, 24, 852, 472, 28);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(216, 180, 254, 0.45)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, 38, 38, 824, 444, 20);
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`CUPÓN OFICIAL DEL INFINITO ∞  •  N° ${String(indexNumber).padStart(2, '0')}`, 68, 84);

    ctx.fillStyle = '#d8b4fe';
    ctx.textAlign = 'right';
    ctx.fillText(coupon.cat.toUpperCase(), 832, 84);

    ctx.beginPath();
    ctx.arc(145, 225, 64, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#38bdf8';
    ctx.stroke();

    ctx.font = '64px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(coupon.emoji, 145, 228);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 34px "Cinzel", Georgia, serif';
    wrapCanvasText(ctx, coupon.title, 240, 195, 590, 40);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
    wrapCanvasText(ctx, coupon.desc, 240, 265, 590, 31);

    ctx.save();
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(68, 395);
    ctx.lineTo(832, 395);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('VÁLIDO PARA: MANU', 68, 442);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`DESBLOQUEADO: ${unlockedLabel.toUpperCase()}`, 450, 442);

    ctx.fillStyle = '#e9d5ff';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('EMISOR: PEDRO ∞', 832, 442);

    currentModalDataUrl = canvas.toDataURL('image/png');
    currentModalFilename = `cupon-infinito-${String(indexNumber).padStart(2, '0')}.png`;
    modalImg.src = currentModalDataUrl;

    canvas.toBlob((blob) => {
      currentModalBlob = blob;
    }, 'image/png');

    const link = document.createElement('a');
    link.href = currentModalDataUrl;
    link.download = currentModalFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    imageModal.classList.add('open');
  }

  function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line.trim(), x, currentY);
        line = words[n] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), x, currentY);
  }

  function finalizeCouponUnlock(coupon) {
    if (!coupon) return;
    syncDailyRollover();
    const now = getNow();

    if (state.c >= MAX_PER_DAY) return;
    if (state.c === 1 && now < state.n) return;

    if (!state.u.includes(coupon.id)) {
      state.u.push(coupon.id);
    }
    state.t[coupon.id] = formatShortDate(now);
    state.c += 1;
    state.p = null;

    if (state.c === 1) {
      state.n = now + COOLDOWN_MS;
    }

    activeScratchCouponId = null;
    saveState(state);

    // 4. Registra en Google Sheets apenas termina de raspar el cupón
    const ticketNum = state.u.indexOf(coupon.id) + 1;
    notifyCouponSheet('Desbloqueado (Raspado)', coupon, ticketNum);

    if (window.emitCursedWave) {
      const rect = unlockArena.getBoundingClientRect();
      window.emitCursedWave(rect.left + rect.width / 2, rect.top + rect.height / 2, 28);
    }

    renderAll();
  }

  function setupScratchCanvas(canvas, coupon) {
    const wrapper = canvas.parentElement;
    const rect = wrapper.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(280, rect.width) * dpr;
    canvas.height = Math.max(200, rect.height) * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const w = rect.width || 340;
    const h = rect.height || 220;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0ea5e9');
    grad.addColorStop(0.5, '#6366f1');
    grad.addColorStop(1, '#a855f7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.font = '700 22px serif';
    ctx.textAlign = 'center';
    for (let gx = 40; gx < w; gx += 85) {
      for (let gy = 35; gy < h; gy += 65) {
        ctx.fillText('∞', gx, gy);
      }
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✨ RASPA AQUÍ CON TU DEDO ✨', w / 2, h / 2 - 6);
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText(`Cupón sorpresa ${state.c + 1} de ${MAX_PER_DAY} hoy`, w / 2, h / 2 + 20);

    let isDrawing = false;
    let strokeCount = 0;
    let revealed = false;

    function scratchAt(clientX, clientY) {
      if (revealed) return;
      const bounds = canvas.getBoundingClientRect();
      const x = clientX - bounds.left;
      const y = clientY - bounds.top;

      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.fill();

      strokeCount += 1;
      if (strokeCount % 8 === 0) {
        checkClearedPercentage();
      }
    }

    function checkClearedPercentage() {
      if (revealed) return;
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparentPixels = 0;
      const step = 32;
      let totalSampled = 0;
      for (let i = 3; i < imgData.length; i += 4 * step) {
        totalSampled++;
        if (imgData[i] < 128) transparentPixels++;
      }
      if (totalSampled > 0 && transparentPixels / totalSampled > 0.42) {
        revealed = true;
        canvas.classList.add('cleared');
        setTimeout(() => finalizeCouponUnlock(coupon), 380);
      }
    }

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      isDrawing = true;
      scratchAt(e.clientX, e.clientY);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!isDrawing) return;
      e.preventDefault();
      scratchAt(e.clientX, e.clientY);
    });

    ['pointerup', 'pointercancel', 'pointerleave'].forEach((evt) => {
      canvas.addEventListener(evt, () => {
        if (isDrawing) {
          isDrawing = false;
          checkClearedPercentage();
        }
      });
    });
  }

  function renderUnlockArena() {
    syncDailyRollover();
    const now = getNow();
    const remainingCount = getRemainingDeck().length;

    if (state.c >= MAX_PER_DAY) {
      activeScratchCouponId = null;
      const tomorrow = new Date(now);
      tomorrow.setHours(24, 0, 0, 0);
      const remainingToTomorrow = tomorrow.getTime() - now;

      dailyBadge.textContent = `${state.c} / ${MAX_PER_DAY} usados • Deshabilitada por hoy`;
      statusTimer.textContent = 'Se reactiva mañana ✦';
      unlockArena.innerHTML = `
        <div class="cooldown-lock-card">
          <span class="cooldown-lock-icon">🔒</span>
          <h3 class="cooldown-lock-title">Cuponera deshabilitada por hoy (2 / 2 reclamados)</h3>
          <div class="cooldown-big-clock" id="cpnLiveClock">${formatDuration(remainingToTomorrow)}</div>
          <p class="cooldown-lock-sub">
            Tus cupones reclamados siguen guardados en tu billetera de abajo para descargarlos. Mañana se habilita de nuevo al azar entre los <strong>${remainingCount} cupones restantes</strong> ∞
          </p>
        </div>
      `;
      return;
    }

    dailyBadge.textContent = `${state.c} / ${MAX_PER_DAY} usados hoy`;

    if (state.c === 1 && now < state.n) {
      activeScratchCouponId = null;
      const waitMs = state.n - now;
      statusTimer.textContent = `Siguiente cupón en ${formatDuration(waitMs)}`;
      unlockArena.innerHTML = `
        <div class="cooldown-lock-card">
          <span class="cooldown-lock-icon">⏳</span>
          <h3 class="cooldown-lock-title">Recargando energía para tu 2.º cupón de hoy</h3>
          <div class="cooldown-big-clock" id="cpnLiveClock">${formatDuration(waitMs)}</div>
          <p class="cooldown-lock-sub">
            Cada cupón tarda 6 horas en recargarse (máximo 2 al día). Ya tienes el primero listo en tu billetera y quedan <strong>${remainingCount}</strong> por descubrir ✨
          </p>
        </div>
      `;
      return;
    }

    const candidate = getNextCouponCandidate();
    if (activeScratchCouponId === candidate.id && document.getElementById('cpnScratchCanvas')) {
      return;
    }
    activeScratchCouponId = candidate.id;

    statusTimer.textContent = `¡Cupón ${state.c + 1} de ${MAX_PER_DAY} disponible! ✦`;
    unlockArena.innerHTML = `
      <div class="scratch-wrapper">
        <div class="scratch-under-card">
          <span class="scratch-under-emoji">${candidate.emoji}</span>
          <span class="scratch-under-cat">${candidate.cat}</span>
          <h3 class="scratch-under-title">${candidate.title}</h3>
          <p class="scratch-under-desc">${candidate.desc}</p>
        </div>
        <canvas class="scratch-foil-canvas" id="cpnScratchCanvas"></canvas>
      </div>
      <div class="scratch-helper-row">
        <button type="button" class="quick-reveal-btn" id="cpnQuickRevealBtn">
          ✨ Descubrir cupón ahora
        </button>
      </div>
    `;

    const scratchCanvas = document.getElementById('cpnScratchCanvas');
    const quickRevealBtn = document.getElementById('cpnQuickRevealBtn');

    requestAnimationFrame(() => setupScratchCanvas(scratchCanvas, candidate));

    quickRevealBtn.addEventListener('click', () => {
      quickRevealBtn.disabled = true;
      scratchCanvas.classList.add('cleared');
      setTimeout(() => finalizeCouponUnlock(candidate), 300);
    });
  }

  function renderWallet() {
    const remainingCount = getRemainingDeck().length;
    walletCount.textContent = `${state.u.length} ${state.u.length === 1 ? 'usado' : 'usados'} • ${remainingCount} restantes`;

    if (state.u.length === 0) {
      walletGrid.innerHTML = `
        <div class="wallet-empty-msg">
          Aún no has raspado tu primer cupón de hoy. Desliza tu dedo arriba para desbloquearlo ✦
        </div>
      `;
      return;
    }

    const reversedIds = [...state.u].reverse();
    walletGrid.innerHTML = reversedIds.map((id) => {
      const cpn = COUPONS_DECK.find((item) => item.id === id) || COUPONS_DECK[0];
      const ticketNum = state.u.indexOf(id) + 1;
      const unlockedLabel = state.t[id] || 'Hoy';

      return `
        <article class="coupon-ticket-item">
          <div>
            <div class="coupon-ticket-top">
              <span class="coupon-ticket-emoji">${cpn.emoji}</span>
              <span class="coupon-ticket-num">Cupón #${String(ticketNum).padStart(2, '0')}</span>
            </div>
            <h4 class="coupon-ticket-name">${cpn.title}</h4>
            <p class="coupon-ticket-desc">${cpn.desc}</p>
          </div>
          <div class="coupon-ticket-footer">
            <span class="coupon-unlocked-date">Desbloqueado: ${unlockedLabel}</span>
            <button type="button" class="download-coupon-btn" data-dl-id="${cpn.id}" data-dl-num="${ticketNum}">
              ⬇️ Descargar imagen PNG
            </button>
          </div>
        </article>
      `;
    }).join('');

    walletGrid.querySelectorAll('.download-coupon-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.dlId);
        const num = Number(btn.dataset.dlNum);
        const cpn = COUPONS_DECK.find((item) => item.id === id) || COUPONS_DECK[0];
        const label = state.t[id] || formatShortDate(getNow());
        generateCouponImage(cpn, num, label);
      });
    });
  }

  function renderAll() {
    renderUnlockArena();
    renderWallet();
  }

  setInterval(() => {
    const rolledOver = syncDailyRollover();
    if (rolledOver) {
      renderAll();
      return;
    }

    const now = getNow();
    const liveClock = document.getElementById('cpnLiveClock');

    if (state.c >= MAX_PER_DAY) {
      const tomorrow = new Date(now);
      tomorrow.setHours(24, 0, 0, 0);
      const rem = tomorrow.getTime() - now;
      if (liveClock) liveClock.textContent = formatDuration(rem);
    } else if (state.c === 1 && now < state.n) {
      const waitMs = state.n - now;
      if (liveClock) liveClock.textContent = formatDuration(waitMs);
      statusTimer.textContent = `Siguiente cupón en ${formatDuration(waitMs)}`;
    } else if (state.c === 1 && now >= state.n && !activeScratchCouponId) {
      renderAll();
    }
  }, 1000);

  if (isPreviewMode) {
    document.getElementById('devPlus6hBtn').addEventListener('click', () => {
      simulatedOffsetMs += COOLDOWN_MS + 2000;
      renderAll();
    });

    document.getElementById('devNextDayBtn').addEventListener('click', () => {
      simulatedOffsetMs += 24 * 60 * 60 * 1000;
      renderAll();
    });

    document.getElementById('devResetBtn').addEventListener('click', () => {
      simulatedOffsetMs = 0;
      activeScratchCouponId = null;
      state = { u: [], d: '', c: 0, n: 0, t: {}, p: null };
      saveState(state);
      renderAll();
    });
  }

  renderAll();
})();