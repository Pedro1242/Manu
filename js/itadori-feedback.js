/* ================= BUZÓN DIARIO DE SUGERENCIAS CON ITADORI ================= */
(function () {
  // URL oficial de Google Apps Script
  const SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbxBHfdHasn0zuCnAlrPsCqjlSMFBXIOvbfXymiN-5vSVVafuSnXONg5CdIxPFahj8Z-6w/exec';

  const isPreviewMode = new URLSearchParams(window.location.search).get('preview') === '1';
  const STORAGE_KEY = isPreviewMode ? 'manu_itadori_fb_test_v1' : 'manu_itadori_fb_prod_v1';
  const isSubfolder = window.location.pathname.includes('/dias/');
  const imgPrefix = isSubfolder ? '../assets/img/' : 'assets/img/';

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function hasSentToday() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return saved.date === getTodayKey();
    } catch (e) {
      return false;
    }
  }

  function markSentToday(text) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: getTodayKey(), text }));
    } catch (e) {}
  }

  const fabBtn = document.createElement('button');
  fabBtn.type = 'button';
  fabBtn.className = 'itadori-fab-btn';
  fabBtn.setAttribute('aria-label', 'Buzón de sugerencias de Itadori');

  const modal = document.createElement('div');
  modal.className = 'itadori-modal-backdrop';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');

  function avatarMarkup() {
    return `
      <img src="${imgPrefix}itadori-icon.png"
           onerror="if(!this.dataset.t){this.dataset.t='1';this.src='${imgPrefix}itadori-icon.gif';}else{this.style.display='none';this.parentElement.textContent='🐯';}"
           alt="Yuji Itadori" />
    `;
  }

  function renderWidget() {
    const sent = hasSentToday();
    fabBtn.classList.toggle('done-today', sent);
    fabBtn.innerHTML = `
      <span class="itadori-avatar-ring">${avatarMarkup()}</span>
      <span>${sent ? 'Sugerencia enviada hoy ✓' : '¿Ideas para próximos días?'}</span>
      <span class="itadori-pulse-dot"></span>
    `;

    modal.innerHTML = `
      <div class="itadori-modal-box">
        <div class="itadori-hero-badge">${avatarMarkup()}</div>
        <h3 class="itadori-modal-title">¡Hey, Manu! Soy Itadori ✌️</h3>
        ${sent ? `
          <div class="itadori-locked-note">
            ¡Ya recibí tu idea de hoy y se la pasé directo a Pedro! Mañana se habilita de nuevo por si se te ocurre algo más para los próximos sobres ✨
          </div>
          <div class="itadori-modal-btns">
            <button type="button" class="itadori-close-btn" id="itadoriCloseBtn">Listo</button>
          </div>
        ` : `
          <p class="itadori-modal-desc">
            ¿Qué te gustaría ver, escuchar o jugar en un próximo día del calendario? Puedes dejar <strong>1 sugerencia por día</strong> aquí abajo:
          </p>
          <textarea class="itadori-textarea" id="itadoriInput" maxlength="350" placeholder="Ej: Quiero una canción específica, un juego, una historia, una foto..."></textarea>
          <div class="itadori-modal-btns">
            <button type="button" class="itadori-send-btn" id="itadoriSendBtn">Enviar idea a Pedro ✨</button>
            <button type="button" class="itadori-close-btn" id="itadoriCloseBtn">Ahora no</button>
          </div>
        `}
      </div>
    `;

    modal.querySelector('#itadoriCloseBtn').addEventListener('click', () => modal.classList.remove('open'));

    const sendBtn = modal.querySelector('#itadoriSendBtn');
    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        const input = modal.querySelector('#itadoriInput');
        const msg = (input.value || '').trim();
        if (!msg) {
          input.focus();
          return;
        }

        sendBtn.disabled = true;
        sendBtn.textContent = 'Enviando...';

        if (!isPreviewMode && SHEETS_WEBHOOK_URL && !SHEETS_WEBHOOK_URL.includes('PEGA_AQUI')) {
          try {
            fetch(SHEETS_WEBHOOK_URL, {
              method: 'POST',
              mode: 'no-cors',
              keepalive: true,
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: JSON.stringify({
                tipo: 'sugerencia',
                diaActual: document.title || window.location.pathname,
                sugerencia: msg
              })
            });
          } catch (err) {}
        }

        markSentToday(msg);
        if (window.emitCursedWave) {
          window.emitCursedWave(window.innerWidth / 2, window.innerHeight / 2, 24);
        }
        renderWidget();
      });
    }
  }

  fabBtn.addEventListener('click', () => {
    renderWidget();
    modal.classList.add('open');
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  document.body.appendChild(fabBtn);
  document.body.appendChild(modal);
  renderWidget();
})();