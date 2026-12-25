const envelope = document.getElementById('envelope');
const envelopeStage = document.getElementById('envelopeStage');
const calendarStage = document.getElementById('calendarStage');

function showCalendarDirectly() {
  envelopeStage.style.display = 'none';
  calendarStage.classList.add('active');
}

function playTsukishimaBlockEasterEgg() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const now = ctx.currentTime;
    // Silbato suave de inicio de set + armónico lunar (#11 Karasuno)
    [1318.5, 1567.98, 2093.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      const t = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0008, t);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.045 : 0.032, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
    setTimeout(() => { try { ctx.close(); } catch {} }, 650);
  } catch {}

  if (!envelopeStage) return;
  const badge = document.createElement('div');
  badge.textContent = '🌙 #11 • ¡Bloqueo perfecto! 🏐';
  badge.style.cssText = [
    'position:fixed', 'left:50%', 'top:54%', 'transform:translate(-50%,-50%)',
    'z-index:80', 'pointer-events:none', 'padding:7px 16px', 'border-radius:999px',
    'background:linear-gradient(135deg,rgba(15,23,42,0.94),rgba(42,18,6,0.94))',
    'border:1.5px solid rgba(250,204,21,0.85)', 'color:#fef08a',
    'font-family:"Plus Jakarta Sans",sans-serif', 'font-size:0.84rem', 'font-weight:800',
    'letter-spacing:0.04em', 'box-shadow:0 12px 32px rgba(0,0,0,0.7),0 0 24px rgba(249,115,22,0.48)',
    'transition:opacity 0.55s ease,transform 0.65s cubic-bezier(0.22,1,0.36,1)'
  ].join(';');
  document.body.appendChild(badge);
  requestAnimationFrame(() => {
    badge.style.transform = 'translate(-50%, -115%)';
  });
  setTimeout(() => { badge.style.opacity = '0'; }, 680);
  setTimeout(() => { badge.remove(); }, 1250);
}

function openEnvelope() {
  if (envelope.classList.contains('open')) return;
  envelope.classList.add('open');

  const activeTheme = document.body?.dataset?.indexTheme || 'gojo';
  if (window.emitCursedWave) {
    const colors = activeTheme === 'thor'
      ? ['#60a5fa', '#facc15', '#fde047', '#e0f2fe']
      : (activeTheme === 'tsukishima'
        ? ['#f97316', '#facc15', '#7dd3fc', '#fef08a']
        : undefined);
    window.emitCursedWave(window.innerWidth / 2, window.innerHeight / 2, 60, colors);
  }
  if (activeTheme === 'tsukishima') {
    playTsukishimaBlockEasterEgg();
  }

  setTimeout(() => {
    envelopeStage.classList.add('fade-out');
    setTimeout(() => {
      showCalendarDirectly();
    }, 850);
  }, 1250);
}

// Si regresa desde una página de día (?calendario=1), muestra el tablero directo
const params = new URLSearchParams(window.location.search);
if (params.get('calendario') === '1') {
  showCalendarDirectly();
}

if (envelope) {
  envelope.addEventListener('click', openEnvelope);
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') openEnvelope();
  });
}