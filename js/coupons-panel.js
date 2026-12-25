/* ================= MOTOR MODULAR: CUPONERA DEL INFINITO (SINCRONIZADO CON SHEETS) ================= */
(function () {
  // URL oficial de Google Apps Script
  const SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbxBHfdHasn0zuCnAlrPsCqjlSMFBXIOvbfXymiN-5vSVVafuSnXONg5CdIxPFahj8Z-6w/exec';

  const isPreviewMode =
    new URLSearchParams(window.location.search).get('preview') === '1' ||
    window.__MANU_TEST_MODE__ === true;
  const STORAGE_KEY = isPreviewMode ? 'manu_coupons_test_sandbox_v3' : 'manu_coupons_wallet_v3';
  const COOKIE_KEY = isPreviewMode ? 'manu_cpn_test_v3' : 'manu_cpn_prod_v3';
  const COOLDOWN_MS = 6 * 60 * 60 * 1000; // 6 horas exactas
  const MAX_PER_DAY = 2;

  // Catálogo oficial de 50 cupones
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

  function getCurrentPageDayLabel() {
    const match = window.location.pathname.match(/\/(nov-(\d+)|dia-(\d+))\.html$/i);
    if (match) {
      if (match[2]) return `Nov ${Number(match[2])}`;
      if (match[3]) return `Día ${Number(match[3])}`;
    }
    const dayAttr = document.getElementById('dailyQuestionBox')?.dataset?.dayId;
    if (dayAttr) return dayAttr;
    return 'Calendario';
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function findCouponInDeckByTitle(title) {
    const norm = normalizeText(title);
    if (!norm) return null;
    return COUPONS_DECK.find((c) => normalizeText(c.title) === norm) || null;
  }

  function parseSheetDateTimeCO(str) {
    const match = String(str || '').match(
      /(\d{1,2})\/(\d{1,2})\/(\d{4})[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(a\.?\s*m\.?|p\.?\s*m\.?)?/i
    );
    if (!match) return null;
    const day = Number(match[1]);
    const month = Number(match[2]) - 1;
    const year = Number(match[3]);
    let hour = Number(match[4]);
    const min = Number(match[5]);
    const sec = Number(match[6] || 0);
    const ampm = (match[7] || '').toLowerCase().replace(/[\s.]/g, '');

    if (ampm === 'pm' && hour < 12) hour += 12;
    if (ampm === 'am' && hour === 12) hour = 0;

    const dt = new Date(year, month, day, hour, min, sec);
    return isNaN(dt.getTime()) ? null : dt.getTime();
  }

  function formatShortFromSheet(sheetItem) {
    if (!sheetItem) return 'Desbloqueado';
    if (sheetItem.fechaHora) {
      const m = sheetItem.fechaHora.match(/^(\d{1,2}\/\d{1,2}\/\d{4})[,\s]+(.+)$/);
      if (m) return `${m[1]} • ${m[2]}`;
      return sheetItem.fechaHora;
    }
    return sheetItem.fechaDia || 'Desbloqueado';
  }

  // Envía el evento a la pestaña "Cupones" de Google Sheets
  function notifyCouponSheet(evento, coupon, ticketNumber) {
    if (!SHEETS_WEBHOOK_URL || SHEETS_WEBHOOK_URL.includes('PEGA_AQUI')) return;
    if (isPreviewMode) return;

    const payload = {
      tipo: 'cupon',
      evento: evento,
      numero: `#${String(ticketNumber).padStart(2, '0')}`,
      categoria: coupon.cat,
      titulo: coupon.title,
      dia: getCurrentPageDayLabel()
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

  // Modal compartido de vista previa/descarga PNG
  let sharedModalReady = false;
  let currentModalBlob = null;
  let currentModalDataUrl = '';
  let currentModalFilename = 'cupon-infinito.png';
  let currentModalShareText = '¡Hola Pedro! Vengo a canjear este cupón 🎟️✨';

  function getActiveCouponTheme() {
    const domTheme = document.body?.dataset?.indexTheme || document.documentElement?.dataset?.indexTheme || '';
    if (domTheme === 'thor' || domTheme === 'tsukishima') return domTheme;
    try {
      const saved = localStorage.getItem('manu_active_theme_id_v1') || '';
      if (saved === 'thor' || saved === 'tsukishima') return saved;
    } catch {}
    return 'gojo';
  }

  function isThorThemeActive() {
    return getActiveCouponTheme() === 'thor';
  }

  function openWhatsAppRedeem(text) {
    const url = `https://wa.me/?text=${encodeURIComponent(text || currentModalShareText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function ensureSharedImageModal() {
    if (sharedModalReady && document.getElementById('cpnImageModal')) return;
    if (!document.getElementById('cpnImageModal')) {
      const modalWrap = document.createElement('div');
      modalWrap.innerHTML = `
        <div class="coupon-modal-backdrop" id="cpnImageModal" role="dialog" aria-modal="true" style="z-index:99999;">
          <div class="coupon-modal-card">
            <img id="cpnModalImg" class="coupon-modal-preview-img" alt="Cupón oficial para descargar" />
            <p class="coupon-modal-hint">
              Si estás en celular, puedes guardar la imagen o enviarla directo a Pedro por WhatsApp para canjearlo.
            </p>
            <div class="coupon-modal-actions">
              <button type="button" class="modal-primary-btn" id="cpnModalDownloadBtn">⬇️ Guardar / Compartir PNG</button>
              <button type="button" class="modal-primary-btn" id="cpnModalWaBtn" style="background:linear-gradient(135deg,rgba(34,197,94,0.28),rgba(16,185,129,0.34));border-color:rgba(74,222,128,0.55);color:#dcfce7;">💬 Canjear por WhatsApp</button>
              <button type="button" class="modal-close-btn" id="cpnModalCloseBtn">Cerrar</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modalWrap.firstElementChild);
    }

    const imageModal = document.getElementById('cpnImageModal');
    const modalDownloadBtn = document.getElementById('cpnModalDownloadBtn');
    const modalWaBtn = document.getElementById('cpnModalWaBtn');
    const modalCloseBtn = document.getElementById('cpnModalCloseBtn');

    if (!sharedModalReady) {
      modalCloseBtn.addEventListener('click', () => imageModal.classList.remove('open'));
      imageModal.addEventListener('click', (e) => {
        if (e.target === imageModal) imageModal.classList.remove('open');
      });

      if (modalWaBtn) {
        modalWaBtn.addEventListener('click', () => openWhatsAppRedeem(currentModalShareText));
      }

      modalDownloadBtn.addEventListener('click', async () => {
        if (currentModalBlob && navigator.canShare && navigator.share) {
          try {
            const file = new File([currentModalBlob], currentModalFilename, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
              await navigator.share({
                files: [file],
                title: getActiveCouponTheme() === 'thor'
                  ? 'Cupón Oficial de Asgard ⚡'
                  : (getActiveCouponTheme() === 'tsukishima' ? 'Cupón Oficial de Karasuno 🌙🏐' : 'Cupón Oficial del Infinito ∞'),
                text: currentModalShareText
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

      sharedModalReady = true;
    }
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
    const words = String(text || '').split(' ');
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

  function generateCouponImage(coupon, indexNumber, unlockedLabel, logDownloadToSheet = true, autoDownload = true) {
    ensureSharedImageModal();

    if (logDownloadToSheet) {
      notifyCouponSheet('Descargado para Canje', coupon, indexNumber);
    }

    const cpnTheme = getActiveCouponTheme();
    const isThor = cpnTheme === 'thor';
    const isTsuki = cpnTheme === 'tsukishima';
    const sym = isThor ? '⚡' : (isTsuki ? '🌙' : '∞');
    const numStr = String(indexNumber).padStart(2, '0');
    currentModalShareText = `¡Hola Pedro! Quiero canjear mi Cupón #${numStr}: «${coupon.title}» 🎟️${sym}`;

    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 520;
    const ctx = canvas.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 900, 520);
    if (isThor) {
      bg.addColorStop(0, '#040a1a');
      bg.addColorStop(0.5, '#0c1b3a');
      bg.addColorStop(1, '#26180d');
    } else if (isTsuki) {
      bg.addColorStop(0, '#050811');
      bg.addColorStop(0.5, '#111829');
      bg.addColorStop(1, '#2a1306');
    } else {
      bg.addColorStop(0, '#050918');
      bg.addColorStop(0.5, '#101938');
      bg.addColorStop(1, '#221042');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 520);

    const glow1 = ctx.createRadialGradient(140, 100, 10, 140, 100, 260);
    glow1.addColorStop(0, isThor ? 'rgba(96, 165, 250, 0.28)' : (isTsuki ? 'rgba(249, 115, 22, 0.28)' : 'rgba(56, 189, 248, 0.24)'));
    glow1.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, 900, 520);

    const glow2 = ctx.createRadialGradient(780, 420, 10, 780, 420, 280);
    glow2.addColorStop(0, isThor ? 'rgba(250, 204, 21, 0.26)' : (isTsuki ? 'rgba(250, 204, 21, 0.24)' : 'rgba(192, 132, 252, 0.25)'));
    glow2.addColorStop(1, 'rgba(192, 132, 252, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, 900, 520);

    ctx.strokeStyle = isThor ? '#facc15' : (isTsuki ? '#fb923c' : '#38bdf8');
    ctx.lineWidth = 4;
    roundRect(ctx, 24, 24, 852, 472, 28);
    ctx.stroke();

    ctx.strokeStyle = isThor ? 'rgba(147, 197, 253, 0.45)' : (isTsuki ? 'rgba(253, 224, 71, 0.45)' : 'rgba(216, 180, 254, 0.45)');
    ctx.lineWidth = 1.5;
    roundRect(ctx, 38, 38, 824, 444, 20);
    ctx.stroke();

    ctx.fillStyle = isThor ? '#fde047' : (isTsuki ? '#fed7aa' : '#38bdf8');
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      isThor
        ? `CUPÓN OFICIAL DE ASGARD ⚡  •  N° ${numStr}`
        : (isTsuki ? `CUPÓN OFICIAL DE KARASUNO 🌙  •  N° ${numStr}` : `CUPÓN OFICIAL DEL INFINITO ∞  •  N° ${numStr}`),
      68,
      84
    );

    ctx.fillStyle = isThor ? '#93c5fd' : (isTsuki ? '#7dd3fc' : '#d8b4fe');
    ctx.textAlign = 'right';
    ctx.fillText((coupon.cat || 'RECOMPENSA').toUpperCase(), 832, 84);

    ctx.beginPath();
    ctx.arc(145, 225, 64, 0, Math.PI * 2);
    ctx.fillStyle = isThor ? 'rgba(250, 204, 21, 0.14)' : (isTsuki ? 'rgba(249, 115, 22, 0.15)' : 'rgba(56, 189, 248, 0.14)');
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = isThor ? '#facc15' : (isTsuki ? '#fb923c' : '#38bdf8');
    ctx.stroke();

    ctx.font = '64px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(coupon.emoji || '🎟️', 145, 228);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 34px "Cinzel", Georgia, serif';
    wrapCanvasText(ctx, coupon.title, 240, 195, 590, 40);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
    wrapCanvasText(ctx, coupon.desc || 'Cupón oficial desbloqueado en el Calendario para Manu.', 240, 265, 590, 31);

    ctx.save();
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = isThor ? 'rgba(250, 204, 21, 0.42)' : (isTsuki ? 'rgba(249, 115, 22, 0.45)' : 'rgba(148, 163, 184, 0.45)');
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(68, 395);
    ctx.lineTo(832, 395);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = isThor ? '#fde047' : (isTsuki ? '#fed7aa' : '#7dd3fc');
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('VÁLIDO PARA: MANU', 68, 442);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`DESBLOQUEADO: ${String(unlockedLabel || 'HOY').toUpperCase()}`, 450, 442);

    ctx.fillStyle = isThor ? '#93c5fd' : (isTsuki ? '#fde047' : '#e9d5ff');
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`EMISOR: PEDRO ${sym}`, 832, 442);

    const imageModal = document.getElementById('cpnImageModal');
    const modalImg = document.getElementById('cpnModalImg');

    currentModalDataUrl = canvas.toDataURL('image/png');
    currentModalFilename = `cupon-infinito-${String(indexNumber).padStart(2, '0')}.png`;
    modalImg.src = currentModalDataUrl;

    canvas.toBlob((blob) => {
      currentModalBlob = blob;
    }, 'image/png');

    if (autoDownload) {
      const link = document.createElement('a');
      link.href = currentModalDataUrl;
      link.download = currentModalFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    imageModal.classList.add('open');
  }

  async function fetchCouponsFromSheet() {
    if (!SHEETS_WEBHOOK_URL || SHEETS_WEBHOOK_URL.includes('PEGA_AQUI')) return null;
    try {
      const url = `${SHEETS_WEBHOOK_URL}?action=getCupones&t=${Date.now()}`;
      const res = await fetch(url, { method: 'GET', cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json();
      return data && data.ok ? data : null;
    } catch (err) {
      return null;
    }
  }

  /* ================= VISOR GLOBAL DE CUPONES (ESTILO BOLETO VIP + FILTROS + PREVIEW) ================= */
  function ensureGlobalCouponsStyles() {
    if (document.getElementById('globalCpnVipStyles')) return;
    const style = document.createElement('style');
    style.id = 'globalCpnVipStyles';
    style.textContent = `
      .gcpn-shell {
        width: 100%;
        max-width: 920px;
        max-height: 90vh;
        overflow-y: auto;
        background: linear-gradient(155deg, rgba(8, 14, 34, 0.97), rgba(18, 22, 52, 0.98));
        border: 1px solid rgba(56, 189, 248, 0.38);
        border-radius: 26px;
        padding: 24px;
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.78), 0 0 42px rgba(56, 189, 248, 0.14);
        color: #f8fafc;
        scrollbar-width: thin;
        scrollbar-color: rgba(56, 189, 248, 0.45) rgba(6, 10, 24, 0.6);
      }
      .gcpn-shell::-webkit-scrollbar { width: 8px; }
      .gcpn-shell::-webkit-scrollbar-track { background: rgba(6, 10, 24, 0.65); border-radius: 999px; }
      .gcpn-shell::-webkit-scrollbar-thumb { background: linear-gradient(180deg, #38bdf8, #a855f7); border-radius: 999px; }
      .gcpn-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 14px;
        border-bottom: 1px solid rgba(148, 163, 184, 0.18);
        padding-bottom: 16px;
        margin-bottom: 16px;
      }
      .gcpn-progress-wrap {
        margin-top: 10px;
        max-width: 380px;
      }
      .gcpn-progress-track {
        width: 100%;
        height: 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.08);
        overflow: hidden;
        margin-top: 6px;
      }
      .gcpn-progress-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: linear-gradient(90deg, #38bdf8, #818cf8, #c084fc);
        box-shadow: 0 0 12px rgba(56, 189, 248, 0.55);
        transition: width 0.5s ease;
      }
      .gcpn-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 16px;
      }
      .gcpn-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
      }
      .gcpn-filter-btn {
        appearance: none;
        border: 1px solid rgba(148, 163, 184, 0.28);
        background: rgba(15, 23, 42, 0.78);
        color: #cbd5e1;
        border-radius: 999px;
        padding: 6px 12px;
        font-size: 0.76rem;
        font-weight: 600;
        cursor: pointer;
        touch-action: manipulation;
        transition: all 0.2s ease;
      }
      .gcpn-filter-btn:hover { border-color: rgba(56, 189, 248, 0.6); color: #fff; }
      .gcpn-filter-btn.active {
        border-color: #38bdf8;
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.28), rgba(168, 85, 247, 0.28));
        color: #fff;
        box-shadow: 0 0 12px rgba(56, 189, 248, 0.26);
      }
      .gcpn-search {
        flex: 1;
        min-width: 190px;
        max-width: 260px;
        padding: 7px 13px;
        border-radius: 999px;
        border: 1px solid rgba(148, 163, 184, 0.3);
        background: rgba(6, 10, 24, 0.85);
        color: #f8fafc;
        font-size: 0.8rem;
        outline: none;
      }
      .gcpn-search:focus { border-color: #38bdf8; }
      .gcpn-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
        gap: 15px;
      }
      .gcpn-ticket {
        position: relative;
        background: linear-gradient(160deg, rgba(14, 22, 44, 0.92), rgba(9, 13, 28, 0.96));
        border: 1px solid var(--cat-border, rgba(56, 189, 248, 0.32));
        border-radius: 20px;
        padding: 16px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 12px;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08);
        transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
      }
      .gcpn-ticket:hover {
        transform: translateY(-3px);
        box-shadow: 0 16px 34px rgba(0, 0, 0, 0.62), 0 0 22px var(--cat-glow, rgba(56, 189, 248, 0.22));
      }
      .gcpn-ticket-stub {
        position: relative;
        border-top: 1.5px dashed rgba(148, 163, 184, 0.26);
        padding-top: 12px;
        margin-top: 2px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .gcpn-ticket-stub::before,
      .gcpn-ticket-stub::after {
        content: '';
        position: absolute;
        top: -8px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #0c132c;
        border: 1px solid var(--cat-border, rgba(56, 189, 248, 0.32));
      }
      .gcpn-ticket-stub::before { left: -24px; }
      .gcpn-ticket-stub::after { right: -24px; }
      .gcpn-actions-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 7px;
      }
      .gcpn-btn {
        appearance: none;
        padding: 8px 10px;
        border-radius: 12px;
        border: 1px solid rgba(56, 189, 248, 0.42);
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.22), rgba(168, 85, 247, 0.22));
        color: #fff;
        font-size: 0.77rem;
        font-weight: 600;
        cursor: pointer;
        touch-action: manipulation;
        transition: transform 0.16s ease, border-color 0.2s ease, background 0.2s ease;
      }
      .gcpn-btn:hover { border-color: #7dd3fc; transform: translateY(-1px); }
      .gcpn-btn-secondary {
        background: rgba(255, 255, 255, 0.05);
        border-color: rgba(148, 163, 184, 0.28);
        color: #e2e8f0;
      }
      .gcpn-btn-copy {
        background: rgba(56, 189, 248, 0.09);
        border-color: rgba(56, 189, 248, 0.28);
        color: #bae6fd;
        padding: 7px 10px;
        font-size: 0.74rem;
      }
      .gcpn-btn-wa {
        background: linear-gradient(135deg, rgba(34, 197, 94, 0.22), rgba(16, 185, 129, 0.26));
        border-color: rgba(74, 222, 128, 0.44);
        color: #dcfce7;
        padding: 7px 10px;
        font-size: 0.74rem;
      }
      .gcpn-btn-wa:hover {
        border-color: #86efac;
        background: linear-gradient(135deg, rgba(34, 197, 94, 0.34), rgba(16, 185, 129, 0.36));
      }
      /* Adaptación visual Asgard cuando el tema activo es Thor */
      body[data-index-theme="thor"] .gcpn-shell {
        background: linear-gradient(155deg, rgba(8, 16, 36, 0.98), rgba(26, 18, 14, 0.98));
        border-color: rgba(250, 204, 21, 0.45);
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.8), 0 0 42px rgba(250, 204, 21, 0.14);
        scrollbar-color: rgba(250, 204, 21, 0.5) rgba(6, 10, 24, 0.6);
      }
      body[data-index-theme="thor"] .gcpn-shell::-webkit-scrollbar-thumb {
        background: linear-gradient(180deg, #facc15, #2563eb);
      }
      body[data-index-theme="thor"] .gcpn-progress-fill {
        background: linear-gradient(90deg, #2563eb, #f59e0b, #fde047);
        box-shadow: 0 0 12px rgba(250, 204, 21, 0.48);
      }
      body[data-index-theme="thor"] .gcpn-filter-btn.active {
        border-color: #facc15;
        background: linear-gradient(135deg, rgba(250, 204, 21, 0.26), rgba(37, 99, 235, 0.26));
        box-shadow: 0 0 12px rgba(250, 204, 21, 0.26);
      }
      body[data-index-theme="thor"] .gcpn-search:focus { border-color: #facc15; }
      body[data-index-theme="thor"] .gcpn-btn:not(.gcpn-btn-secondary):not(.gcpn-btn-wa) {
        border-color: rgba(250, 204, 21, 0.46);
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.22), rgba(37, 99, 235, 0.24));
      }
      body[data-index-theme="thor"] .gcpn-btn:not(.gcpn-btn-secondary):not(.gcpn-btn-wa):hover {
        border-color: #fde047;
      }
      /* Adaptación visual Karasuno cuando el tema activo es Kei Tsukishima */
      body[data-index-theme="tsukishima"] .gcpn-shell {
        background: linear-gradient(155deg, rgba(8, 11, 22, 0.98), rgba(28, 15, 8, 0.98));
        border-color: rgba(249, 115, 22, 0.48);
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.84), 0 0 42px rgba(249, 115, 22, 0.16);
        scrollbar-color: rgba(249, 115, 22, 0.52) rgba(6, 9, 19, 0.6);
      }
      body[data-index-theme="tsukishima"] .gcpn-shell::-webkit-scrollbar-thumb {
        background: linear-gradient(180deg, #fb923c, #facc15);
      }
      body[data-index-theme="tsukishima"] .gcpn-progress-fill {
        background: linear-gradient(90deg, #ea580c, #f97316, #fde047);
        box-shadow: 0 0 12px rgba(249, 115, 22, 0.48);
      }
      body[data-index-theme="tsukishima"] .gcpn-filter-btn.active {
        border-color: #fb923c;
        background: linear-gradient(135deg, rgba(249, 115, 22, 0.28), rgba(250, 204, 21, 0.22));
        box-shadow: 0 0 12px rgba(249, 115, 22, 0.26);
      }
      body[data-index-theme="tsukishima"] .gcpn-search:focus { border-color: #fb923c; }
      body[data-index-theme="tsukishima"] .gcpn-btn:not(.gcpn-btn-secondary):not(.gcpn-btn-wa) {
        border-color: rgba(249, 115, 22, 0.48);
        background: linear-gradient(135deg, rgba(249, 115, 22, 0.24), rgba(250, 204, 21, 0.18));
      }
      body[data-index-theme="tsukishima"] .gcpn-btn:not(.gcpn-btn-secondary):not(.gcpn-btn-wa):hover {
        border-color: #fde047;
      }
      @media (max-width: 600px) {
        .gcpn-shell { padding: 16px; border-radius: 20px; }
        .gcpn-search { max-width: 100%; width: 100%; }
      }
    `;
    document.head.appendChild(style);
  }

  function getCategoryPalette(cat) {
    const c = String(cat || '').toLowerCase();
    if (c.includes('apoyo')) return { color: '#7dd3fc', bg: 'rgba(56,189,248,0.16)', border: 'rgba(56,189,248,0.42)', glow: 'rgba(56,189,248,0.25)' };
    if (c.includes('vocal') || c.includes('soundtrack')) return { color: '#d8b4fe', bg: 'rgba(168,85,247,0.18)', border: 'rgba(192,132,252,0.44)', glow: 'rgba(168,85,247,0.26)' };
    if (c.includes('planes') || c.includes('antojo') || c.includes('dulce')) return { color: '#fde68a', bg: 'rgba(251,191,36,0.16)', border: 'rgba(251,191,36,0.42)', glow: 'rgba(251,191,36,0.24)' };
    if (c.includes('meta') || c.includes('futuro')) return { color: '#6ee7b7', bg: 'rgba(16,185,129,0.16)', border: 'rgba(52,211,153,0.42)', glow: 'rgba(16,185,129,0.24)' };
    if (c.includes('humor') || c.includes('freestyle')) return { color: '#fda4af', bg: 'rgba(244,63,94,0.16)', border: 'rgba(251,113,133,0.42)', glow: 'rgba(244,63,94,0.24)' };
    return { color: '#c4b5fd', bg: 'rgba(129,140,248,0.18)', border: 'rgba(129,140,248,0.42)', glow: 'rgba(129,140,248,0.24)' };
  }

  let globalCpnCacheItems = [];
  let globalCpnFilterStatus = 'all'; // 'all' | 'ready' | 'downloaded' | 'cat:...'
  let globalCpnSearchQuery = '';

  function renderGlobalCouponsGrid() {
    const listEl = document.getElementById('globalCpnList');
    if (!listEl) return;

    const reversed = [...globalCpnCacheItems].reverse();
    const q = globalCpnSearchQuery.trim().toLowerCase();

    const filtered = reversed.filter((item) => {
      if (globalCpnFilterStatus === 'ready' && item.descargado) return false;
      if (globalCpnFilterStatus === 'downloaded' && !item.descargado) return false;
      if (globalCpnFilterStatus.startsWith('cat:')) {
        const want = globalCpnFilterStatus.slice(4).toLowerCase();
        if (String(item.categoria || '').toLowerCase() !== want) return false;
      }
      if (q) {
        const deckMatch = findCouponInDeckByTitle(item.titulo);
        const hay = `${item.numero || ''} ${item.titulo || ''} ${item.categoria || ''} ${deckMatch ? deckMatch.desc : ''} ${item.dia || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:28px;color:#94a3b8;">No hay cupones que coincidan con ese filtro ✨</div>`;
      return;
    }

    listEl.innerHTML = filtered.map((item, idx) => {
      const deckMatch = findCouponInDeckByTitle(item.titulo);
      const emoji = deckMatch ? deckMatch.emoji : '🎟️';
      const desc = deckMatch ? deckMatch.desc : 'Cupón oficial registrado en la Cuponera del Infinito.';
      const numLabel = item.numero || `#${String(globalCpnCacheItems.length - idx).padStart(2, '0')}`;
      const pal = getCategoryPalette(item.categoria);
      const badgeColor = item.descargado
        ? 'background:rgba(52,211,153,0.16);color:#6ee7b7;border:1px solid rgba(52,211,153,0.38);'
        : 'background:rgba(56,189,248,0.14);color:#7dd3fc;border:1px solid rgba(56,189,248,0.38);';
      const statusText = item.descargado ? '✅ Descargado para canje' : '✨ Listo para canjear';
      const dateStr = item.fechaDia || item.fechaHora || 'Registrado';
      const dayTag = item.dia ? ` • ${item.dia}` : '';

      return `
        <article class="gcpn-ticket" style="--cat-border:${pal.border}; --cat-glow:${pal.glow};">
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:9px;">
              <span style="font-size:1.55rem;">${emoji}</span>
              <span style="font-size:0.74rem;font-weight:700;color:${pal.color};background:${pal.bg};border:1px solid ${pal.border};padding:4px 10px;border-radius:999px;">${numLabel} • ${item.categoria || 'Infinito'}</span>
            </div>
            <h4 style="margin:0 0 6px;font-size:1.02rem;color:#fff;font-family:'Cinzel',Georgia,serif;">${item.titulo}</h4>
            <p style="margin:0 0 8px;font-size:0.83rem;line-height:1.48;color:#cbd5e1;">${desc}</p>
          </div>
          <div class="gcpn-ticket-stub">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
              <span class="gcpn-status-pill" style="display:inline-block;font-size:0.72rem;font-weight:600;padding:3px 9px;border-radius:999px;${badgeColor}">${statusText}</span>
              <span style="font-size:0.73rem;color:#94a3b8;">${dateStr}${dayTag}</span>
            </div>
            <div class="gcpn-actions-row">
              <button type="button" class="gcpn-btn gcpn-btn-secondary global-cpn-view-btn" data-fidx="${idx}">👁️ Ver boleto</button>
              <button type="button" class="gcpn-btn global-cpn-dl-btn" data-fidx="${idx}">⬇️ Descargar</button>
              <button type="button" class="gcpn-btn gcpn-btn-copy global-cpn-copy-btn" data-fidx="${idx}">📋 Copiar texto</button>
              <button type="button" class="gcpn-btn gcpn-btn-wa global-cpn-wa-btn" data-fidx="${idx}">💬 WhatsApp</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    const buildCouponObj = (item, fallbackNum) => {
      const deckMatch = findCouponInDeckByTitle(item.titulo);
      const numericTicket = Number(String(item.numero || '').replace(/\D/g, '')) || fallbackNum;
      return {
        numericTicket,
        couponObj: deckMatch || {
          id: numericTicket,
          cat: item.categoria || 'Infinito ∞',
          emoji: '🎟️',
          title: item.titulo,
          desc: 'Cupón oficial desbloqueado en la Cuponera del Infinito.'
        }
      };
    };

    listEl.querySelectorAll('.global-cpn-view-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = filtered[Number(btn.dataset.fidx)];
        const { couponObj, numericTicket } = buildCouponObj(item, 1);
        generateCouponImage(couponObj, numericTicket, item.fechaDia || 'Registrado', false, false);
      });
    });

    listEl.querySelectorAll('.global-cpn-dl-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = filtered[Number(btn.dataset.fidx)];
        const { couponObj, numericTicket } = buildCouponObj(item, 1);
        const shouldLog = !item.descargado && window.__MANU_TEST_MODE__ !== true;
        generateCouponImage(couponObj, numericTicket, item.fechaDia || 'Registrado', shouldLog, true);
        if (!item.descargado) {
          item.descargado = true;
          renderGlobalCouponsGrid();
        }
      });
    });

    listEl.querySelectorAll('.global-cpn-copy-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const item = filtered[Number(btn.dataset.fidx)];
        const num = item.numero || '';
        const ct = getActiveCouponTheme();
        const sym = ct === 'thor' ? '⚡' : (ct === 'tsukishima' ? '🌙' : '∞');
        const msg = `¡Hola Pedro! Quiero canjear mi Cupón ${num}: «${item.titulo}» 🎟️${sym}`;
        try {
          await navigator.clipboard.writeText(msg);
          const prev = btn.textContent;
          btn.textContent = '✓ ¡Copiado!';
          setTimeout(() => { btn.textContent = prev; }, 2200);
        } catch {
          btn.textContent = msg;
        }
      });
    });

    listEl.querySelectorAll('.global-cpn-wa-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = filtered[Number(btn.dataset.fidx)];
        const num = item.numero || '';
        const ct = getActiveCouponTheme();
        const sym = ct === 'thor' ? '⚡' : (ct === 'tsukishima' ? '🌙' : '∞');
        const msg = `¡Hola Pedro! Quiero canjear mi Cupón ${num}: «${item.titulo}» 🎟️${sym}`;
        openWhatsAppRedeem(msg);
      });
    });
  }

  window.openGlobalCouponsModal = async function () {
    ensureSharedImageModal();
    ensureGlobalCouponsStyles();

    let modal = document.getElementById('globalCalendarCouponsModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'globalCalendarCouponsModal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('data-no-gojo', '1');
      modal.style.cssText = [
        'position:fixed', 'inset:0', 'z-index:99990',
        'background:rgba(3,7,18,0.88)', 'backdrop-filter:blur(12px)',
        'display:none', 'align-items:center', 'justify-content:center',
        'padding:16px', 'overflow-y:auto'
      ].join(';');

      modal.innerHTML = `
        <div class="gcpn-shell">
          <div class="gcpn-header">
            <div style="flex:1; min-width:230px;">
              <span id="globalCpnEyebrow" style="display:inline-block;font-size:0.74rem;letter-spacing:0.15em;text-transform:uppercase;color:#38bdf8;font-weight:700;">Cuponera Oficial del Infinito ∞</span>
              <h2 style="margin:4px 0 6px;font-family:'Cinzel',Georgia,serif;font-size:1.55rem;color:#fff;">🎟️ Cuponera de Manu</h2>
              <p id="globalCpnSummary" style="margin:0;font-size:0.88rem;color:#cbd5e1;">Sincronizando tu Cuponera del Infinito...</p>
              <div class="gcpn-progress-wrap">
                <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:#94a3b8;">
                  <span>Colección desbloqueada</span>
                  <strong id="globalCpnPctText" style="color:#7dd3fc;">0%</strong>
                </div>
                <div class="gcpn-progress-track">
                  <div class="gcpn-progress-fill" id="globalCpnProgressFill"></div>
                </div>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button type="button" id="globalCpnRefreshBtn" style="background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.4);color:#7dd3fc;border-radius:999px;padding:8px 14px;font-size:0.82rem;font-weight:600;cursor:pointer;touch-action:manipulation;">🔄 Actualizar</button>
              <button type="button" id="globalCpnCloseBtn" style="background:rgba(248,113,113,0.16);border:1px solid rgba(248,113,113,0.4);color:#fecaca;border-radius:999px;padding:8px 14px;font-size:0.82rem;font-weight:600;cursor:pointer;touch-action:manipulation;">✕ Cerrar</button>
            </div>
          </div>

          <div class="gcpn-toolbar">
            <div class="gcpn-filters" id="globalCpnFilters"></div>
            <input type="search" id="globalCpnSearch" class="gcpn-search" placeholder="🔍 Buscar cupón..." />
          </div>

          <div id="globalCpnList" class="gcpn-grid"></div>
        </div>
      `;

      document.body.appendChild(modal);

      const closeFn = () => { modal.style.display = 'none'; };
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeFn();
      });
      document.getElementById('globalCpnCloseBtn').addEventListener('click', closeFn);
      document.getElementById('globalCpnRefreshBtn').addEventListener('click', () => {
        window.openGlobalCouponsModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display === 'flex') closeFn();
      });
      document.getElementById('globalCpnSearch').addEventListener('input', (e) => {
        globalCpnSearchQuery = e.target.value || '';
        renderGlobalCouponsGrid();
      });
    }

    modal.style.display = 'flex';
    const cpnTheme = getActiveCouponTheme();
    const isThor = cpnTheme === 'thor';
    const isTsuki = cpnTheme === 'tsukishima';
    const eyebrowEl = document.getElementById('globalCpnEyebrow');
    if (eyebrowEl) {
      eyebrowEl.textContent = isThor
        ? 'Cuponera Oficial de Asgard ⚡'
        : (isTsuki ? 'Cuponera Oficial de Karasuno 🌙🏐' : 'Cuponera Oficial del Infinito ∞');
      eyebrowEl.style.color = isThor ? '#fde047' : (isTsuki ? '#fb923c' : '#38bdf8');
    }
    const refreshBtnEl = document.getElementById('globalCpnRefreshBtn');
    if (refreshBtnEl) {
      refreshBtnEl.style.borderColor = isThor ? 'rgba(250,204,21,0.45)' : (isTsuki ? 'rgba(249,115,22,0.48)' : 'rgba(56,189,248,0.4)');
      refreshBtnEl.style.background = isThor ? 'rgba(250,204,21,0.14)' : (isTsuki ? 'rgba(249,115,22,0.14)' : 'rgba(56,189,248,0.14)');
      refreshBtnEl.style.color = isThor ? '#fef08a' : (isTsuki ? '#fed7aa' : '#7dd3fc');
    }
    const summaryEl = document.getElementById('globalCpnSummary');
    const listEl = document.getElementById('globalCpnList');
    const filtersEl = document.getElementById('globalCpnFilters');
    const pctTextEl = document.getElementById('globalCpnPctText');
    const progFillEl = document.getElementById('globalCpnProgressFill');

    summaryEl.textContent = 'Sincronizando tu Cuponera del Infinito...';
    listEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:28px;color:#94a3b8;">⏳ Cargando tus boletos oficiales...</div>`;

    const sheetData = await fetchCouponsFromSheet();
    if (!sheetData) {
      summaryEl.textContent = 'No se pudo sincronizar tu cuponera en este momento.';
      listEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:24px;color:#fca5a5;">Verifica tu conexión e intenta pulsar "Actualizar".</div>`;
      return;
    }

    const items = Array.isArray(sheetData.unlockedCoupons) ? sheetData.unlockedCoupons : [];
    globalCpnCacheItems = items;
    globalCpnFilterStatus = 'all';
    globalCpnSearchQuery = '';
    const searchInput = document.getElementById('globalCpnSearch');
    if (searchInput) searchInput.value = '';

    const todayUsed = Number(sheetData.todayScratchedCount || 0);
    const remainingTotal = Math.max(0, COUPONS_DECK.length - items.length);
    const pct = Math.min(100, Math.round((items.length / COUPONS_DECK.length) * 100));

    summaryEl.innerHTML = `
      <strong>${items.length}</strong> de ${COUPONS_DECK.length} desbloqueados • <strong>${remainingTotal}</strong> por descubrir • Hoy: <strong>${todayUsed} / ${MAX_PER_DAY}</strong>
    `;
    if (pctTextEl) pctTextEl.textContent = `${items.length}/${COUPONS_DECK.length} (${pct}%)`;
    if (progFillEl) progFillEl.style.width = `${pct}%`;

    // Construir píldoras de filtro dinámico
    if (filtersEl) {
      const readyCount = items.filter((i) => !i.descargado).length;
      const dlCount = items.filter((i) => i.descargado).length;
      const cats = Array.from(new Set(items.map((i) => String(i.categoria || '').trim()).filter(Boolean)));

      const filterDefs = [
        { key: 'all', label: `Todos (${items.length})` },
        { key: 'ready', label: `✨ Listos (${readyCount})` },
        { key: 'downloaded', label: `✅ Descargados (${dlCount})` },
        ...cats.slice(0, 6).map((c) => ({ key: `cat:${c}`, label: c }))
      ];

      filtersEl.innerHTML = filterDefs.map((f) => `
        <button type="button" class="gcpn-filter-btn ${f.key === 'all' ? 'active' : ''}" data-gfilter="${f.key}">${f.label}</button>
      `).join('');

      filtersEl.querySelectorAll('.gcpn-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          filtersEl.querySelectorAll('.gcpn-filter-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          globalCpnFilterStatus = btn.dataset.gfilter;
          renderGlobalCouponsGrid();
        });
      });
    }

    if (items.length === 0) {
      listEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:28px;color:#cbd5e1;">Aún no has raspado tu primer cupón. ¡Entra a cualquier día para descubrir el primero! ✨</div>`;
      return;
    }

    renderGlobalCouponsGrid();
  };

  /* ================= PANEL INTERACTIVO EN CADA DÍA ================= */
  const container = document.getElementById('infinityCouponsPanel');
  if (!container) return;

  let simulatedOffsetMs = 0;
  let isSyncingFromSheet = !isPreviewMode;
  let todayScratchedIds = []; // Solo los IDs raspados HOY (máx 2)
  let totalHistoricalCount = 0;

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
    const defaultState = { u: [], td: [], d: '', c: 0, n: 0, t: {}, p: null };
    try {
      const rawLocal = localStorage.getItem(STORAGE_KEY);
      const rawCookie = readCookie(COOKIE_KEY);
      const chosen = rawLocal || rawCookie;
      if (!chosen) return defaultState;
      const parsed = JSON.parse(chosen);
      return {
        u: Array.isArray(parsed.u) ? parsed.u : [],
        td: Array.isArray(parsed.td) ? parsed.td : [],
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
      state.td = [];
      todayScratchedIds = [];
      saveState(state);
      return true;
    }
    todayScratchedIds = Array.isArray(state.td) ? [...state.td] : [];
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

  async function syncWithGoogleSheet() {
    if (isPreviewMode) {
      isSyncingFromSheet = false;
      totalHistoricalCount = state.u.length;
      renderAll();
      return;
    }

    isSyncingFromSheet = true;
    renderAll();

    const sheetData = await fetchCouponsFromSheet();
    isSyncingFromSheet = false;

    if (sheetData && Array.isArray(sheetData.unlockedCoupons)) {
      syncDailyRollover();
      const mergedIds = [];
      const mergedSeen = new Set();
      let extraCount = 0;

      // 1. Registrar todos los históricos de la hoja para excluirlos del sorteo
      sheetData.unlockedCoupons.forEach((item) => {
        const match = findCouponInDeckByTitle(item.titulo);
        if (match) {
          if (!mergedSeen.has(match.id)) {
            mergedSeen.add(match.id);
            mergedIds.push(match.id);
          }
          state.t[match.id] = formatShortFromSheet(item);
        } else if (item.titulo) {
          extraCount += 1;
        }
      });

      state.u.forEach((localId) => {
        if (!mergedSeen.has(localId)) {
          mergedSeen.add(localId);
          mergedIds.push(localId);
        }
      });

      state.u = mergedIds;
      totalHistoricalCount = mergedIds.length + extraCount;

      if (state.p !== null && mergedSeen.has(state.p)) {
        state.p = null;
      }

      // 2. Identificar exclusivamente los raspados de HOY
      const sheetTodayIds = [];
      if (Array.isArray(sheetData.todayUnlocked)) {
        sheetData.todayUnlocked.forEach((item) => {
          const match = findCouponInDeckByTitle(item.titulo);
          if (match && !sheetTodayIds.includes(match.id)) {
            sheetTodayIds.push(match.id);
            state.t[match.id] = formatShortFromSheet(item);
          }
        });
      }

      state.td.forEach((localTodayId) => {
        if (!sheetTodayIds.includes(localTodayId)) {
          sheetTodayIds.push(localTodayId);
        }
      });

      state.td = sheetTodayIds;
      todayScratchedIds = [...sheetTodayIds];

      const sheetTodayCount = Math.max(
        Number(sheetData.todayScratchedCount || 0),
        sheetTodayIds.length
      );
      if (sheetTodayCount > state.c) {
        state.c = sheetTodayCount;
      }

      // 3. Reconstruir el temporizador de 6h si hoy lleva 1 raspado
      if (state.c === 1 && Array.isArray(sheetData.todayUnlocked) && sheetData.todayUnlocked.length > 0) {
        const firstTodayTs = parseSheetDateTimeCO(sheetData.todayUnlocked[0].fechaHora);
        if (firstTodayTs && (!state.n || state.n < firstTodayTs)) {
          state.n = firstTodayTs + COOLDOWN_MS;
        }
      }

      saveState(state);
    } else {
      totalHistoricalCount = state.u.length;
    }

    renderAll();
  }

  container.innerHTML = `
    <section class="coupons-panel-section" aria-label="Cuponera del Infinito">
      <div class="coupons-panel-header">
        <span class="coupons-eyebrow">03 • Recompensas del Infinito ∞</span>
        <h2 class="coupons-title">Tu Cuponera Oficial</h2>
        <p class="coupons-subtitle">
          Tienes acceso a <strong>2 cupones sorpresa por día</strong> (se habilita uno nuevo cada 6 horas). Los que ya reclamaste quedan guardados en tu Cuponera del calendario ✨
        </p>
      </div>

      <div class="coupons-status-bar">
        <div class="status-pill-group">
          <span>Cupos de hoy:</span>
          <span class="status-badge-count" id="cpnDailyBadge">0 / 2 usados</span>
        </div>
        <div class="status-timer-box" id="cpnStatusTimer">Sincronizando ✦</div>
      </div>

      <div class="coupon-unlock-arena" id="cpnUnlockArena"></div>

      <div class="wallet-header" style="flex-wrap:wrap;gap:10px;">
        <h3 class="wallet-title">🎟️ Cupones Raspados Hoy</h3>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span class="wallet-counter" id="cpnWalletCount">0 / 2 hoy • 50 restantes</span>
          <button
            type="button"
            id="openAllCouponsFromDayBtn"
            style="padding:7px 14px;border-radius:999px;border:1px solid rgba(56,189,248,0.45);background:rgba(56,189,248,0.14);color:#7dd3fc;font-size:0.8rem;font-weight:700;cursor:pointer;"
          >
            Ver toda mi Cuponera →
          </button>
        </div>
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
  `;

  ensureSharedImageModal();

  const dailyBadge = document.getElementById('cpnDailyBadge');
  const statusTimer = document.getElementById('cpnStatusTimer');
  const unlockArena = document.getElementById('cpnUnlockArena');
  const walletCount = document.getElementById('cpnWalletCount');
  const walletGrid = document.getElementById('cpnWalletGrid');
  const openAllBtn = document.getElementById('openAllCouponsFromDayBtn');

  if (openAllBtn) {
    openAllBtn.addEventListener('click', () => {
      if (window.openGlobalCouponsModal) window.openGlobalCouponsModal();
    });
  }

  let activeScratchCouponId = null;

  function finalizeCouponUnlock(coupon) {
    if (!coupon) return;
    syncDailyRollover();
    const now = getNow();

    if (state.c >= MAX_PER_DAY) return;
    if (state.c === 1 && now < state.n) return;

    if (!state.u.includes(coupon.id)) {
      state.u.push(coupon.id);
    }
    if (!state.td.includes(coupon.id)) {
      state.td.push(coupon.id);
    }
    todayScratchedIds = [...state.td];
    totalHistoricalCount = Math.max(totalHistoricalCount + 1, state.u.length);

    state.t[coupon.id] = formatShortDate(now);
    state.c += 1;
    state.p = null;

    if (state.c === 1) {
      state.n = now + COOLDOWN_MS;
    }

    activeScratchCouponId = null;
    saveState(state);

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
    if (isSyncingFromSheet) {
      statusTimer.textContent = 'Sincronizando cuponera ✦';
      unlockArena.innerHTML = `
        <div class="cooldown-lock-card">
          <span class="cooldown-lock-icon">⏳</span>
          <h3 class="cooldown-lock-title">Verificando tus cupones de hoy...</h3>
          <p class="cooldown-lock-sub">Consultando tus cupones ya reclamados para no repetir ninguno ✨</p>
        </div>
      `;
      return;
    }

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
          <h3 class="cooldown-lock-title">Ya reclamaste tus 2 cupones de hoy</h3>
          <div class="cooldown-big-clock" id="cpnLiveClock">${formatDuration(remainingToTomorrow)}</div>
          <p class="cooldown-lock-sub">
            Pasadas estas horas se habilitará un nuevo cupón al azar entre los <strong>${remainingCount} cupones restantes</strong>. Todos tus anteriores están en <strong>🎟️ Cuponera</strong> ∞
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
            Ya raspaste 1 cupón hoy (lo ves justo abajo para descargarlo). En cuanto termine el contador podrás raspar el segundo entre los <strong>${remainingCount} restantes</strong> ✨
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
    const totalUsed = Math.max(totalHistoricalCount, state.u.length);
    walletCount.textContent = `${todayScratchedIds.length} / ${MAX_PER_DAY} hoy • ${remainingCount} restantes`;

    if (openAllBtn) {
      openAllBtn.textContent = `Ver toda mi Cuponera (${totalUsed}) →`;
    }

    if (todayScratchedIds.length === 0) {
      walletGrid.innerHTML = `
        <div class="wallet-empty-msg">
          Aún no has raspado cupones hoy. Desliza tu dedo arriba para descubrir el primero (tus <strong>${totalUsed}</strong> cupones anteriores están guardados en <strong>Ver toda mi Cuponera</strong>) ✦
        </div>
      `;
      return;
    }

    const reversedTodayIds = [...todayScratchedIds].reverse();
    walletGrid.innerHTML = reversedTodayIds.map((id) => {
      const cpn = COUPONS_DECK.find((item) => item.id === id) || COUPONS_DECK[0];
      const ticketNum = Math.max(1, state.u.indexOf(id) + 1);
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

    walletGrid.querySelectorAll('.download-coupon-btn[data-dl-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.dlId);
        const num = Number(btn.dataset.dlNum);
        const cpn = COUPONS_DECK.find((item) => item.id === id) || COUPONS_DECK[0];
        const label = state.t[id] || formatShortDate(getNow());
        generateCouponImage(cpn, num, label, true);
      });
    });
  }

  function renderAll() {
    renderUnlockArena();
    renderWallet();
  }

  setInterval(() => {
    if (isSyncingFromSheet) return;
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
      todayScratchedIds = [];
      totalHistoricalCount = 0;
      state = { u: [], td: [], d: '', c: 0, n: 0, t: {}, p: null };
      saveState(state);
      renderAll();
    });
  }

  syncWithGoogleSheet();
})();