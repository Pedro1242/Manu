/* ================= PORTAL DE ACCESO NIVEL 2 (MINI-JWT FIRMADO EN APPS SCRIPT) + MODO DEV ================= */
(function () {
  const AUTH_API_URL =
    'https://script.google.com/macros/s/AKfycbxBHfdHasn0zuCnAlrPsCqjlSMFBXIOvbfXymiN-5vSVVafuSnXONg5CdIxPFahj8Z-6w/exec';

  const AUTH_ROLE_KEY = 'manu_portal_auth_v1';   // 'manu' | 'test'
  const AUTH_TOKEN_KEY = 'manu_portal_token_v2'; // Token HMAC-SHA256 firmado por Apps Script
  const SITE_VERSION_KEY = 'manu_site_version_v1';

  const isDayPage = /\/dias\//i.test(window.location.pathname);
  const assetPrefix = isDayPage ? '../' : '';
  const escudoSrc = `${assetPrefix}assets/img/login/escudo.webp`;

  function setManuFavicon(themeId, explicitPath) {
    try {
      const id = String(themeId || '').trim().toLowerCase();
      const relPath = explicitPath
        ? (/^(https?:|data:|\/|\.\.\/)/i.test(explicitPath) ? explicitPath : `${assetPrefix}${explicitPath}`)
        : `${assetPrefix}assets/img/${id === 'thor' ? 'favicon-thor.svg' : 'favicon.svg'}`;
      let link = document.querySelector('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.type = 'image/svg+xml';
      link.href = relPath;
    } catch {}
  }

  window.setManuFavicon = setManuFavicon;
  try {
    setManuFavicon(localStorage.getItem('manu_active_theme_id_v1') || 'gojo');
  } catch {
    setManuFavicon('gojo');
  }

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

  function getStoredToken() {
    try {
      const t = String(localStorage.getItem(AUTH_TOKEN_KEY) || '').trim();
      return t.indexOf('.') > 0 ? t : '';
    } catch {
      return '';
    }
  }

  function getAuthRole() {
    try {
      const role = localStorage.getItem(AUTH_ROLE_KEY);
      const token = getStoredToken();
      if ((role === 'manu' || role === 'test') && token) return role;
      return '';
    } catch {
      return '';
    }
  }

  function saveAuthSession(role, token) {
    try {
      if (role && token) {
        localStorage.setItem(AUTH_ROLE_KEY, role);
        localStorage.setItem(AUTH_TOKEN_KEY, token);
      } else {
        localStorage.removeItem(AUTH_ROLE_KEY);
        localStorage.removeItem(AUTH_TOKEN_KEY);
      }
    } catch {}
  }

  let currentRole = getAuthRole();
  let blockedWritesCount = 0;

  // 1. Ocultar vista antes del primer pintado si no tiene sesión firmada válida
  if (!currentRole) {
    document.documentElement.classList.add('auth-locked');
  }

  window.__MANU_TEST_MODE__ = currentRole === 'test';

  function updateBlockedBadge() {
    const el = document.getElementById('pedroTestBlockedCount');
    if (el) {
      el.textContent = `🛡️ ${blockedWritesCount}`;
    }
  }

  // 2. Puente global de fetch: inyecta token firmado en GET/POST y bloquea escrituras en Modo Dev
  function installGlobalFetchBridge() {
    if (window.__MANU_FETCH_BRIDGED__ || typeof window.fetch !== 'function') return;
    window.__MANU_FETCH_BRIDGED__ = true;

    const nativeFetch = window.fetch.bind(window);
    window.__MANU_NATIVE_FETCH__ = nativeFetch;

    window.fetch = function (input, init) {
      try {
        const url = typeof input === 'string' ? input : (input && input.url) || '';
        const isAppsScript = url.indexOf('script.google.com') !== -1;

        if (isAppsScript) {
          const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
          const token = getStoredToken();

          if (method === 'GET') {
            if (token) {
              const targetUrl = new URL(url, window.location.href);
              if (!targetUrl.searchParams.has('token')) {
                targetUrl.searchParams.set('token', token);
              }
              const nextInput = typeof input === 'string'
                ? targetUrl.toString()
                : new Request(targetUrl.toString(), input);
              return nativeFetch(nextInput, init);
            }
            return nativeFetch(input, init);
          }

          if (method === 'POST') {
            let parsedBody = null;
            if (init && typeof init.body === 'string') {
              try { parsedBody = JSON.parse(init.body); } catch {}
            }

            // El login viaja libre para obtener el token firmado
            if (parsedBody && parsedBody.action === 'authLogin') {
              return nativeFetch(input, init);
            }

            // En Modo Dev se bloquean localmente todos los envíos POST al servidor
            if (window.__MANU_TEST_MODE__) {
              blockedWritesCount += 1;
              updateBlockedBadge();
              console.info('[Modo Dev 🛡️] Envío interceptado localmente:', parsedBody || url);
              return Promise.resolve(
                new Response(
                  JSON.stringify({ ok: true, simulated: true, testMode: true }),
                  { status: 200, headers: { 'Content-Type': 'application/json' } }
                )
              );
            }

            // En sesión real de Manu, adjunta automáticamente el token firmado
            if (parsedBody && token) {
              parsedBody.authToken = token;
              const nextInit = { ...init, body: JSON.stringify(parsedBody) };
              return nativeFetch(input, nextInit);
            }
          }
        }
      } catch {}

      return nativeFetch(input, init);
    };
  }

  installGlobalFetchBridge();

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
      AUTH_ROLE_KEY,
      AUTH_TOKEN_KEY,
      SITE_VERSION_KEY,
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
      document.cookie = 'manu_cpn_prod_v3=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    } catch {}
  }

  async function verifyLoginWithServer(role, password) {
    const nativeFetch = window.__MANU_NATIVE_FETCH__ || window.fetch.bind(window);
    const res = await nativeFetch(AUTH_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'authLogin',
        role: role,
        password: password
      })
    });
    const data = await res.json();
    return data;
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

    // Evita que clics o teclas en el login disparen música de fondo o chibis detrás del portal
    portal.addEventListener('click', (e) => e.stopPropagation());
    portal.addEventListener('pointerdown', (e) => e.stopPropagation());
    portal.addEventListener('keydown', (e) => e.stopPropagation());
    if (!isModal) {
      document.querySelectorAll('audio').forEach((a) => {
        try { a.pause(); } catch {}
      });
    }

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
        saveAuthSession('', '');
        window.__MANU_TEST_MODE__ = false;
        window.location.reload();
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const entered = passInput.value.trim();
      if (!entered) return;

      const prevBtnText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Verificando...';
      feedbackMsg.classList.remove('ok');
      feedbackMsg.textContent = '';

      try {
        const result = await verifyLoginWithServer(mode, entered);

        if (result && result.ok && result.token) {
          feedbackMsg.classList.add('ok');
          saveAuthSession(result.role || mode, result.token);
          window.__MANU_TEST_MODE__ = (result.role || mode) === 'test';

          if (window.__MANU_TEST_MODE__) {
            feedbackMsg.textContent = '⚡ Modo Dev activado...';
            setTimeout(() => {
              window.location.reload();
            }, 380);
          } else {
            feedbackMsg.textContent = '✨ ¡Bienvenida, Manu! Abriendo tu universo...';
            setTimeout(() => {
              window.location.reload();
            }, 420);
          }
        } else {
          feedbackMsg.classList.remove('ok');
          feedbackMsg.textContent = (result && result.error) || (
            mode === 'test'
              ? 'Clave incorrecta.'
              : 'Esa no es la clave secreta. Intenta de nuevo ✦'
          );
          card.classList.remove('shake');
          void card.offsetWidth;
          card.classList.add('shake');
          passInput.select();
          submitBtn.disabled = false;
          submitBtn.textContent = prevBtnText;
        }
      } catch (err) {
        feedbackMsg.classList.remove('ok');
        feedbackMsg.textContent = 'No se pudo conectar con el servidor de acceso. Intenta en un momento.';
        submitBtn.disabled = false;
        submitBtn.textContent = prevBtnText;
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
        saveAuthSession('', '');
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
