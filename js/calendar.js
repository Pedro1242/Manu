const calendarGrid = document.getElementById('calendarGrid');

// Días de noviembre (27 al 30) en la fila superior + 1 al 24 de diciembre abajo
const NOVEMBER_DAYS = [
  {
    day: 27,
    month: '¡Cumpleaños!',
    symbol: '∞ ✦ ∞',
    file: 'dias/nov-27.html',
    specialClass: 'birthday-special'
  },
  {
    day: 28,
    month: 'Noviembre',
    symbol: '✦ ∞ ✦',
    file: 'dias/nov-28.html',
    specialClass: 'featured-nov'
  },
  {
    day: 29,
    month: 'Noviembre',
    symbol: '∞',
    file: 'dias/nov-29.html',
    specialClass: 'featured-nov'
  },
  {
    day: 30,
    month: 'Noviembre',
    symbol: '✦',
    file: 'dias/nov-30.html',
    specialClass: 'featured-nov'
  }
];

const DECEMBER_DAYS = 24;

function attachWaveEffect(portal) {
  portal.addEventListener('mouseenter', () => {
    if (window.emitCursedWave) {
      const rect = portal.getBoundingClientRect();
      window.emitCursedWave(rect.left + rect.width / 2, rect.top + rect.height / 2, 16);
    }
  });
}

function buildAdventCalendar() {
  if (!calendarGrid) return;
  calendarGrid.innerHTML = '';

  // Evita duplicar la fila superior si se vuelve a ejecutar
  const existingRow = document.querySelector('.featured-days-row');
  if (existingRow) existingRow.remove();

  // 1. Fila superior: 27, 28, 29 y 30 de noviembre
  const featuredRow = document.createElement('div');
  featuredRow.className = 'featured-days-row';

  NOVEMBER_DAYS.forEach((item, idx) => {
    const portal = document.createElement('a');
    portal.href = item.file;
    portal.className = `day-portal ${item.specialClass}`;
    portal.style.animationDelay = `${idx * 0.2}s`;

    portal.innerHTML = `
      <span class="day-symbol">${item.symbol}</span>
      <span class="day-number">${item.day}</span>
      <span class="day-label">${item.month}</span>
    `;

    attachWaveEffect(portal);
    featuredRow.appendChild(portal);
  });

  calendarGrid.parentNode.insertBefore(featuredRow, calendarGrid);

  // 2. Cuadrícula del 1 al 24 de diciembre
  for (let day = 1; day <= DECEMBER_DAYS; day++) {
    const portal = document.createElement('a');
    portal.href = `dias/dia-${day}.html`;
    portal.className = 'day-portal';
    portal.style.animationDelay = `${(day % 6) * 0.25}s`;

    const symbol = day % 2 === 0 ? '∞' : '✦';

    portal.innerHTML = `
      <span class="day-symbol">${symbol}</span>
      <span class="day-number">${day}</span>
      <span class="day-label">Diciembre</span>
    `;

    attachWaveEffect(portal);
    calendarGrid.appendChild(portal);
  }
}

buildAdventCalendar();