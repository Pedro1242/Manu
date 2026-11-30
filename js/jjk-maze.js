/* ================= MINIJUEGO: LABERINTO DEL INFINITO (TRIVIA JJK) ================= */
(function () {
  const host = document.getElementById('jjkMazeArena');
  if (!host) return;

  // 11x11 (1 = muro de energía maldita, 0 = camino libre)
  const MAZE = [
    [1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,0,0,1],
    [1,0,1,0,1,0,1,1,1,0,1],
    [1,0,1,0,0,0,0,0,1,0,1],
    [1,0,1,1,1,1,1,0,1,0,1],
    [1,0,0,0,0,0,1,0,0,0,1],
    [1,1,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,1,0,0,0,1,0,1],
    [1,0,1,0,1,1,1,0,1,0,1],
    [1,0,1,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1]
  ];

  const SEALS = [
    {
      id: 0, c: 3, r: 1, cleared: false,
      quote: '«Tranquila, yo soy el más fuerte. Veamos si recuerdas esto...»',
      q: '¿Cómo se llama la Expansión de Dominio de Satoru Gojo?',
      options: ['Santuario Malévolo', 'Vacío Inconmensurable', 'Jardín de las Sombras', 'Ataúd de la Montaña'],
      correct: 1
    },
    {
      id: 1, c: 6, r: 3, cleared: false,
      quote: '«Esta barrera usa la técnica inversa. ¿Cuál es la respuesta?»',
      q: '¿Qué técnica combina el Rojo y el Azul de Gojo para borrar todo a su paso?',
      options: ['Destello Negro', 'Púrpura (Vacío Púrpura)', 'Relámpago Maldito', 'Técnica de Diez Sombras'],
      correct: 1
    },
    {
      id: 2, c: 9, r: 5, cleared: false,
      quote: '«Itadori me pidió que te pusiera una sobre él ✌️»',
      q: '¿Cuántos dedos en total tiene Ryomen Sukuna?',
      options: ['10 dedos', '15 dedos', '20 dedos', '24 dedos'],
      correct: 2
    },
    {
      id: 3, c: 9, r: 8, cleared: false,
      quote: '«¡Último sello antes de la salida! Demuestra tu rango especial ∞»',
      q: '¿Cuál es el shikigami más poderoso y temido de la Técnica de las Diez Sombras?',
      options: ['Nue', 'Mahoraga', 'Perros Divinos', 'Elefante Máximo'],
      correct: 1
    }
  ];

  const EXIT = { c: 9, r: 9 };
  let player = { c: 1, r: 1 };
  let won = false;
  let activeSeal = null;

  const voiceHit = new Audio('../assets/audio/gojo-acierto.mp3');
  const voiceWin = new Audio('../assets/audio/gojo-victoria.mp3');

  function playSynthChime(isWin) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isWin ? 523.25 : 440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(isWin ? 1046.5 : 880, ctx.currentTime + 0.28);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.33);
    } catch (e) {}
  }

  function triggerGojoVoice(type) {
    const clip = type === 'win' ? voiceWin : voiceHit;
    clip.currentTime = 0;
    clip.play().catch(() => playSynthChime(type === 'win'));
  }

  host.innerHTML = `
    <section class="jjk-maze-card" aria-label="Laberinto del Infinito">
      <div class="maze-header">
        <span class="travel-eyebrow">04 • Desafío Jujutsu Kaisen</span>
        <h2 class="travel-heading">El Laberinto del Infinito</h2>
        <p class="travel-lead">
          Guía a <strong>Mini Gojo</strong> hasta el portal dorado. Deberás responder 4 preguntas de Jujutsu Kaisen para romper los sellos del camino ∞
        </p>
      </div>

      <div class="maze-hud">
        <span id="mazeSealsHud">Barreras rotas: 0 / 4</span>
        <span id="mazeHintHud">Usa las flechas para avanzar</span>
      </div>

      <div class="maze-board-wrap" id="mazeBoardWrap">
        <canvas id="jjkMazeCanvas" width="352" height="352"></canvas>
        <img id="miniGojoSprite" src="../assets/img/mini satoru2.gif" alt="Mini Gojo" class="mini-gojo-sprite" />
      </div>

      <div class="maze-dpad" aria-label="Controles del laberinto">
        <div></div>
        <button type="button" class="dpad-btn" data-dir="up">▲</button>
        <div></div>
        <button type="button" class="dpad-btn" data-dir="left">◀</button>
        <button type="button" class="dpad-btn" data-dir="down">▼</button>
        <button type="button" class="dpad-btn" data-dir="right">▶</button>
      </div>

      <div class="maze-trivia-modal" id="mazeTriviaModal">
        <div class="maze-trivia-box">
          <span class="maze-gojo-quote" id="mazeGojoQuote"></span>
          <h3 class="maze-trivia-q" id="mazeTriviaQ"></h3>
          <div class="maze-trivia-opts" id="mazeTriviaOpts"></div>
          <p class="maze-trivia-feedback" id="mazeTriviaFeedback"></p>
        </div>
      </div>
    </section>
  `;

  const canvas = document.getElementById('jjkMazeCanvas');
  const ctx = canvas.getContext('2d');
  const sprite = document.getElementById('miniGojoSprite');
  const sealsHud = document.getElementById('mazeSealsHud');
  const hintHud = document.getElementById('mazeHintHud');
  const triviaModal = document.getElementById('mazeTriviaModal');
  const gojoQuote = document.getElementById('mazeGojoQuote');
  const triviaQ = document.getElementById('mazeTriviaQ');
  const triviaOpts = document.getElementById('mazeTriviaOpts');
  const triviaFeedback = document.getElementById('mazeTriviaFeedback');

  const TILE = canvas.width / 11; // 32px por celda

  function drawMaze() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < 11; r++) {
      for (let c = 0; c < 11; c++) {
        const x = c * TILE;
        const y = r * TILE;
        if (MAZE[r][c] === 1) {
          ctx.fillStyle = '#141d3b';
          ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
        } else {
          ctx.fillStyle = 'rgba(5, 9, 22, 0.9)';
          ctx.fillRect(x, y, TILE, TILE);
        }
      }
    }

    // Portal de salida
    const ex = EXIT.c * TILE + TILE / 2;
    const ey = EXIT.r * TILE + TILE / 2;
    ctx.beginPath();
    ctx.arc(ex, ey, TILE * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', ex, ey + 1);

    // Barreras malditas activas
    SEALS.forEach((s) => {
      if (s.cleared) return;
      const sx = s.c * TILE + TILE / 2;
      const sy = s.r * TILE + TILE / 2;
      ctx.beginPath();
      ctx.arc(sx, sy, TILE * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
      ctx.fill();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 14px serif';
      ctx.fillText('∞', sx, sy + 1);
    });

    // Posiciona el GIF animado de Mini Gojo encima del canvas
    sprite.style.width = `${TILE * 1.05}px`;
    sprite.style.height = `${TILE * 1.05}px`;
    sprite.style.transform = `translate(${player.c * TILE - 1}px, ${player.r * TILE - 2}px)`;
  }

  function openSealQuestion(seal) {
    activeSeal = seal;
    gojoQuote.textContent = seal.quote;
    triviaQ.textContent = seal.q;
    triviaFeedback.textContent = '';

    triviaOpts.innerHTML = seal.options.map((opt, idx) => `
      <button type="button" class="maze-opt-btn" data-idx="${idx}">${opt}</button>
    `).join('');

    triviaOpts.querySelectorAll('.maze-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.idx);
        if (chosen === seal.correct) {
          seal.cleared = true;
          player = { c: seal.c, r: seal.r };
          triviaModal.classList.remove('open');
          activeSeal = null;

          const clearedCount = SEALS.filter((x) => x.cleared).length;
          sealsHud.textContent = `Barreras rotas: ${clearedCount} / 4`;
          hintHud.textContent = '¡Sello destruido con Púrpura! ✦';

          triggerGojoVoice('hit');
          if (window.emitCursedWave) {
            const rect = canvas.getBoundingClientRect();
            window.emitCursedWave(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
          }
          drawMaze();
        } else {
          btn.style.borderColor = '#fb7185';
          triviaFeedback.textContent = '¡Casi! Esa técnica falló, intenta con otra opción ✨';
        }
      });
    });

    triviaModal.classList.add('open');
  }

  function tryMove(dc, dr) {
    if (won || activeSeal) return;
    const nc = player.c + dc;
    const nr = player.r + dr;
    if (nr < 0 || nr >= 11 || nc < 0 || nc >= 11) return;
    if (MAZE[nr][nc] === 1) return;

    const blockingSeal = SEALS.find((s) => !s.cleared && s.c === nc && s.r === nr);
    if (blockingSeal) {
      openSealQuestion(blockingSeal);
      return;
    }

    player = { c: nc, r: nr };
    drawMaze();

    if (player.c === EXIT.c && player.r === EXIT.r) {
      won = true;
      hintHud.textContent = '¡Laberinto completado! Rango Especial ∞';
      triggerGojoVoice('win');
      if (window.emitCursedWave) {
        const rect = canvas.getBoundingClientRect();
        window.emitCursedWave(rect.left + rect.width / 2, rect.top + rect.height / 2, 36);
      }
      setTimeout(() => {
        alert('¡Expansión de Dominio completada, Manu! Mini Gojo cruzó todo el laberinto contigo ∞');
      }, 350);
    }
  }

  host.querySelectorAll('.dpad-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dir = btn.dataset.dir;
      if (dir === 'up') tryMove(0, -1);
      if (dir === 'down') tryMove(0, 1);
      if (dir === 'left') tryMove(-1, 0);
      if (dir === 'right') tryMove(1, 0);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      if (document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'INPUT') return;
      e.preventDefault();
      if (e.key === 'ArrowUp') tryMove(0, -1);
      if (e.key === 'ArrowDown') tryMove(0, 1);
      if (e.key === 'ArrowLeft') tryMove(-1, 0);
      if (e.key === 'ArrowRight') tryMove(1, 0);
    }
  });

  drawMaze();
})();