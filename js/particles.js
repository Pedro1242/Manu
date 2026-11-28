const canvas = document.getElementById('cursedCanvas');
const ctx = canvas.getContext('2d');

let ambientParticles = [];
let burstParticles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Partículas ambientales constantes (movimiento lento tipo Vacío Inconmensurable)
function initAmbientParticles(count = 45) {
  const palette = ['rgba(56, 189, 248, 0.55)', 'rgba(168, 85, 247, 0.45)', 'rgba(255, 255, 255, 0.35)'];
  ambientParticles = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.2 + 0.8,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -Math.random() * 0.35 - 0.1,
    color: palette[Math.floor(Math.random() * palette.length)]
  }));
}
initAmbientParticles();

// Destello suave al interactuar con el sobre o los botones
window.emitCursedWave = function (x, y, amount = 35) {
  const colors = ['#38bdf8', '#a855f7', '#f43f5e', '#e0f2fe'];
  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 2.4 + 0.6;
    burstParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: Math.random() * 3 + 1.2,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 0.9,
      decay: Math.random() * 0.012 + 0.006
    });
  }
};

function renderLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dibujar motas flotantes lentas
  for (const p of ambientParticles) {
    p.x += p.vx;
    p.y += p.vy;

    if (p.y < -10) p.y = canvas.height + 10;
    if (p.x < -10) p.x = canvas.width + 10;
    if (p.x > canvas.width + 10) p.x = -10;

    ctx.save();
    ctx.shadowBlur = 10;
    ctx.shadowColor = p.color;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Dibujar ondas de interacción
  for (let i = burstParticles.length - 1; i >= 0; i--) {
    const b = burstParticles[i];
    b.x += b.vx;
    b.y += b.vy;
    b.vx *= 0.98;
    b.vy *= 0.98;
    b.alpha -= b.decay;

    if (b.alpha <= 0) {
      burstParticles.splice(i, 1);
    } else {
      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.shadowBlur = 14;
      ctx.shadowColor = b.color;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  requestAnimationFrame(renderLoop);
}
renderLoop();

// ================= EASTER EGG: SATORU CHIBI AL TOCAR +5 VECES (50 FRASES) =================
(function initGojoEasterEgg() {
  const GOJO_LINES = [
    '¿Tocas tanto la pantalla porque me buscabas? Tranquila, Manu, ya llegó el más fuerte a desearte feliz cumple ∞',
    'Con mis Seis Ojos puedo ver muchas cosas... y confirmo que la sonrisa de Manu es más poderosa que mi Vacío Inconmensurable.',
    'Pedro me pidió que vigilara este calendario, pero entre tú y yo: él se la pasa pensando en ti 24/7.',
    'Normalmente nadie atraviesa mi Infinito... excepto los abrazos de Manu. Esos tienen nivel Especial.',
    '¡Oye, Manu! Menos toques a la pantalla y más pedir deseos por tus 20 años. ¡Yo invito los dulces!',
    'Técnica Maldita: ¡Cumpleaños Épico! Efecto secundario: que Manu tenga el mejor día de todos.',
    '¿Sabías que Pedro programó todo esto solo para verte sonreír? Qué cursi... pero le quedó nivel Dios, ¿no?',
    'En el cielo y en la tierra, hoy la cumpleañera más top es Manu. Y lo dice Satoru Gojo, así que es ley.',
    '¡Alto ahí! Detecté exceso de curiosidad. Sigue abriendo los sobres, que lo mejor apenas empieza ✦',
    'Si alguien intenta arruinarte el día, le aplico un Púrpura. Hoy solo se vale celebrar tus 20, Manu.',
    'Mis Seis Ojos analizaron el calendario entero y el veredicto es claro: hoy todo gira alrededor de ti, Manu.',
    '¿Otro toque más? A este paso vas a desbloquear mi Expansión de Dominio versión fiesta de cumpleaños.',
    'Dicen que soy intocable, pero cada vez que abrazas a Pedro se cae todo el sistema de defensa.',
    'Veinte años no se cumplen todos los días, así que hoy tienes permiso oficial del hechicero más fuerte para pedir lo que quieras.',
    'Ojo con esa sonrisa, Manu; tiene más energía maldita positiva que toda la preparatoria de Jujutsu junta.',
    'Pedro intentó hacerse el misterioso con esta página, pero a mí no me engaña: cada detalle tiene tu nombre.',
    'Si el universo fuera un aula de clases, tú serías la única materia que Pedro nunca reprobaría. ¡Y eso ya es decir mucho!',
    '¿Sabes qué es más raro que un hechicero de Grado Especial? Encontrar a alguien que te entienda y te decodifique como tú lo haces.',
    'Alerta de mis Seis Ojos: niveles máximos de ternura detectados cada vez que lees una pista de este calendario.',
    'Yo controlo el espacio entre dos puntos, pero tú lograste acortar cualquier distancia con un solo abrazo.',
    'Tranquila, puedes tocar la pantalla cien veces si quieres; tengo energía infinita para seguir saludándote.',
    'Confesión rápida de Satoru: Pedro revisó esta página mil veces solo para asegurarse de que te sacara una sonrisa.',
    'En mis cálculos, tus 20 años vienen cargados de metas cumplidas, buena música y abrazos largos.',
    '¿Por qué tanto suspenso con los sobres cerrados? Porque las mejores historias se descubren día a día, Manu.',
    'Ni con el Infinito activado se puede ocultar lo mucho que significas en este pequeño universo.',
    '¡Pausa dramática! Solo pasaba a recordarte que eres la protagonista absoluta de esta historia.',
    'Si este calendario fuera una misión de Grado Especial, tú ya la pasaste con calificación perfecta desde el día uno.',
    'A veces me pregunto quién tiene más suerte: yo por ser el más fuerte, o Pedro por coincidir contigo.',
    'Tus abrazos deberían estar clasificados como técnica prohibida: desarman hasta al más serio en medio segundo.',
    '¿Ya guardaste la pista de hoy para el cuento? No me hagas usar mis Seis Ojos para revisar si hiciste la tarea.',
    'Dato curioso certificado por Gojo: el mundo se ve mucho mejor desde que empezaste a dar estas 20 vueltas al sol.',
    'Pedro dice que va pasito a pasito, pero con este regalo se lanzó una técnica máxima.',
    'Si hoy te sientes imparable, es porque llevas el aura de cumpleañera nivel Especial activada.',
    'Entre tú y yo: cuando hablas, hasta el viento se queda quieto para escucharte un ratico más.',
    '¡Sorpresa! Pensaste que solo había partículas flotando, pero aquí estoy vigilando que tengas un día increíble.',
    'Ni Azul ni Rojo: el color que mejor le queda a esta historia es el brillo de tus ojos cuando te ríes.',
    'Aviso importante del más fuerte: está terminantemente prohibido pasar un cumpleaños aburrido.',
    'Llevas más de ochocientos días iluminando este universo y apenas estás empezando tus veinte.',
    'Si me tocas otra vez te cuento un secreto... bueno, ya qué: eres la persona favorita de quien programó esto.',
    'A veces el infinito parece frío, hasta que aparece alguien como tú y lo llena por completo.',
    '¿Buscando secretos ocultos en el código? ¡Me atrapaste! Aunque el verdadero tesoro aquí eres tú, Manu.',
    'Técnica Maldita Inversa: convertir cualquier día pesado en uno bueno con solo ver un mensaje tuyo.',
    'No es por presumir, pero elegí muy bien el calendario en el que decidí aparecer.',
    'Que tus 20 tengan la misma fuerza con la que desactivas cualquier barrera con tu forma de querer.',
    'Mis Seis Ojos ven el futuro y dicen que este año te va a sorprender con cosas muy bonitas.',
    '¿Otra vez yo? Es que en esta esquina se ve mejor cómo sonríes cuando lees las tarjetas.',
    'Si la vida es un viaje largo, qué buen acierto haber coincidido contigo en el camino.',
    'Hoy no hay límites, ni barreras, ni relojes que valgan: ¡a celebrar tus 20 como se debe!',
    'Pedro me prohibió ponerme demasiado cursi, así que solo diré: gracias por existir, Manu ∞',
    'Has desbloqueado mi frase número 50. Premio: un abrazo infinito acumulable para cuando nos veamos ✦'
  ];

  const basePath = window.location.pathname.includes('/dias/') ? '../' : '';
  const wrapper = document.createElement('div');
  wrapper.className = 'gojo-easter-egg';
  wrapper.setAttribute('aria-live', 'polite');
  wrapper.innerHTML = `
    <div class="gojo-comic-bubble" title="Toca para otra frase">
      <span class="gojo-bubble-speaker">Satoru Gojo ∞</span>
      <p class="gojo-bubble-text" id="gojoBubbleText"></p>
    </div>
    <img
      src="${basePath}assets/img/gojo-chibi.webp"
      alt="Satoru Gojo chibi"
      class="gojo-chibi-runner"
    />
  `;

  document.body.appendChild(wrapper);

  const bubbleEl = wrapper.querySelector('.gojo-comic-bubble');
  const textEl = wrapper.querySelector('#gojoBubbleText');

  let tapCount = 0;
  let tapResetTimer = null;
  let hideTimer = null;
  let lastLineIndex = -1;
  let spawnCount = 0;
  let remainingIndices = [];

  function pickNextLine() {
    if (remainingIndices.length === 0) {
      remainingIndices = GOJO_LINES.map((_, i) => i).filter((i) => i !== lastLineIndex);
    }
    const randPos = Math.floor(Math.random() * remainingIndices.length);
    const chosenIndex = remainingIndices.splice(randPos, 1)[0];
    lastLineIndex = chosenIndex;
    return GOJO_LINES[chosenIndex];
  }

  function showGojo(changeSide = true) {
    if (changeSide) {
      spawnCount++;
      wrapper.classList.toggle('from-left', spawnCount % 2 === 0);
    }

    textEl.textContent = pickNextLine();

    bubbleEl.style.animation = 'none';
    void bubbleEl.offsetWidth;
    bubbleEl.style.animation = '';

    wrapper.classList.add('active');

    if (window.emitCursedWave) {
      const x = wrapper.classList.contains('from-left') ? 80 : window.innerWidth - 80;
      window.emitCursedWave(x, window.innerHeight - 90, 26);
    }

    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      wrapper.classList.remove('active');
    }, 6500);
  }

  wrapper.addEventListener('click', (e) => {
    e.stopPropagation();
    showGojo(false);
  });

  document.addEventListener('pointerdown', (e) => {
    if (wrapper.contains(e.target)) return;

    tapCount++;
    clearTimeout(tapResetTimer);
    tapResetTimer = setTimeout(() => {
      tapCount = 0;
    }, 3500);

    if (tapCount > 5) {
      tapCount = 0;
      showGojo(true);
    }
  });
})();