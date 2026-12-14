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

// ================= EASTER EGG: SATORU CHIBI AL TOCAR +5 VECES (100 FRASES) =================
(function initGojoEasterEgg() {
  const GOJO_LINES = [
    // --- PRIMERAS 50 FRASES ---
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
    'Has desbloqueado mi frase número 50. Premio: un abrazo infinito acumulable para cuando nos veamos ✦',

    // --- NUEVAS 50 FRASES (51 A 100) ---
    '¿Sigues invocándome? A este paso voy a pedir sueldo extra en dulces por cuidar tanto este calendario.',
    'Mis Seis Ojos detectan que cada día que abres un sobre aquí, a Pedro se le alegra la jornada entera.',
    'Diciembre tiene 24 días, pero según mis cálculos el mejor regalo de este mes ya está leyendo esto.',
    'Si me bajara la venda ahora mismo, lo primero que vería sería a Manu picando la pantalla por curiosidad.',
    'Técnica Maldita: Azul Infinito. Efecto inmediato: atraer todas las cosas bonitas hacia ti este diciembre.',
    'Entre tanto código, música y minijuegos, Pedro dejó una verdad escondida: le encantas más de lo que admite.',
    '¿Ya revisaste tus cupones hoy? Porque el más fuerte certifica que ninguno tiene fecha de vencimiento para consentirte.',
    'Ni Sukuna con veinte dedos podría contra la buena vibra que traes cuando te ríes sin parar.',
    'Dato clasificado de la preparatoria de Jujutsu: el punto débil de Pedro se llama Manu.',
    'Si el frío de diciembre pega fuerte, recuerda que siempre tienes reservado un abrazo con energía ilimitada.',
    'Otra invocación exitosa. Debería cobrarte una salchipapa por cada vez que me haces salir de la esquina.',
    'Mis Seis Ojos no fallan: detrás de cada pantalla de este calendario hay horas de Pedro pensando qué te gustaría.',
    '¿Sabes qué tiene más alcance que mi Vacío Inconmensurable? Las ganas de verte sonreír cada vez que entras aquí.',
    '¡Ey! Si sigues tocando así vas a romper la barrera entre el anime y la vida real.',
    'En el universo de Jujutsu existen objetos malditos, y luego está este calendario, que es puro cariño nivel Especial.',
    'Confesión número dos: Pedro probó cada botón mil veces preguntándose qué cara pondrías al descubrirlo.',
    'Cuando caminas con tus audífonos y música a todo volumen, hasta mi Infinito se hace a un lado para dejarte pasar.',
    'Aviso del departamento de hechicería: exceso de estilo detectado en la dueña de este calendario.',
    'Faltan pocos sobres para el 24 y el cuento final ya va tomando forma con cada pista que guardas.',
    'Si alguien pregunta quién manda en este dominio, diles que Manu tiene autorización VIP permanente.',
    'Yo seré el hechicero más fuerte, pero el que se lució programando este universo para ti fue otro.',
    '¿Un toque más? Está bien, hoy estoy de buen humor y te regalo otra dosis de suerte infinita ✦',
    'Dicen que el azul representa lo infinito... con razón es tu color favorito, te queda perfecto.',
    'Si pudiera usar teletransportación como técnica, ya te habría llevado directo por tu antojo favorito.',
    'Nota mental de Gojo: recordarle a Pedro que ningún algoritmo supera el brillo de verte feliz.',
    '¡Cuidado! Estás a punto de activar la Expansión de Dominio: Noche de Risas y Cero Estrés.',
    'He visto muchas técnicas en mi vida, pero ninguna tan efectiva como tu forma de alegrar cualquier momento.',
    '¿Creías que ya habías visto todas mis frases? Por favor, soy Satoru Gojo: mi repertorio es infinito.',
    'Cada pista que respondes en los sobres es un pedacito más de la historia que se arma para el 24.',
    'Entre tú y yo, Pedro se pone más nervioso esperando tu reacción que enfrentando a una maldición de Grado Especial.',
    'Ni con seis ojos alcanzaría a contar todas las razones por las que eres tan especial en esta historia.',
    'Si el día se pone pesado, activa la Técnica Inversa: ponte tus audífonos, sube el volumen y respira hondo.',
    'Hoy el pronóstico de Satoru anuncia: 100% de probabilidad de buena música, antojos ricos y mensajes bonitos.',
    '¿Sabías que cada vez que sonríes frente a la pantalla sube el nivel de energía de todo este sitio?',
    'No es por presumir, pero soy el único personaje de anime con pase libre en el calendario de Manu ∞',
    'Si este diciembre fuera una película, esta sería la parte donde todo empieza a ponerse todavía mejor.',
    '¡Alto ahí, exploradora! Ya casi llegas al centenar de frases; tu nivel de curiosidad es oficialmente Grado Especial.',
    'Pedro quiso poner un guardián en la página y eligió al mejor. Aunque admito que tú te robas todo el protagonismo.',
    'A veces las mejores aventuras empiezan con una charla sin reloj y un plan improvisado.',
    'Teoría confirmada por el más fuerte: no existe barrera capaz de frenar lo bonito que se está construyendo aquí.',
    '¿Otro saludo mío? Claro, mientras sigas abriendo sobres yo sigo apareciendo con estilo.',
    'Un buen chocolate, buena música y alguien que te quiera bonito: fórmula aprobada por Satoru Gojo.',
    'Si el infinito tuviera nombre propio en este calendario, sin duda llevaría las letras de Manu.',
    'Pedro dice que todavía quedan sorpresas guardadas en los próximos días... y yo ya las vi todas con mis Seis Ojos.',
    'No importa cuántas veces toques la pantalla, siempre voy a tener una frase lista para sacarte una sonrisa.',
    'En el cielo y en la tierra, no hay nadie con mejor vibra para cerrar este año con broche de oro.',
    '¿Ya canjeaste alguno de tus cupones o los estás coleccionando todos como tesoros de Grado Especial?',
    'Si me pidieras un consejo de hechicero: disfruta cada día de este calendario como si fuera único.',
    'Ya casi llegamos a la frase cien... Pedro se pasó con tanto código, pero todo sea por verte sonreír.',
    '¡Frase número 100 desbloqueada! Nivel leyenda alcanzado: te ganaste un abrazo doble y tu antojo favorito ∞✦'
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