(function initCalendarNotifications() {
  'use strict';

  const READ_STORAGE_KEY = 'manu_notif_read_ids_v1';
  const CLOUD_URL =
    typeof CLOUD_API_URL !== 'undefined'
      ? CLOUD_API_URL
      : 'https://script.google.com/macros/s/AKfycbxBHfdHasn0zuCnAlrPsCqjlSMFBXIOvbfXymiN-5vSVVafuSnXONg5CdIxPFahj8Z-6w/exec';

  const CATEGORY_LABELS = {
    instagram: { label: 'Instagram', cls: 'notif-cat-instagram' },
    foto: { label: 'Nueva Foto', cls: 'notif-cat-foto' },
    mejora: { label: 'Mejora', cls: 'notif-cat-mejora' },
    dia: { label: 'Nuevo Día', cls: 'notif-cat-dia' }
  };

  let allNotifications = Array.isArray(window.CALENDAR_NOTIFICATIONS)
    ? [...window.CALENDAR_NOTIFICATIONS]
    : [];
  let activeFilter = 'all';
  let toastAlreadyShown = false;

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

  function markAsRead(id) {
    const readSet = getReadSet();
    if (!readSet.has(id)) {
      readSet.add(id);
      saveReadSet(readSet);
      refreshNotificationUI();
    }
  }

  function markAllAsRead() {
    const readSet = getReadSet();
    allNotifications.forEach((n) => readSet.add(n.id));
    saveReadSet(readSet);
    refreshNotificationUI();
  }

  function getUnreadNotifications() {
    const readSet = getReadSet();
    return allNotifications.filter((n) => !readSet.has(n.id));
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
      renderNotificationList();
    };

    const closeDrawer = () => {
      backdrop.classList.remove('open');
      drawer.classList.remove('open');
    };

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
  }

  function renderNotificationList() {
    const container = document.getElementById('notifListContainer');
    if (!container) return;

    const readSet = getReadSet();
    const filtered = allNotifications.filter((item) => {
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

      const card = document.createElement('article');
      card.className = `notif-item ${isUnread ? 'unread' : ''}`;
      card.innerHTML = `
        <div class="notif-item-meta">
          <span class="notif-cat-pill ${cat.cls}">${cat.label}</span>
          <span class="notif-date-label">${item.date || ''}</span>
        </div>
        <h3 class="notif-item-title">${item.title}</h3>
        <p class="notif-item-msg">${item.message}</p>
        <div class="notif-item-actions">
          ${
            item.link
              ? `<a href="${item.link}" class="notif-go-link" data-notif-id="${item.id}">${item.linkText || 'Ver ahora →'}</a>`
              : '<span></span>'
          }
          ${
            isUnread
              ? `<button type="button" class="notif-read-toggle" data-mark-id="${item.id}">Marcar leída</button>`
              : '<span style="font-size:0.7rem; color:#64748b;">✓ Leída</span>'
          }
        </div>
      `;

      const linkEl = card.querySelector('.notif-go-link');
      if (linkEl) {
        linkEl.addEventListener('click', () => markAsRead(item.id));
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
    const unread = getUnreadNotifications();
    const badge = document.getElementById('notifUnreadBadge');
    const orbBtn = document.getElementById('notifOrbBtn');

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

    renderNotificationList();
    syncCalendarDayBadges();
  }

  function showInitialToastIfNeeded() {
    if (toastAlreadyShown) return;
    const unread = getUnreadNotifications();
    if (unread.length === 0) return;

    const toast = document.getElementById('notifToastBanner');
    const textEl = document.getElementById('notifToastText');
    if (!toast || !textEl) return;

    toastAlreadyShown = true;
    textEl.textContent =
      unread.length === 1
        ? `Novedad: ${unread[0].title}`
        : `Tienes ${unread.length} novedades sin revisar hoy ✦`;

    setTimeout(() => {
      toast.classList.add('visible');
      setTimeout(() => toast.classList.remove('visible'), 5200);
    }, 600);
  }

  // Sincroniza automáticamente las publicaciones subidas al Instagram Privado (Día 4)
  async function checkCloudInstagramUpdates() {
    if (!CLOUD_URL || !CLOUD_URL.startsWith('https://script.google.com/')) return;
    try {
      const res = await fetch(`${CLOUD_URL}?action=getInsta&t=${Date.now()}`);
      const data = await res.json();
      const posts = Array.isArray(data?.posts) ? data.posts : Array.isArray(data) ? data : [];
      if (posts.length === 0) return;

      // Toma las 5 más recientes en orden inverso para que la última quede arriba del todo
      const recentPosts = posts.slice(0, 5).reverse();
      let addedNew = false;

      recentPosts.forEach((post) => {
        const postId = post.id || post.postId || post.timestamp;
        if (!postId) return;

        const cloudNotifId = `ig-cloud-${postId}`;
        if (!allNotifications.some((n) => n.id === cloudNotifId)) {
          const isVideo = post.mediaType === 'drive-video' || post.mediaType === 'local-video';
          allNotifications.unshift({
            id: cloudNotifId,
            date: post.createdAt || 'Instagram Privado',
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
        }
      });

      if (addedNew) {
        refreshNotificationUI();
        showInitialToastIfNeeded();
      }
    } catch {}
  }

  window.addEventListener('DOMContentLoaded', () => {
    mountNotificationShell();
    refreshNotificationUI();
    showInitialToastIfNeeded();
    checkCloudInstagramUpdates();

    const grid = document.getElementById('calendarGrid');
    if (grid && typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => syncCalendarDayBadges());
      obs.observe(grid, { childList: true });
    }
  });
})();