/* ================= PORTAL DE ACCESO (MANU) + ESCUDO DE MODO PRUEBAS (PEDRO) ================= */
(function () {
  const AUTH_STORAGE_KEY = 'manu_portal_auth_v1'; // 'manu' | 'test'
  const SITE_VERSION_KEY = 'manu_site_version_v1';
  const MANU_TOKEN = 'TWljYW5Hb2pv'; // MicanGojo
  const TEST_TOKEN = 'UGVkcm9EZXY='; // PedroDev

  const isDayPage = /\/dias\//i.test(window.location.pathname);
  const assetPrefix = isDayPage ? '../' : '';
  const escudoSrc = `${assetPrefix}assets/img/login/escudo.webp`;

  function getSavedSiteVersion() {
    try { return localStorage.getItem(SITE_VERSION_KEY) || ''; } catch { return ''; }
  }

  function withSiteVersion(rawUrl) {
    const str = String(rawUrl || '').trim();
    const v = getSavedSiteVersion();
    if (!str || !v || /^(https?:|mailto:|tel:|#|javascript:)/i.test(str)) return str;
    try {
      const [pathPart, hashPart] = str.split('#');
      const [base, query] = pathPart.split('?');
      const params = new URLSearchParams(query || '');
      params.set('v', v);
      return `${base}?${params.toString()}${hashPart ? '#' + hashPart : ''}`;
    } catch {
      return str;
    }
  }

  window.getManuSiteVersion = getSavedSiteVersion;
  window.withSiteVersion = withSiteVersion;

  function patchInternalLinksVersion() {
    const v = getSavedSiteVersion();
    if (!v) return;
    document.querySelectorAll('a.day-portal, a.notif-go-link, a.back-portal-btn').forEach((a) => {
      const raw = a.getAttribute('href');
      if (!raw) return;
      a.setAttribute('href', withSiteVersion(raw));
    });
  }

  function checkSiteVersionUpdate() {
    if (!/^https?:/i.test(window.location.protocol)) return;
    const nativeFetch = window.__MANU_NATIVE_FETCH__ || window.fetch.bind(window);
    nativeFetch(`${assetPrefix}version.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((res) => (res && res.ok ? res.json() : null))
      .then((data) => {
        const remoteV = data && data.v ? String(data.v).trim() : '';
        if (!remoteV) return;
        const savedV = getSavedSiteVersion();
        try { localStorage.setItem(SITE_VERSION_KEY, remoteV); } catch {}
        patchInternalLinksVersion();

        if (savedV && savedV !== remoteV) {
          let alreadyReloaded = '';
          try { alreadyReloaded = sessionStorage.getItem('manu_reloaded_v') || ''; } catch {}
          if (alreadyReloaded !== remoteV) {
            try { sessionStorage.setItem('manu_reloaded_v', remoteV); } catch {}
            const nextUrl = new URL(window.location.href);
            nextUrl.searchParams.set('v', remoteV);
            window.location.replace(nextUrl.toString());
          }
        }
      })
      .catch(() => {});
  }

  function decodeToken(b64) {
    try { return atob(b64); } catch { return ''; }
  }

  function getAuthRole() {
    try {
      const val = localStorage.getItem(AUTH_STORAGE_KEY);
      return val === 'manu' || val === 'test' ? val : '';
    } catch {
      return '';
    }
  }

  function setAuthRole(role) {
    try {
      if (role) localStorage.setItem(AUTH_STORAGE_KEY, role);
      else localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {}
  }

  let currentRole = getAuthRole();
  let blockedWritesCount = 0;

  // 1. Bloquear vista antes del primer pintado si no está autenticada
  if (!currentRole) {
    document.documentElement.classList.add('auth-locked');
  }

  // 2. Activar bandera y escudo global de fetch cuando está en Modo Pruebas
  window.__MANU_TEST_MODE__ = currentRole === 'test';

  function updateBlockedBadge() {
    const el = document.getElementById('pedroTestBlockedCount');
    if (el) {
      el.textContent = `🛡️ ${blockedWritesCount}`;
    }
  }

  function installFetchTestShield() {
    if (window.__MANU_FETCH_SHIELDED__ || typeof window.fetch !== 'function') return;
    window.__MANU_FETCH_SHIELDED__ = true;

    const nativeFetch = window.fetch.bind(window);
    window.__MANU_NATIVE_FETCH__ = nativeFetch;
    window.fetch = function (input, init) {
      try {
        const url = typeof input === 'string' ? input : (input && input.url) || '';
        const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        const isSheetsPost = url.indexOf('script.google.com') !== -1 && method === 'POST';

        if (window.__MANU_TEST_MODE__ && isSheetsPost) {
          blockedWritesCount += 1;
          updateBlockedBadge();
          console.info('[Modo Pruebas 🛡️] Envío a Google Sheets bloqueado:', init && init.body ? init.body : url);

          return Promise.resolve(
            new Response(
              JSON.stringify({ ok: true, simulated: true, testMode: true }),
              { status: 200, headers: { 'Content-Type': 'application/json' } }
            )
          );
        }
      } catch {}

      return nativeFetch(input, init);
    };
  }

  if (window.__MANU_TEST_MODE__) {
    installFetchTestShield();
  }

  function getActiveAvatarSrc() {
    let activeTheme = 'gojo';
    try {
      activeTheme = localStorage.getItem('manu_active_theme_id_v1') || localStorage.getItem('manu_index_last_theme_v1') || 'gojo';
    } catch {}
    if (activeTheme === 'thor') {
      return `${assetPrefix}assets/img/themes/thor/thor-avatar.gif`;
    }
    return `${assetPrefix}assets/img/mini satoru2.gif`;
  }

  function clearTestLocalSandbox() {
    const keepKeys = new Set([
      AUTH_STORAGE_KEY,
      'manu_index_theme_mode_v1',
      'manu_active_theme_id_v1',
      'manu_index_last_theme_v1'
    ]);
    try {
      const toRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || keepKeys.has(k)) continue;
        if (/^(manu_|dia\d+|ig_|f1_|spn_|thor_|a7x_|nov\d+)/i.test(k)) {
          toRemove.push(k);
        }
      }
      toRemove.forEach((k) => localStorage.removeItem(k));
    } catch {}
    try {
      document.cookie = 'manu_cpn_test_v3=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    } catch {}
  }

  function openAuthPortal(options = {}) {
    const isModal = Boolean(options.isModal);
    let mode = options.startInTest ? 'test' : 'manu';

    const existing = document.getElementById('manuAuthPortal');
    if (existing) existing.remove();

    const portal = document.createElement('div');
    portal.id = 'manuAuthPortal';
    portal.className = `auth-portal-backdrop${isModal ? ' auth-is-modal' : ''}`;
    portal.setAttribute('data-no-gojo', '1');
    portal.setAttribute('role', 'dialog');
    portal.setAttribute('aria-modal', 'true');

    portal.innerHTML = `
      <div class="auth-stars-bg" aria-hidden="true"></div>
      <div class="auth-portal-card" id="authPortalCard">
        ${isModal ? '<button type="button" class="auth-modal-close" id="authModalClose" aria-label="Cerrar">✕</button>' : ''}
        <div class="auth-avatar-ring">
          <div class="auth-avatar-inner">
            <img id="authAvatarImg" src="${getActiveAvatarSrc()}" alt="Portal del Infinito" />
          </div>
        </div>
        <span class="auth-eyebrow" id="authEyebrow">PORTAL DEL INFINITO • DICIEMBRE</span>
        <h2 class="auth-title" id="authTitle">Bienvenida, Manu ∞</h2>
        <p class="auth-subtitle" id="authSubtitle">
          Ingresa tu clave secreta para abrir tu calendario. Solo tendrás que hacerlo una vez en este dispositivo.
        </p>

        <div class="auth-user-pill">
          <div class="auth-user-left">
            <span class="auth-user-label">Usuario</span>
            <span class="auth-user-name" id="authUserName">Manu ∞</span>
          </div>
          <span class="auth-user-badge" id="authUserBadge">✦ Espacio Privado</span>
        </div>

        <form id="authPortalForm" autocomplete="off">
          <div class="auth-input-wrap">
            <input
              type="password"
              id="authPassInput"
              class="auth-pass-input"
              placeholder="Escribe tu clave secreta..."
              autocomplete="current-password"
              required
            />
            <button type="button" class="auth-eye-btn" id="authEyeBtn" aria-label="Mostrar u ocultar clave">👁️</button>
          </div>
          <button type="submit" class="auth-submit-btn" id="authSubmitBtn">Abrir mi calendario ∞</button>
        </form>

        <p class="auth-feedback-msg" id="authFeedbackMsg"></p>

        <div class="auth-portal-footer">
          <span class="auth-persist-note" id="authPersistNote">Tu sesión quedará guardada automáticamente en este navegador.</span>
          <button type="button" class="auth-crest-btn" id="authSwitchCrestBtn" title="Modo Dev">
            <img src="${escudoSrc}" alt="Modo Dev" />
          </button>
          <button type="button" class="auth-back-manu-btn" id="authBackManuBtn" style="display:none;">
            ← Volver a Manu
          </button>
          ${isModal ? '<button type="button" class="auth-back-manu-btn" id="authLogoutBtn" style="color:#fda4af;">Cerrar sesión</button>' : ''}
        </div>
      </div>
    `;

    document.body.appendChild(portal);

    const card = document.getElementById('authPortalCard');
    const avatarImg = document.getElementById('authAvatarImg');
    const eyebrow = document.getElementById('authEyebrow');
    const title = document.getElementById('authTitle');
    const subtitle = document.getElementById('authSubtitle');
    const userName = document.getElementById('authUserName');
    const userBadge = document.getElementById('authUserBadge');
    const form = document.getElementById('authPortalForm');
    const passInput = document.getElementById('authPassInput');
    const eyeBtn = document.getElementById('authEyeBtn');
    const submitBtn = document.getElementById('authSubmitBtn');
    const feedbackMsg = document.getElementById('authFeedbackMsg');
    const persistNote = document.getElementById('authPersistNote');
    const switchCrestBtn = document.getElementById('authSwitchCrestBtn');
    const backManuBtn = document.getElementById('authBackManuBtn');
    const modalClose = document.getElementById('authModalClose');

    function applyModeUI() {
      feedbackMsg.textContent = '';
      feedbackMsg.classList.remove('ok');
      passInput.value = '';
      if (mode === 'test') {
        card.classList.add('mode-test');
        avatarImg.src = escudoSrc;
        eyebrow.textContent = 'ACCESO PRIVADO • DEV';
        title.textContent = 'Modo Dev';
        subtitle.textContent = 'Ingresa tu clave de acceso para entrar en entorno de desarrollo.';
        userName.textContent = 'Pedro';
        userBadge.textContent = '⚡ Modo Dev';
        passInput.placeholder = 'Clave de acceso...';
        submitBtn.textContent = 'Entrar en Modo Dev ⚡';
        persistNote.textContent = 'Sesión local de desarrollo.';
        switchCrestBtn.style.display = 'none';
        backManuBtn.style.display = 'inline-block';
      } else {
        card.classList.remove('mode-test');
        avatarImg.src = getActiveAvatarSrc();
        eyebrow.textContent = 'PORTAL DEL INFINITO • DICIEMBRE';
        title.textContent = 'Bienvenida, Manu ∞';
        subtitle.textContent = 'Ingresa tu clave secreta para abrir tu calendario. Solo tendrás que hacerlo una vez en este dispositivo.';
        userName.textContent = 'Manu ∞';
        userBadge.textContent = '✦ Espacio Privado';
        passInput.placeholder = 'Escribe tu clave secreta...';
        submitBtn.textContent = 'Abrir mi calendario ∞';
        persistNote.textContent = 'Tu sesión quedará guardada automáticamente en este navegador.';
        switchCrestBtn.style.display = 'inline-flex';
        backManuBtn.style.display = 'none';
      }
      setTimeout(() => passInput.focus(), 60);
    }

    applyModeUI();

    eyeBtn.addEventListener('click', () => {
      const showing = passInput.type === 'text';
      passInput.type = showing ? 'password' : 'text';
      eyeBtn.textContent = showing ? '👁️' : '🙈';
    });

    switchCrestBtn.addEventListener('click', () => {
      mode = 'test';
      applyModeUI();
    });

    backManuBtn.addEventListener('click', () => {
      mode = 'manu';
      applyModeUI();
    });

    if (modalClose) {
      modalClose.addEventListener('click', () => portal.remove());
    }

    const logoutBtn = document.getElementById('authLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        setAuthRole('');
        window.__MANU_TEST_MODE__ = false;
        window.location.reload();
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = passInput.value.trim();
      const expected = mode === 'test' ? decodeToken(TEST_TOKEN) : decodeToken(MANU_TOKEN);

      if (entered === expected) {
        feedbackMsg.classList.add('ok');
        if (mode === 'test') {
          setAuthRole('test');
          window.__MANU_TEST_MODE__ = true;
          installFetchTestShield();
          feedbackMsg.textContent = '⚡ Modo Dev activado...';
          setTimeout(() => {
            window.location.reload();
          }, 420);
        } else {
          setAuthRole('manu');
          window.__MANU_TEST_MODE__ = false;
          feedbackMsg.textContent = '✨ ¡Bienvenida, Manu! Abriendo tu universo...';
          if (typeof window.emitCursedWave === 'function') {
            window.emitCursedWave(window.innerWidth / 2, window.innerHeight / 2, 32);
          }
          portal.classList.add('auth-exiting');
          document.documentElement.classList.remove('auth-locked');
          setTimeout(() => {
            portal.remove();
            mountRoleWidgets();
          }, 460);
        }
      } else {
        feedbackMsg.classList.remove('ok');
        feedbackMsg.textContent = mode === 'test'
          ? 'Clave incorrecta.'
          : 'Esa no es la clave secreta. Intenta de nuevo ✦';
        card.classList.remove('shake');
        void card.offsetWidth;
        card.classList.add('shake');
        passInput.select();
      }
    });
  }

  function mountRoleWidgets() {
    const role = getAuthRole();
    const oldCrest = document.getElementById('pedroStealthCrest');
    const oldBanner = document.getElementById('pedroTestBanner');
    if (oldCrest) oldCrest.remove();
    if (oldBanner) oldBanner.remove();

    if (role === 'test') {
      const banner = document.createElement('div');
      banner.id = 'pedroTestBanner';
      banner.className = 'pedro-test-banner';
      banner.setAttribute('data-no-gojo', '1');
      banner.innerHTML = `
        <img src="${escudoSrc}" alt="Modo Dev" />
        <span class="pedro-test-label">Modo Dev</span>
        <span class="pedro-test-count" id="pedroTestBlockedCount">🛡️ ${blockedWritesCount}</span>
        <button type="button" class="pedro-test-btn" id="pedroForceRefreshBtn" title="Recargar página sin caché">↻</button>
        <button type="button" class="pedro-test-btn" id="pedroClearTestBtn" title="Limpiar caché local">🧹 Limpiar</button>
        <button type="button" class="pedro-test-btn" id="pedroExitTestBtn" title="Salir de Modo Dev">Salir</button>
      `;
      document.body.appendChild(banner);

      document.getElementById('pedroForceRefreshBtn').addEventListener('click', () => {
        const freshUrl = new URL(window.location.href);
        freshUrl.searchParams.set('v', String(Date.now()));
        window.location.replace(freshUrl.toString());
      });

      document.getElementById('pedroClearTestBtn').addEventListener('click', () => {
        clearTestLocalSandbox();
        window.location.reload();
      });

      document.getElementById('pedroExitTestBtn').addEventListener('click', () => {
        setAuthRole('');
        window.__MANU_TEST_MODE__ = false;
        window.location.reload();
      });
    } else if (role === 'manu') {
      const crest = document.createElement('button');
      crest.id = 'pedroStealthCrest';
      crest.type = 'button';
      crest.className = 'pedro-stealth-crest';
      crest.setAttribute('data-no-gojo', '1');
      crest.title = 'Modo Dev';
      crest.innerHTML = `<img src="${escudoSrc}" alt="Modo Dev" />`;
      crest.addEventListener('click', () => {
        openAuthPortal({ isModal: true, startInTest: true });
      });
      document.body.appendChild(crest);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    currentRole = getAuthRole();
    if (!currentRole) {
      openAuthPortal({ isModal: false, startInTest: false });
    } else {
      document.documentElement.classList.remove('auth-locked');
      mountRoleWidgets();
    }
    patchInternalLinksVersion();
    checkSiteVersionUpdate();
  });
})();
