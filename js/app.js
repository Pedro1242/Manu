const envelope = document.getElementById('envelope');
const envelopeStage = document.getElementById('envelopeStage');
const calendarStage = document.getElementById('calendarStage');

function showCalendarDirectly() {
  envelopeStage.style.display = 'none';
  calendarStage.classList.add('active');
}

function openEnvelope() {
  if (envelope.classList.contains('open')) return;
  envelope.classList.add('open');

  if (window.emitCursedWave) {
    window.emitCursedWave(window.innerWidth / 2, window.innerHeight / 2, 60);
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