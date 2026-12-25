(function initCalendarNotifications() {
  'use strict';

  const READ_STORAGE_KEY = 'manu_notif_read_ids_v1';
  const CLOUD_URL =
    typeof CLOUD_API_URL !== 'undefined'
      ? CLOUD_API_URL
      : 'https://script.google.com/macros/s/AKfycbxBHfdHasn0zuCnAlrPsCqjlSMFBXIOvbfXymiN-5vSVVafuSnXONg5CdIxPFahj8Z-6w/exec';

  const isPreviewMode = () =>
    new URLSearchParams(window.location.search).get('preview') === '1';

  const isDevMode = () =>
    window.__MANU_TEST_MODE__ === true ||
    Boolean(window.ManuAuth && typeof window.ManuAuth.isTestMode === 'function' && window.ManuAuth.isTestMode());

  const CATEGORY_LABELS = {
    instagram: { label: 'Instagram', cls: 'notif-cat-instagram' },
    foto: { label: 'Nueva Foto', cls: 'notif-cat-foto' },
    mejora: { label: 'Mejora', cls: 'notif-cat-mejora' },
    dia: { label: 'Nuevo Día', cls: 'notif-cat-dia' }
  };

  const MONTHS_ES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  let allNotifications = Array.isArray(window.CALENDAR_NOTIFICATIONS)
    ? window.CALENDAR_NOTIFICATIONS.map((item, idx) => ({
        ...item,
        _isCloudIg: false,
        _baseOrder: idx
      }))
    : [];
  let activeFilter = 'all';
  let toastAlreadyShown = false;
  let toastHideTimer = null;
  let calendarVisible = false;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeLink(url) {
    const clean = String(url || '').trim();
    if (!clean) return '';
    if (/^(javascript|data|vbscript):/i.test(clean)) return '';
    return clean;
  }

  const NOTE_DATE_STORAGE_KEY = 'manu_ig_note_dates_v1';

  function extractDriveIdTimestamp(rawId) {
    const m = String(rawId || '').match(/(?:^|_)(\d{12,14})(?:$|_)/);
    if (!m) return null;
    const ms = Number(m[1]);
    if (!Number.isFinite(ms) || ms < 1700000000000 || ms > 2100000000000) return null;
    return ms;
  }

  function parseFlexibleDate(raw, fallbackId = '') {
    const str = String(raw || '').trim();
    if (str) {
      // 1. ISO o formato estándar reconocible directamente por Date
      if (/^\d{4}-\d{2}-\d{2}|GMT|UTC|T\d{2}:\d{2}/i.test(str)) {
        const direct = new Date(str);
        if (!Number.isNaN(direct.getTime())) return direct;
      }

      // 2. Formato numérico DD/MM/YYYY [HH:MM[:SS]]
      const slash = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
      if (slash) {
        return new Date(
          Number(slash[3]),
          Number(slash[2]) - 1,
          Number(slash[1]),
          Number(slash[4] || 12),
          Number(slash[5] || 0),
          Number(slash[6] || 0)
        );
      }

      // 3. Formato en español: "17 dic 2026" o "17 de dic. de 2026"
      const norm = str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const esMatch = norm.match(/(\d{1,2})\s+(?:de\s+)?([a-z]{3})[a-z.]*(?:\s+(?:de\s+)?(\d{4}))?/);
      if (esMatch) {
        const day = Number(esMatch[1]);
        const monIdx = MONTHS_ES.findIndex((m) => m.toLowerCase() === esMatch[2]);
        const year = Number(esMatch[3] || 2026);
        if (monIdx >= 0 && day >= 1 && day <= 31) {
          return new Date(year, monIdx, day, 12, 0, 0);
        }
      }

      const fallbackParsed = new Date(str);
      if (!Number.isNaN(fallbackParsed.getTime())) return fallbackParsed;
    }

    const fromId = extractDriveIdTimestamp(fallbackId);
    if (fromId) return new Date(fromId);
    return null;
  }

  function getItemDateObj(item) {
    if (typeof item._exactTs === 'number' && Number.isFinite(item._exactTs)) {
      return new Date(item._exactTs);
    }

    if (item._rawDate) {
      const parsed = parseFlexibleDate(item._rawDate, item._sourceId || item.id);
      if (parsed) return parsed;
    }

    if (item.isoDate) {
      const parsed = new Date(item.isoDate);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }

    const idMatch = String(item.id || '').match(/(\d{4})-(\d{2})-(\d{2})/);
    if (idMatch) {
      const hour = item.category === 'dia' && item.highlightDay ? 10 : 12;
      return new Date(Number(idMatch[1]), Number(idMatch[2]) - 1, Number(idMatch[3]), hour, 0, 0);
    }

    if (item.date) {
      const parsed = parseFlexibleDate(item.date);
      if (parsed) return parsed;
    }

    return null;
  }

  function getSortTimestamp(item) {
    if (typeof item._exactTs === 'number' && Number.isFinite(item._exactTs)) {
      return item._exactTs;
    }
    if (item.unlockAt) {
      const u = new Date(item.unlockAt);
      if (!Number.isNaN(u.getTime())) return u.getTime();
    }
    const dt = getItemDateObj(item);
    if (dt) {
      // Mantiene el orden curado dentro del mismo bloque manual sin alterar horas reales de IG
      const baseOffset = item._isCloudIg ? 0 : (item._baseOrder ?? 0) * 60000;
      return dt.getTime() - baseOffset;
    }
    return 0;
  }

  function formatDisplayDate(item) {
    const parsed = getItemDateObj(item);
    if (!parsed) {
      return item.date || (item._isCloudIg ? 'Instagram Privado' : '');
    }

    const day = String(parsed.getDate()).padStart(2, '0');
    const mon = MONTHS_ES[parsed.getMonth()];
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const itemStart = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()).getTime();
    const diffDays = Math.round((todayStart - itemStart) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return `${day} ${mon} • Hoy`;
    if (diffDays === 1) return `${day} ${mon} • Ayer`;
    return `${day} ${mon}`;
  }

  function isNotificationUnlocked(item) {
    if (isPreviewMode() || isDevMode()) return true;
    const _cDay = Number(String(item.highlightDay || '').trim());
    if (Number.isInteger(_cDay) && _cDay >= 1 && _cDay <= 24 && window.CONSTRUCTION_DAY_IDS && window.CONSTRUCTION_DAY_IDS.has('dia-' + _cDay)) return false;
    if (item.unlockAt) {
      const target = new Date(item.unlockAt);
      if (!Number.isNaN(target.getTime())) {
        return new Date() >= target;
      }
    }
    const rawDay = String(item.highlightDay || '').trim();
    if (!rawDay) return true;
    const dayNum = Number(rawDay);
    if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 24) return true;
    const padded = String(dayNum).padStart(2, '0');
    const unlockDate = new Date(`2026-12-${padded}T10:00:00-05:00`);
    return new Date() >= unlockDate;
  }

  function getVisibleNotifications() {
    return allNotifications.filter(isNotificationUnlocked);
  }

  function sortNotifications() {
    allNotifications.sort((a, b) => {
      const tsDiff = getSortTimestamp(b) - getSortTimestamp(a);
      if (tsDiff !== 0) return tsDiff;
      return (a._baseOrder ?? 0) - (b._baseOrder ?? 0);
    });
  }

  function getReadSet() {
    try {
      const raw = JSON.parse(localStorage.getItem(READ_STORAGE_KEY) || '[]');
      return new Set(Array.isArray(raw) ? raw : []);
    } catch {
      return new Set();
    }
  }

  function saveReadSet(set) {
    try {
      localStorage.setItem(READ_STORAGE_KEY, JSON.stringify([...set]));
    } catch {}
  }

  let cloudSyncTimer = null;

  function pushReadSetToCloud(set) {
    if (!CLOUD_URL || !CLOUD_URL.startsWith('https://script.google.com/')) return;
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      fetch(CLOUD_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'syncNotifsRead',
          readIds: [...set]
        })
      }).catch(() => {});
    }, 350);
  }

  async function syncReadSetFromCloud() {
    if (!CLOUD_URL || !CLOUD_URL.startsWith('https://script.google.com/')) return;
    try {
      const res = await fetch(`${CLOUD_URL}?action=getNotifsRead&t=${Date.now()}`);
      const cloudData = await res.json();
      const cloudIds = Array.isArray(cloudData?.readIds) ? cloudData.readIds : [];

      const localSet = getReadSet();
      if (cloudIds.length === 0) {
        if (localSet.size > 0) pushReadSetToCloud(localSet);
        return;
      }

      const beforeSize = localSet.size;
      cloudIds.forEach((id) => {
        if (typeof id === 'string' && id) localSet.add(id);
      });

      if (localSet.size !== beforeSize) {
        saveReadSet(localSet);
        refreshNotificationUI();
      }
      if (localSet.size > cloudIds.length) {
        pushReadSetToCloud(localSet);
      }
    } catch {}
  }

  function markAsRead(id) {
    const readSet = getReadSet();
    if (!readSet.has(id)) {
      readSet.add(id);
      saveReadSet(readSet);
      pushReadSetToCloud(readSet);
      refreshNotificationUI();
    }
  }

  function markAllAsRead() {
    const readSet = getReadSet();
    getVisibleNotifications().forEach((n) => readSet.add(n.id));
    saveReadSet(readSet);
    pushReadSetToCloud(readSet);
    refreshNotificationUI();
  }

  function getUnreadNotifications() {
    const readSet = getReadSet();
    return getVisibleNotifications().filter((n) => !readSet.has(n.id));
  }

  function isCalendarActive() {
    const stage = document.getElementById('calendarStage');
    if (!stage) return true;
    return stage.classList.contains('active');
  }

  function updateOrbVisibility() {
    const orbBtn = document.getElementById('notifOrbBtn');
    if (!orbBtn) return;
    const active = isCalendarActive();
    calendarVisible = active;
    orbBtn.style.opacity = active ? '' : '0';
    orbBtn.style.pointerEvents = active ? '' : 'none';
  }

  function mountNotificationShell() {
    if (document.getElementById('notifOrbBtn')) return;

    const orbBtn = document.createElement('button');
    orbBtn.type = 'button';
    orbBtn.id = 'notifOrbBtn';
    orbBtn.className = 'notif-orb-btn';
    orbBtn.setAttribute('aria-label', 'Abrir notificaciones y novedades');
    orbBtn.innerHTML = `
      <span class="notif-bell-wrap" aria-hidden="true">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
      </span>
      <span class="notif-btn-label">Novedades</span>
      <span class="notif-unread-badge hidden" id="notifUnreadBadge">0</span>
    `;

    const toast = document.createElement('div');
    toast.id = 'notifToastBanner';
    toast.className = 'notif-toast-banner';
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <span class="notif-toast-dot"></span>
      <span class="notif-toast-text" id="notifToastText">Hay cositas nuevas esperándote ✦</span>
    `;

    const backdrop = document.createElement('div');
    backdrop.id = 'notifBackdrop';
    backdrop.className = 'notif-backdrop';

    const drawer = document.createElement('aside');
    drawer.id = 'notifDrawer';
    drawer.className = 'notif-drawer';
    drawer.setAttribute('data-no-gojo', '1');
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('aria-label', 'Centro de novedades');
    drawer.innerHTML = `
      <div class="notif-drawer-header">
        <div class="notif-header-left">
          <span class="notif-drawer-eyebrow" id="notifThemeEyebrow">Bitácora del Infinito ∞</span>
          <div class="notif-title-row">
            <h2 class="notif-drawer-title">Cositas Nuevas para Ti</h2>
            <span class="notif-header-summary" id="notifHeaderSummary">Al día</span>
          </div>
        </div>
        <button type="button" class="notif-close-btn" id="notifCloseBtn" aria-label="Cerrar">&times;</button>
      </div>

      <div class="notif-toolbar">
        <div class="notif-filters" id="notifFilters">
          <button type="button" class="notif-filter-chip active" data-filter="all">Todas</button>
          <button type="button" class="notif-filter-chip" data-filter="unread">Sin leer</button>
          <button type="button" class="notif-filter-chip" data-filter="media">Fotos / IG</button>
          <button type="button" class="notif-filter-chip" data-filter="mejora">Mejoras</button>
        </div>
        <button type="button" class="notif-mark-all-btn" id="notifMarkAllBtn">Marcar todo leído</button>
      </div>

      <div class="notif-list" id="notifListContainer"></div>
    `;

    document.body.appendChild(orbBtn);
    document.body.appendChild(toast);
    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    const syncThemeCopy = () => {
      const eyebrow = document.getElementById('notifThemeEyebrow');
      if (!eyebrow) return;
      const themeId = document.body?.dataset?.indexTheme || 'gojo';
      eyebrow.textContent = themeId === 'thor'
        ? 'Crónicas de Asgard ⚡'
        : (themeId === 'tsukishima' ? 'Crónicas de Karasuno 🌙🏐' : 'Bitácora del Infinito ∞');
    };

    const openDrawer = () => {
      syncThemeCopy();
      toast.classList.remove('visible');
      backdrop.classList.add('open');
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      renderNotificationList();
    };

    if (typeof MutationObserver !== 'undefined' && document.body) {
      new MutationObserver(syncThemeCopy).observe(document.body, {
        attributes: true,
        attributeFilter: ['data-index-theme']
      });
    }
    syncThemeCopy();

    const closeDrawer = () => {
      backdrop.classList.remove('open');
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    window.__closeNotifDrawer = closeDrawer;

    orbBtn.addEventListener('click', openDrawer);
    toast.addEventListener('click', openDrawer);
    backdrop.addEventListener('click', closeDrawer);
    drawer.querySelector('#notifCloseBtn').addEventListener('click', closeDrawer);
    drawer.querySelector('#notifMarkAllBtn').addEventListener('click', markAllAsRead);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        closeDrawer();
      }
    });

    drawer.querySelectorAll('.notif-filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        drawer.querySelectorAll('.notif-filter-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        activeFilter = chip.dataset.filter;
        renderNotificationList();
      });
    });

    updateOrbVisibility();
  }

  function getDateBucket(item) {
    const parsed = getItemDateObj(item);
    if (!parsed) return 'older';
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const itemStart = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()).getTime();
    const diffDays = Math.round((todayStart - itemStart) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return 'today';
    if (diffDays === 1) return 'yesterday';
    return 'older';
  }

  function renderNotificationList() {
    const container = document.getElementById('notifListContainer');
    if (!container) return;

    const readSet = getReadSet();
    const visibleItems = getVisibleNotifications();
    const totalUnread = visibleItems.filter((item) => !readSet.has(item.id)).length;
    const summaryEl = document.getElementById('notifHeaderSummary');
    if (summaryEl) {
      summaryEl.textContent = totalUnread > 0
        ? `${totalUnread} sin leer`
        : '✓ Todo al día';
    }

    const filtered = visibleItems.filter((item) => {
      const isUnread = !readSet.has(item.id);
      if (activeFilter === 'unread') return isUnread;
      if (activeFilter === 'media') return item.category === 'instagram' || item.category === 'foto';
      if (activeFilter === 'mejora') return item.category === 'mejora' || item.category === 'dia';
      return true;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="notif-empty-state">
          Todo tranquilo por aquí por ahora ✦
        </div>
      `;
      return;
    }

    const groups = [
      { key: 'today', label: '✦ Hoy', items: [] },
      { key: 'yesterday', label: '✦ Ayer', items: [] },
      { key: 'older', label: '✦ Anteriores', items: [] }
    ];
    filtered.forEach((item) => {
      const b = getDateBucket(item);
      const grp = groups.find((g) => g.key === b) || groups[2];
      grp.items.push(item);
    });

    container.innerHTML = '';
    groups.forEach((grp) => {
      if (grp.items.length === 0) return;

      const section = document.createElement('section');
      section.className = 'notif-date-group';
      section.innerHTML = `
        <div class="notif-group-header">
          <span class="notif-group-title">${grp.label}</span>
          <span class="notif-group-count">${grp.items.length}</span>
          <span class="notif-group-line"></span>
        </div>
      `;

      const grid = document.createElement('div');
      grid.className = `notif-group-grid${grp.items.length === 1 ? ' single-item' : ''}`;

      grp.items.forEach((item) => {
        const isUnread = !readSet.has(item.id);
        const cat = CATEGORY_LABELS[item.category] || CATEGORY_LABELS.mejora;
        const safeHref = sanitizeLink(item.link);
        const dateText = formatDisplayDate(item);
        const hasAction = Boolean(item.action);

        let actionMarkup = '<span></span>';
        if (hasAction) {
          actionMarkup = `<button type="button" class="notif-go-link" data-notif-action="${escapeHtml(item.action)}" data-notif-id="${escapeHtml(item.id)}">${escapeHtml(item.linkText || 'Abrir →')}</button>`;
        } else if (safeHref) {
          const versionedHref = typeof window.withSiteVersion === 'function' ? window.withSiteVersion(safeHref) : safeHref;
          actionMarkup = `<a href="${escapeHtml(versionedHref)}" class="notif-go-link" data-notif-id="${escapeHtml(item.id)}">${escapeHtml(item.linkText || 'Ver ahora →')}</a>`;
        }

        const card = document.createElement('article');
        card.className = `notif-item ${isUnread ? 'unread' : ''}`;
        card.innerHTML = `
          <div class="notif-item-body">
            <div class="notif-item-meta">
              <span class="notif-cat-pill ${cat.cls}">${escapeHtml(cat.label)}</span>
              <span class="notif-date-label">${escapeHtml(dateText)}</span>
            </div>
            <h3 class="notif-item-title">${escapeHtml(item.title)}</h3>
            <p class="notif-item-msg">${escapeHtml(item.message)}</p>
          </div>
          <div class="notif-item-actions">
            ${actionMarkup}
            ${
              isUnread
                ? `<button type="button" class="notif-read-toggle" data-mark-id="${escapeHtml(item.id)}">Marcar leída</button>`
                : '<span style="font-size:0.7rem; color:#64748b;">✓ Leída</span>'
            }
          </div>
        `;

        const linkEl = card.querySelector('.notif-go-link');
        if (linkEl) {
          linkEl.addEventListener('click', (e) => {
            markAsRead(item.id);

            if (item.action === 'openCoupons') {
              e.preventDefault();
              if (window.__closeNotifDrawer) window.__closeNotifDrawer();
              if (typeof window.openGlobalCouponsModal === 'function') {
                window.openGlobalCouponsModal();
              }
              return;
            }

            // Evitar recargar index.html si ya estamos en el calendario (mantiene la música sonando)
            const isSameCalendarLink =
              safeHref === 'index.html?calendario=1' &&
              Boolean(document.getElementById('calendarStage'));

            if (isSameCalendarLink) {
              e.preventDefault();
              const envStage = document.getElementById('envelopeStage');
              const calStage = document.getElementById('calendarStage');
              if (envStage) envStage.style.display = 'none';
              if (calStage) calStage.classList.add('active');
              if (window.__closeNotifDrawer) window.__closeNotifDrawer();
            }
          });
        }

        const markBtn = card.querySelector('.notif-read-toggle');
        if (markBtn) {
          markBtn.addEventListener('click', () => markAsRead(item.id));
        }

        grid.appendChild(card);
      });

      section.appendChild(grid);
      container.appendChild(section);
    });
  }

  function syncCalendarDayBadges() {
    const grid = document.getElementById('calendarGrid');
    if (!grid) return;

    const unreadDays = new Set(
      getUnreadNotifications()
        .map((n) => String(n.highlightDay || '').trim())
        .filter(Boolean)
    );

    grid.querySelectorAll('.day-portal').forEach((portal) => {
      const numEl = portal.querySelector('.day-number');
      const dayNum = numEl ? numEl.textContent.trim() : '';
      const existingBadge = portal.querySelector('.day-update-badge');

      if (unreadDays.has(dayNum) && !portal.classList.contains('is-locked') && !portal.classList.contains('is-construction')) {
        if (!existingBadge) {
          const badge = document.createElement('span');
          badge.className = 'day-update-badge';
          badge.textContent = '✦ Nuevo';
          portal.appendChild(badge);
        }
      } else if (existingBadge) {
        existingBadge.remove();
      }
    });
  }

  function refreshNotificationUI() {
    sortNotifications();
    const unread = getUnreadNotifications();
    const badge = document.getElementById('notifUnreadBadge');
    const orbBtn = document.getElementById('notifOrbBtn');
    const drawer = document.getElementById('notifDrawer');

    if (badge && orbBtn) {
      if (unread.length > 0) {
        badge.textContent = unread.length > 9 ? '9+' : String(unread.length);
        badge.classList.remove('hidden');
        orbBtn.classList.add('has-unread');
      } else {
        badge.classList.add('hidden');
        orbBtn.classList.remove('has-unread');
      }
    }

    if (drawer && drawer.classList.contains('open')) {
      renderNotificationList();
    }
    syncCalendarDayBadges();
  }

  function showToastMessage(text, delayMs = 600) {
    if (!isCalendarActive()) return;
    const drawer = document.getElementById('notifDrawer');
    if (drawer && drawer.classList.contains('open')) return;

    const toast = document.getElementById('notifToastBanner');
    const textEl = document.getElementById('notifToastText');
    if (!toast || !textEl) return;

    clearTimeout(toastHideTimer);
    textEl.textContent = text;

    setTimeout(() => {
      if (drawer && drawer.classList.contains('open')) return;
      toast.classList.add('visible');
      toastHideTimer = setTimeout(() => toast.classList.remove('visible'), 5200);
    }, delayMs);
  }

  function showInitialToastIfNeeded() {
    if (toastAlreadyShown || !isCalendarActive()) return;
    const unread = getUnreadNotifications();
    if (unread.length === 0) return;

    toastAlreadyShown = true;
    const msg =
      unread.length === 1
        ? `✦ Nuevo para ti: ${unread[0].title}`
        : `Te dejé ${unread.length} cositas nuevas por descubrir ✦`;
    showToastMessage(msg, 600);
  }

  function shortHash(str) {
    let h = 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    }
    return Math.abs(h).toString(36);
  }

  // Sincroniza automáticamente fotos, comentarios y nota del Instagram Privado (Día 4)
  async function checkCloudInstagramUpdates() {
    if (!CLOUD_URL || !CLOUD_URL.startsWith('https://script.google.com/')) return;
    try {
      const res = await fetch(`${CLOUD_URL}?action=getInsta&t=${Date.now()}`);
      const data = await res.json();
      const posts = Array.isArray(data?.posts) ? data.posts : Array.isArray(data) ? data : [];
      const interactions = data && typeof data.interactions === 'object' ? data.interactions : {};
      const profile = data && typeof data.profile === 'object' ? data.profile : {};

      const readSet = getReadSet();
      let addedNew = false;
      let newlyUnreadIg = 0;

      // 1. Publicaciones nuevas (fotos / videos) — fecha y hora exacta desde post.id (drive_<ms>) o createdAt
      const postTsMap = {};
      const postLabelMap = {};
      posts.forEach((p) => {
        if (!p || !p.id) return;
        postLabelMap[p.id] = p.caption ? String(p.caption).slice(0, 32) : 'un recuerdo';
        const idMs = extractDriveIdTimestamp(p.id);
        const parsedCreated = parseFlexibleDate(p.createdAt, p.id);
        postTsMap[p.id] = idMs || (parsedCreated ? parsedCreated.getTime() : null);
      });

      const recentPosts = [...posts]
        .sort((a, b) => (postTsMap[b?.id] || 0) - (postTsMap[a?.id] || 0))
        .slice(0, 5);

      recentPosts.forEach((post, idx) => {
        const postId = post.id || post.postId || post.timestamp;
        if (!postId) return;

        const cloudNotifId = `ig-cloud-${postId}`;
        if (!allNotifications.some((n) => n.id === cloudNotifId)) {
          const isVideo = post.mediaType === 'drive-video' || post.mediaType === 'local-video';
          const byWho = post.author ? ` (${post.author})` : '';
          const exactMs = postTsMap[postId] || extractDriveIdTimestamp(postId) || null;
          allNotifications.push({
            id: cloudNotifId,
            _sourceId: String(postId),
            _rawDate: post.createdAt || '',
            _exactTs: exactMs,
            _isCloudIg: true,
            _baseOrder: idx,
            category: 'instagram',
            title: isVideo
              ? `Nuevo video en nuestro Instagram${byWho} 🎬`
              : `Nueva foto en nuestro Instagram${byWho} 📸`,
            message: post.caption
              ? `“${String(post.caption).slice(0, 95)}” — Entra al Día 4 para verla.`
              : 'Hay una publicación recién subida en el perfil privado del Día 4.',
            link: 'dias/dia-4.html',
            linkText: 'Ver en Instagram →',
            highlightDay: '4'
          });
          addedNew = true;
          if (!readSet.has(cloudNotifId)) newlyUnreadIg += 1;
        }
      });

      // 2. Comentarios recientes en el Instagram Privado — orden interno por hora exacta
      const collectedComments = [];
      Object.keys(interactions).forEach((pid) => {
        const list = Array.isArray(interactions[pid]?.comments) ? interactions[pid].comments : [];
        list.forEach((c, cIdx) => {
          const txt = String(c?.text || '').trim();
          if (!txt) return;
          const parsedCommentDate = parseFlexibleDate(c?.createdAt);
          const fallbackPostTs = postTsMap[pid] ? postTsMap[pid] + (cIdx + 1) * 1000 : null;
          const exactTs = parsedCommentDate
            ? parsedCommentDate.getTime()
            : fallbackPostTs;
          collectedComments.push({
            pid,
            cIdx,
            author: String(c?.author || 'Alguien').trim(),
            text: txt,
            createdAt: c?.createdAt || '',
            exactTs
          });
        });
      });

      collectedComments
        .sort((a, b) => (b.exactTs || 0) - (a.exactTs || 0))
        .slice(0, 5)
        .forEach((cm, idx) => {
          const notifId = `ig-comment-${cm.pid}-${cm.cIdx}-${shortHash(cm.author + ':' + cm.text)}`;
          if (!allNotifications.some((n) => n.id === notifId)) {
            const postTitle = postLabelMap[cm.pid] ? ` en “${postLabelMap[cm.pid]}”` : '';
            allNotifications.push({
              id: notifId,
              _rawDate: cm.createdAt || '',
              _exactTs: cm.exactTs || null,
              _isCloudIg: true,
              _baseOrder: idx,
              category: 'instagram',
              title: `💬 ${cm.author} comentó en Instagram`,
              message: `“${cm.text.slice(0, 95)}”${postTitle} — Entra al Día 4 para responder.`,
              link: 'dias/dia-4.html',
              linkText: 'Ver comentario →',
              highlightDay: '4'
            });
            addedNew = true;
            if (!readSet.has(notifId)) newlyUnreadIg += 1;
          }
        });

      // 3. Nota actualizada arriba del avatar — conserva la fecha real en que apareció (sin saltar a Hoy cada día)
      const cloudNote = String(profile.note || '').trim();
      if (cloudNote && cloudNote !== '¿Qué antojo sale hoy? 🍟✨') {
        const noteHash = shortHash(cloudNote);
        const noteId = `ig-note-${noteHash}`;
        if (!allNotifications.some((n) => n.id === noteId)) {
          let noteExactTs = null;
          const remoteNoteDate = parseFlexibleDate(profile.noteUpdatedAt);
          if (remoteNoteDate) {
            noteExactTs = remoteNoteDate.getTime();
          } else {
            try {
              const map = JSON.parse(localStorage.getItem(NOTE_DATE_STORAGE_KEY) || '{}');
              if (typeof map[noteHash] === 'number') {
                noteExactTs = map[noteHash];
              } else {
                noteExactTs = Date.now();
                map[noteHash] = noteExactTs;
                localStorage.setItem(NOTE_DATE_STORAGE_KEY, JSON.stringify(map));
              }
            } catch {
              noteExactTs = Date.now();
            }
          }
          allNotifications.push({
            id: noteId,
            _exactTs: noteExactTs,
            _isCloudIg: true,
            _baseOrder: 0,
            category: 'instagram',
            title: '💭 Nueva nota en nuestro Instagram',
            message: `“${cloudNote}” — Entra al Día 4 para verla o responderla.`,
            link: 'dias/dia-4.html',
            linkText: 'Ver nota →',
            highlightDay: '4'
          });
          addedNew = true;
          if (!readSet.has(noteId)) newlyUnreadIg += 1;
        }
      }

      if (addedNew) {
        refreshNotificationUI();
        if (!toastAlreadyShown) {
          showInitialToastIfNeeded();
        } else if (newlyUnreadIg > 0) {
          showToastMessage(
            newlyUnreadIg === 1
              ? 'Nueva actividad en nuestro Instagram 📸'
              : `${newlyUnreadIg} novedades en nuestro Instagram 📸`,
            300
          );
        }
      }
    } catch {}
  }

  window.addEventListener('DOMContentLoaded', () => {
    mountNotificationShell();
    refreshNotificationUI();

    // Primero sincronizamos leídas desde la nube, luego revisamos IG y mostramos toast si hay sin leer
    syncReadSetFromCloud()
      .catch(() => {})
      .finally(() => {
        showInitialToastIfNeeded();
        checkCloudInstagramUpdates();
      });

    const calStage = document.getElementById('calendarStage');
    if (calStage && typeof MutationObserver !== 'undefined') {
      const stageObs = new MutationObserver(() => {
        const wasVisible = calendarVisible;
        updateOrbVisibility();
        if (!wasVisible && calendarVisible) {
          showInitialToastIfNeeded();
        }
      });
      stageObs.observe(calStage, { attributes: true, attributeFilter: ['class'] });
    }

    const grid = document.getElementById('calendarGrid');
    if (grid && typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => syncCalendarDayBadges());
      obs.observe(grid, { childList: true });
    }

    // Revisa cada 30s por si llega las 10:00 AM mientras el calendario está abierto
    let lastVisibleCount = getVisibleNotifications().length;
    setInterval(() => {
      const nowVisible = getVisibleNotifications();
      if (nowVisible.length > lastVisibleCount) {
        lastVisibleCount = nowVisible.length;
        refreshNotificationUI();
        const newest = nowVisible[0];
        if (newest && !getReadSet().has(newest.id)) {
          showToastMessage(`✨ ¡Nuevo capítulo disponible! ${newest.title}`, 250);
        }
      }
    }, 30000);
  });
})();
