(function initCalendarNotifications() {
  'use strict';

  const READ_STORAGE_KEY = 'manu_notif_read_ids_v1';
  const CLOUD_READ_DAY_ID = '_sys_notif_read';
  const CLOUD_URL =
    typeof CLOUD_API_URL !== 'undefined'
      ? CLOUD_API_URL
      : 'https://script.google.com/macros/s/AKfycbxBHfdHasn0zuCnAlrPsCqjlSMFBXIOvbfXymiN-5vSVVafuSnXONg5CdIxPFahj8Z-6w/exec';

  const isPreviewMode = () =>
    new URLSearchParams(window.location.search).get('preview') === '1';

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

  function getItemDateObj(item) {
    if (item._rawDate) {
      const parsed = new Date(item._rawDate);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }

    if (item.isoDate) {
      const parsed = new Date(item.isoDate);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }

    const idMatch = String(item.id || '').match(/(\d{4})-(\d{2})-(\d{2})/);
    if (idMatch) {
      return new Date(Number(idMatch[1]), Number(idMatch[2]) - 1, Number(idMatch[3]));
    }

    const dateMatch = String(item.date || '').match(/(\d{1,2})\s+([A-Za-zÁÉÍÓÚáéíóú]{3})/);
    if (dateMatch) {
      const day = Number(dateMatch[1]);
      const monIdx = MONTHS_ES.findIndex((m) => m.toLowerCase() === dateMatch[2].toLowerCase());
      if (monIdx >= 0) {
        return new Date(2026, monIdx, day);
      }
    }

    return null;
  }

  function getDayTimestamp(item) {
    const dt = getItemDateObj(item);
    if (dt) {
      return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime();
    }
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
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
    if (isPreviewMode()) return true;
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
      const dayDiff = getDayTimestamp(b) - getDayTimestamp(a);
      if (dayDiff !== 0) return dayDiff;

      if (Boolean(a._isCloudIg) !== Boolean(b._isCloudIg)) {
        return a._isCloudIg ? 1 : -1;
      }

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
      const payload = JSON.stringify([...set]);
      fetch(CLOUD_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          dayId: CLOUD_READ_DAY_ID,
          question: '[Sistema] Notificaciones leídas',
          answer: payload
        })
      }).catch(() => {});
    }, 350);
  }

  async function syncReadSetFromCloud() {
    if (!CLOUD_URL || !CLOUD_URL.startsWith('https://script.google.com/')) return;
    try {
      const res = await fetch(`${CLOUD_URL}?t=${Date.now()}`);
      const cloudData = await res.json();
      const rawAnswer = cloudData && cloudData[CLOUD_READ_DAY_ID] ? cloudData[CLOUD_READ_DAY_ID].answer : '';
      if (!rawAnswer) {
        const localSet = getReadSet();
        if (localSet.size > 0) pushReadSetToCloud(localSet);
        return;
      }

      const parsed = JSON.parse(rawAnswer);
      if (!Array.isArray(parsed)) return;

      const localSet = getReadSet();
      const beforeSize = localSet.size;
      parsed.forEach((id) => {
        if (typeof id === 'string' && id) localSet.add(id);
      });

      if (localSet.size !== beforeSize) {
        saveReadSet(localSet);
        refreshNotificationUI();
      } else if (localSet.size > parsed.length) {
        // Si este dispositivo tenía leídas que aún no estaban en la nube, súbelas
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
      <span class="notif-toast-text" id="notifToastText">Tienes novedades nuevas ✦</span>
    `;

    const backdrop = document.createElement('div');
    backdrop.id = 'notifBackdrop';
    backdrop.className = 'notif-backdrop';

    const drawer = document.createElement('aside');
    drawer.id = 'notifDrawer';
    drawer.className = 'notif-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('aria-label', 'Centro de novedades');
    drawer.innerHTML = `
      <div class="notif-drawer-header">
        <div>
          <span class="notif-drawer-eyebrow">Bitácora del Infinito ∞</span>
          <h2 class="notif-drawer-title">Novedades y Cambios</h2>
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

    const openDrawer = () => {
      toast.classList.remove('visible');
      backdrop.classList.add('open');
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      renderNotificationList();
    };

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

  function renderNotificationList() {
    const container = document.getElementById('notifListContainer');
    if (!container) return;

    const readSet = getReadSet();
    const visibleItems = getVisibleNotifications();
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
          No hay avisos en esta categoría por ahora ✦
        </div>
      `;
      return;
    }

    container.innerHTML = '';
    filtered.forEach((item) => {
      const isUnread = !readSet.has(item.id);
      const cat = CATEGORY_LABELS[item.category] || CATEGORY_LABELS.mejora;
      const safeHref = sanitizeLink(item.link);
      const dateText = formatDisplayDate(item);
      const hasAction = Boolean(item.action);

      let actionMarkup = '<span></span>';
      if (hasAction) {
        actionMarkup = `<button type="button" class="notif-go-link" data-notif-action="${escapeHtml(item.action)}" data-notif-id="${escapeHtml(item.id)}">${escapeHtml(item.linkText || 'Abrir →')}</button>`;
      } else if (safeHref) {
        actionMarkup = `<a href="${escapeHtml(safeHref)}" class="notif-go-link" data-notif-id="${escapeHtml(item.id)}">${escapeHtml(item.linkText || 'Ver ahora →')}</a>`;
      }

      const card = document.createElement('article');
      card.className = `notif-item ${isUnread ? 'unread' : ''}`;
      card.innerHTML = `
        <div class="notif-item-meta">
          <span class="notif-cat-pill ${cat.cls}">${escapeHtml(cat.label)}</span>
          <span class="notif-date-label">${escapeHtml(dateText)}</span>
        </div>
        <h3 class="notif-item-title">${escapeHtml(item.title)}</h3>
        <p class="notif-item-msg">${escapeHtml(item.message)}</p>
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

      container.appendChild(card);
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

      if (unreadDays.has(dayNum) && !portal.classList.contains('is-locked')) {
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
        ? `Novedad: ${unread[0].title}`
        : `Tienes ${unread.length} novedades sin revisar ✦`;
    showToastMessage(msg, 600);
  }

  // Sincroniza automáticamente las publicaciones subidas al Instagram Privado (Día 4)
  async function checkCloudInstagramUpdates() {
    if (!CLOUD_URL || !CLOUD_URL.startsWith('https://script.google.com/')) return;
    try {
      const res = await fetch(`${CLOUD_URL}?action=getInsta&t=${Date.now()}`);
      const data = await res.json();
      const posts = Array.isArray(data?.posts) ? data.posts : Array.isArray(data) ? data : [];
      if (posts.length === 0) return;

      const readSet = getReadSet();
      const recentPosts = posts.slice(0, 5);
      let addedNew = false;
      let newlyUnreadIg = 0;

      recentPosts.forEach((post, idx) => {
        const postId = post.id || post.postId || post.timestamp;
        if (!postId) return;

        const cloudNotifId = `ig-cloud-${postId}`;
        if (!allNotifications.some((n) => n.id === cloudNotifId)) {
          const isVideo = post.mediaType === 'drive-video' || post.mediaType === 'local-video';
          allNotifications.push({
            id: cloudNotifId,
            _rawDate: post.createdAt || new Date().toISOString(),
            _isCloudIg: true,
            _baseOrder: idx,
            category: 'instagram',
            title: isVideo
              ? 'Nuevo video en nuestro Instagram 🎬'
              : 'Nueva foto en nuestro Instagram 📸',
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

      if (addedNew) {
        refreshNotificationUI();
        if (!toastAlreadyShown) {
          showInitialToastIfNeeded();
        } else if (newlyUnreadIg > 0) {
          showToastMessage(
            newlyUnreadIg === 1
              ? 'Nueva publicación en nuestro Instagram 📸'
              : `${newlyUnreadIg} nuevas publicaciones en Instagram 📸`,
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
  });
})();
