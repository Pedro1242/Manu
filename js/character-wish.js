/* ================= VENTANA SUTIL: "¿QUÉ OTRO PERSONAJE QUIERES VER?" ================= */
(function () {
  if (/\/dias\//i.test(window.location.pathname)) return;

  const SHEETS_API_URL =
    'https://script.google.com/macros/s/AKfycbxBHfdHasn0zuCnAlrPsCqjlSMFBXIOvbfXymiN-5vSVVafuSnXONg5CdIxPFahj8Z-6w/exec';

  const ANSWER_DAY_ID = 'index-personaje-manu';
  const QUESTION_LABEL = '¿Qué otro personaje quieres ver en el calendario?';

  const isDevMode = () => window.__MANU_TEST_MODE__ === true;
  const getSavedKey = () => (isDevMode() ? 'manu_char_wish_dev_v1' : 'manu_char_wish_prod_v1');
  const DISMISS_SESSION_KEY = 'manu_char_wish_dismissed_v1';

  const QUICK_IDEAS = [
    'Dean Winchester 🚗',
    'Castiel 🪽',
    'Damon Salvatore 🦇',
    'Steve McGarrett 🌺',
    'Max Verstappen 🏎️',
    'Yuji Itadori 🐯'
  ];

  let modalEl = null;
  let autoCheckStarted = false;

  function isAuthLocked() {
    if (document.documentElement.classList.contains('auth-locked')) return true;
    const portal = document.getElementById('manuAuthPortal');
    return Boolean(portal && !portal.classList.contains('auth-is-modal'));
  }

  function isCalendarVisible() {
    const stage = document.getElementById('calendarStage');
    return Boolean(stage && stage.classList.contains('active'));
  }

  function getLocalAnswer() {
    try {
      const raw = JSON.parse(localStorage.getItem(getSavedKey()) || 'null');
      return raw && raw.answer ? raw : null;
    } catch {
      return null;
    }
  }

  function saveLocalAnswer(answer) {
    try {
      localStorage.setItem(getSavedKey(), JSON.stringify({
        answer,
        updatedAt: new Date().toISOString()
      }));
    } catch {}
  }

  function wasDismissedThisSession() {
    try {
      return sessionStorage.getItem(DISMISS_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  }

  function markDismissedThisSession() {
    try {
      sessionStorage.setItem(DISMISS_SESSION_KEY, '1');
    } catch {}
  }

  async function checkRemoteAlreadyAnswered() {
    if (isDevMode()) return false;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2400);
      const res = await fetch(SHEETS_API_URL, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) return false;
      const data = await res.json();
      const row = data && data[ANSWER_DAY_ID];
      if (row && row.answer && String(row.answer).trim()) {
        saveLocalAnswer(String(row.answer).trim());
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async function submitCharacterWish(value) {
    const clean = String(value || '').trim();
    if (!clean) return { ok: false, devSimulated: false };

    saveLocalAnswer(clean);

    if (isDevMode()) {
      return { ok: true, devSimulated: true };
    }

    try {
      // 1. Guarda en RespuestasManu para sincronizar entre dispositivos y no volver a preguntar
      await fetch(SHEETS_API_URL, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          dayId: ANSWER_DAY_ID,
          question: QUESTION_LABEL,
          answer: clean
        })
      });

      // 2. También registra copia en Sugerencias para visibilidad rápida
      await fetch(SHEETS_API_URL, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          tipo: 'sugerencia',
          diaActual: 'Portada • Nuevo Personaje',
          sugerencia: `Personaje pedido para el calendario: ${clean}`
        })
      });

      return { ok: true, devSimulated: false };
    } catch {
      return { ok: false, devSimulated: false };
    }
  }

  function closeModal(rememberDismiss = false) {
    if (!modalEl) return;
    modalEl.classList.remove('open');
    modalEl.setAttribute('aria-hidden', 'true');
    if (rememberDismiss) markDismissedThisSession();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderModalContent(allowEdit = false) {
    if (!modalEl) return;
    const saved = getLocalAnswer();
    const showForm = allowEdit || !saved;

    modalEl.innerHTML = `
      <div class="char-wish-card" data-no-gojo="1">
        <button type="button" class="char-wish-close" id="charWishCloseX" aria-label="Cerrar">✕</button>
        <div class="char-wish-eyebrow">✨ Multiverso del Calendario</div>
        <h3 class="char-wish-title">¿Qué otro personaje quieres ver?</h3>

        ${showForm ? `
          <p class="char-wish-desc">
            Ahora puedes alternar entre <strong>Gojo</strong> y <strong>Thor</strong>. Si hay otro personaje, serie o actor que te gustaría tener aquí con su propia música y temática, escríbelo abajo y lo preparamos a tu gusto ✨
          </p>

          <div class="char-wish-chips" id="charWishChips">
            ${QUICK_IDEAS.map((idea) => `<button type="button" class="char-wish-chip" data-idea="${idea}">${idea}</button>`).join('')}
          </div>

          <form class="char-wish-form" id="charWishForm">
            <input
              type="text"
              id="charWishInput"
              class="char-wish-input"
              maxlength="120"
              autocomplete="off"
              placeholder="Ej: Dean Winchester, Damon, otro anime o actor..."
              value="${saved && saved.answer ? escapeHtml(saved.answer) : ''}"
            />
            <div class="char-wish-actions">
              <button type="submit" class="char-wish-submit" id="charWishSubmitBtn">✨ Enviar idea</button>
              <button type="button" class="char-wish-later" id="charWishLaterBtn">Ahora no</button>
            </div>
          </form>
          <p class="char-wish-feedback" id="charWishFeedback"></p>
        ` : `
          <div class="char-wish-saved-box">
            <span class="char-wish-saved-label">Tu elección guardada ✨</span>
            <strong class="char-wish-saved-val">${escapeHtml(saved.answer)}</strong>
          </div>
          <p class="char-wish-desc" style="margin-bottom:14px;">
            ¡Ya anoté tu idea para trabajarla en el calendario! Si se te ocurre otro personaje diferente, también puedes cambiarla cuando quieras.
          </p>
          <div class="char-wish-actions">
            <button type="button" class="char-wish-submit" id="charWishDoneBtn">Listo ✨</button>
            <button type="button" class="char-wish-later" id="charWishEditBtn">Sugerir otro</button>
          </div>
        `}
      </div>
    `;

    modalEl.querySelector('#charWishCloseX')?.addEventListener('click', () => closeModal(true));
    modalEl.querySelector('#charWishLaterBtn')?.addEventListener('click', () => closeModal(true));
    modalEl.querySelector('#charWishDoneBtn')?.addEventListener('click', () => closeModal(false));
    modalEl.querySelector('#charWishEditBtn')?.addEventListener('click', () => renderModalContent(true));

    const input = modalEl.querySelector('#charWishInput');
    modalEl.querySelectorAll('.char-wish-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        if (!input) return;
        const cleanIdea = chip.dataset.idea.replace(/\s*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+\s*$/u, '').trim();
        input.value = cleanIdea;
        input.focus();
      });
    });

    const form = modalEl.querySelector('#charWishForm');
    if (form && input) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const val = input.value.trim();
        const fb = modalEl.querySelector('#charWishFeedback');
        const btn = modalEl.querySelector('#charWishSubmitBtn');
        if (!val) {
          if (fb) fb.textContent = 'Escribe un nombre o elige una opción arriba ✨';
          input.focus();
          return;
        }
        if (btn) {
          btn.disabled = true;
          btn.textContent = 'Guardando...';
        }
        const res = await submitCharacterWish(val);
        if (window.emitCursedWave) {
          window.emitCursedWave(window.innerWidth / 2, window.innerHeight / 2, 26);
        }
        if (res.devSimulated && fb) {
          if (btn) {
            btn.disabled = false;
            btn.textContent = '✨ Enviar idea';
          }
          fb.textContent = `🛡️ Modo Dev: «${val}» simulado localmente (sin enviar al Excel).`;
          return;
        }
        renderModalContent(false);
      });
    }
  }

  function ensureModalMounted() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.id = 'charWishBackdrop';
    modalEl.className = 'char-wish-backdrop';
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');
    modalEl.setAttribute('aria-hidden', 'true');
    modalEl.setAttribute('data-no-gojo', '1');
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModal(true);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalEl.classList.contains('open')) {
        closeModal(true);
      }
    });
    document.body.appendChild(modalEl);
    return modalEl;
  }

  function openCharacterWishModal(forceOpen = false) {
    if (isAuthLocked()) return;
    ensureModalMounted();
    renderModalContent(Boolean(forceOpen && !getLocalAnswer()));
    modalEl.classList.add('open');
    modalEl.setAttribute('aria-hidden', 'false');
    const input = modalEl.querySelector('#charWishInput');
    if (input) setTimeout(() => input.focus(), 180);
  }

  window.openCharacterWishModal = openCharacterWishModal;

  async function maybeAutoPrompt() {
    if (autoCheckStarted) return;
    if (isAuthLocked() || !isCalendarVisible()) return;
    if (wasDismissedThisSession()) return;
    if (getLocalAnswer()) return;
    // En Modo Dev no interrumpe automáticamente; se prueba desde el selector de personaje
    if (isDevMode()) return;

    autoCheckStarted = true;
    const alreadyRemote = await checkRemoteAlreadyAnswered();
    if (alreadyRemote) return;

    // Esperar un instante suave y comprobar que no haya otro modal abierto (notificaciones/cuponera/temas)
    setTimeout(() => {
      if (isAuthLocked() || !isCalendarVisible() || wasDismissedThisSession() || getLocalAnswer()) return;
      const anyModalOpen = Boolean(document.querySelector(
        '.notif-modal-backdrop.open, .coupons-modal-backdrop.open, .theme-modal-backdrop.open, .itadori-modal-backdrop.open'
      ));
      if (!anyModalOpen) {
        openCharacterWishModal(false);
      }
    }, 1150);
  }

  window.addEventListener('DOMContentLoaded', () => {
    const stage = document.getElementById('calendarStage');
    if (!stage) return;

    // Observa cuando Manu abre el sobre y entra al calendario
    const stageObs = new MutationObserver(() => {
      if (isCalendarVisible() && !isAuthLocked()) {
        maybeAutoPrompt();
      }
    });
    stageObs.observe(stage, { attributes: true, attributeFilter: ['class'] });

    // Observa también el desbloqueo del login
    const docObs = new MutationObserver(() => {
      if (!isAuthLocked() && isCalendarVisible()) {
        maybeAutoPrompt();
      }
    });
    docObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    if (isCalendarVisible() && !isAuthLocked()) {
      maybeAutoPrompt();
    }
  });
})();
