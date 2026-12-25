// ================= LISTA DE NOVEDADES Y ACTUALIZACIONES =================
// Para avisar de algo nuevo, agrega un objeto al inicio de este arreglo con un "id" único
// usando el prefijo YYYY-MM-DD (ej. 'notif-2026-12-16-dia16') para calcular la fecha ("Hoy"/"Ayer") automáticamente.
// Categorías disponibles: 'instagram' | 'foto' | 'mejora' | 'dia'
// highlightDay (opcional): número del día en el calendario (ej. '4', '14', '15') para ponerle insignia "Nuevo"
//                          y evitar spoilers antes de su hora de desbloqueo.
// action (opcional): 'openCoupons' para abrir la Cuponera sin recargar la página.

window.CALENDAR_NOTIFICATIONS = [
  {
    id: 'notif-2026-12-24-dia24',
    category: 'dia',
    title: '¡El Libro del Infinito ya está abierto! (Día 24) 📖∞',
    message: 'Llegó el cierre de estos 27 días: te espera tu libro encuadernado con todas las pistas reales que dejaste este mes, un mensaje de voz especial, tres recuerdos, un video final y la constelación de tus 26 estrellas. Feliz Navidad, Manu ✨',
    link: 'dias/dia-24.html',
    linkText: 'Abrir El Libro del Infinito →',
    highlightDay: '24'
  },
  {
    id: 'notif-2026-12-24-tsukishima',
    category: 'mejora',
    title: '¡Llegó Kei Tsukishima a tu calendario! (#11 Karasuno) 🌙🏐',
    message: 'Vi que pediste tener a Kei Tsukishima aquí y le armé su propio universo: toca el medallón de arriba para activar los colores nocturnos de Karasuno, sus arcos de Luna Dorada, boletos especiales en tu Cuponera y 100 frases secretas suyas cuando tocas el fondo.',
    link: 'index.html?calendario=1',
    linkText: 'Probar tema de Tsukishima →'
  },
  {
    id: 'notif-2026-12-23-dia23',
    category: 'dia',
    title: 'La Víspera: Museo de las Pequeñas Cosas Bonitas (Día 23) 🕯️✨',
    message: 'Antes de abrir el gran final, te preparé un rincón tranquilo para respirar hondo: puedes descubrir 12 pequeñas alegrías, encender tu vela de la víspera, iluminar el Infinito estrella por estrella y ver cuánto falta para El Libro del Infinito.',
    link: 'dias/dia-23.html',
    linkText: 'Entrar a La Víspera →',
    highlightDay: '23'
  },
  {
    id: 'notif-2026-12-22-dia22',
    category: 'dia',
    title: 'Observatorio de los 20: Mapa de Sueños (Día 22) 🔭🌌',
    message: 'Te dejé un cielo entero para tus 20 años: asómate al telescopio para encontrar 6 constelaciones escondidas, suelta farolitos con lo que sueñas vivir, pide un deseo fugaz y guarda tu Mapa Estelar de recuerdo.',
    link: 'dias/dia-22.html',
    linkText: 'Abrir el Observatorio →',
    highlightDay: '22'
  },
  {
    id: 'notif-2026-12-21-dia21',
    category: 'dia',
    title: '¡Se abrió el Día 21: Noche en Karasuno (#11 Tsukishima)! 🏐🌙',
    message: 'Como pediste a Kei Tsukishima en el calendario, le abrimos cancha propia: entra a clavar bloqueos en la red, resuelve la Pizarra Táctica con sus comentarios ácidos y diseña tu propia camiseta oficial de Karasuno.',
    link: 'dias/dia-21.html',
    linkText: 'Entrar al Gimnasio Karasuno →',
    highlightDay: '21'
  },
  {
    id: 'notif-2026-12-20-dia20',
    category: 'dia',
    title: 'Brunch de Domingo & «The Manu Times» (Día 20) 🥞🗞️',
    message: 'Pensé en una mañana bonita y sin afán para ti: arma la torre de pancakes más alta que puedas, prepara tu bandeja de desayuno ideal y edita tu propia portada de «The Manu Times» — hasta con foto tuya, Edición Cómplice y opción de subirla a nuestro Instagram.',
    link: 'dias/dia-20.html',
    linkText: 'Abrir el Brunch →',
    highlightDay: '20'
  },
  {
    id: 'notif-2026-12-20-dia15-mejora',
    category: 'mejora',
    title: '¡Ya se ve clarito el Día 15 de Supernatural! 🔍🔥',
    message: 'Gracias por avisarme, Manu 💛 Ya afiné el juego de personajes para que el retrato del Expediente se distinga desde el primer intento con pistas desde el inicio, la tabla en celular sea más cómoda de recorrer, el Círculo de Sal tenga más espacio para jugar con el dedo y todos los juegos aparezcan al instante al bajar.',
    link: 'dias/dia-15.html',
    linkText: 'Probar el Día 15 ahora →',
    highlightDay: '15'
  },
  {
    id: 'notif-2026-12-19-fluidez-arcos',
    category: 'mejora',
    title: 'Tu calendario ahora se siente más fluido y mágico 🟣⚡',
    message: 'Pulí cada detalle para que recorrerlo sea un gusto: en Gojo los días que ya respondiste despiertan el Púrpura Vacío (y en Thor se bañan en oro asgardiano), tu Cuponera ya viste también los colores de Thor y trae botón directo de WhatsApp, y el calendario recuerda exactamente dónde ibas.',
    link: 'index.html?calendario=1',
    linkText: 'Ver cómo quedó →'
  },
  {
    id: 'notif-2026-12-19-dia19',
    category: 'dia',
    title: 'Cafetería de Invierno & Jardín de Lirios (Día 19) ☕❄️🌸',
    message: 'Quise dejarte un refugio calientico para desconectarte un rato: limpia la nieve de la ventana, prepara tus antojos en Cozy Barista, arma tu propio ramo de lirios para guardar y déjate acompañar por el tocadiscos.',
    link: 'dias/dia-19.html',
    linkText: 'Entrar a la Cafetería →',
    highlightDay: '19'
  },
  {
    id: 'notif-2026-12-19-dia15-abierto',
    category: 'dia',
    title: '¡Ya abrió el Búnker de Supernatural en el Día 15! 🔥🪽',
    message: 'Ya quedó listo de pies a cabeza para la cazadora: Supernaturaldle con los 28 personajes, la rockola del Impala 67, Círculo de Sal, Detector EMF, Diario de John y 5 escenas legendarias esperando a que las desbloquees.',
    link: 'dias/dia-15.html',
    linkText: 'Entrar al Día 15 →',
    highlightDay: '15'
  },
  {
    id: 'notif-2026-12-19-progreso-pasaporte',
    category: 'mejora',
    title: 'Te dejé «Mi Progreso» para ver todo tu recorrido 🗺️✨',
    message: 'Armé tu Pasaporte del Infinito para que puedas ver tus pistas reunidas hacia el 24, abrir tu Cuponera VIP en un toque o saltar directo a cualquier actividad que quieras repetir. Así también cada sobre abierto muestra su temática sin arruinarte ninguna sorpresa futura.',
    link: 'progreso.html',
    linkText: 'Abrir Mi Progreso →'
  },
  {
    id: 'notif-2026-12-19-dia6-radio-vivo',
    category: 'mejora',
    title: 'La Radio del Día 6 ahora suena en vivo de verdad 📻🔊',
    message: 'Quise que las 4 emisoras de PedroDJ se sintieran como prender la radio del carro en carretera: ahora transmiten de continuo con su dial analógico iluminado. De paso subí el volumen de las radios de Verstappen en el Día 13 y la música de fondo se pausa sola cuando pones un video.',
    link: 'dias/dia-6.html',
    linkText: 'Sintonizar Día 6 →',
    highlightDay: '6'
  },
  {
    id: 'notif-2026-12-19-portada-novedades',
    category: 'mejora',
    title: 'Música más libre y un rincón para elegir personajes 🎵⚡',
    message: 'Organicé esta ventana para que leer tus novedades sea mucho más cómodo, puse el botón ⏭ junto a la música por si te provoca cambiar de canción al instante, y dejé una cajita para que me cuentes qué otro personaje te gustaría ver acompañándote aquí.',
    link: 'index.html?calendario=1',
    linkText: 'Explorar portada →'
  },
  {
    id: 'notif-2026-12-18-dia18',
    category: 'dia',
    title: 'Escapada a Brasil: Atardecer en Río (Día 18) 🇧🇷🌴',
    message: 'Nos escapamos un ratico a Copacabana: juega con la luz del atardecer sobre el Pan de Azúcar y el Cristo, sigue el ritmo de los tambores, prueba un toque de Altinha en la arena y llévate una postal desde Río.',
    link: 'dias/dia-18.html',
    linkText: 'Volar a Río →',
    highlightDay: '18'
  },
  {
    id: 'notif-2026-12-18-calendario-arcos',
    category: 'mejora',
    title: 'Nuevo brillo en tu portada para Gojo y Thor ⚡∞',
    message: 'Le di un cariño especial al inicio del calendario: medallón renovado, sobre con sello vivo según el personaje que te toque y bordes hechos a la medida con rayos asgardianos en Thor y aura del Infinito en Gojo.',
    link: 'index.html?calendario=1',
    linkText: 'Ver calendario →'
  },
  {
    id: 'notif-2026-12-18-dia14-v2',
    category: 'mejora',
    title: 'Mystic Falls aún más pulido en el Día 14 🦇💍',
    message: 'Afiné varios detalles para que disfrutes más tu paso por la biblioteca Salvatore: barra de 7 sellos, entrada suave de la música, chispas y rachas en la Gala de Caroline y notas musicales reales en la Bóveda de los Originales.',
    link: 'dias/dia-14.html',
    linkText: 'Entrar a Mystic Falls →',
    highlightDay: '14'
  },
  {
    id: 'notif-2026-12-17-dia17',
    category: 'dia',
    title: 'Operación Five-0: Honolulu (Día 17) 🌺🚨',
    message: 'Un especial de Hawaii Five-0 pensado para ti: resuelve el Expediente del Zafiro junto a Steve McGarrett, corona a tu versión favorita, supera el interrogatorio, acelera el Camaro contra Wo Fat y forja tu propia Placa Five-0.',
    link: 'dias/dia-17.html',
    linkText: 'Entrar al Día 17 →',
    highlightDay: '17'
  },
  {
    id: 'notif-2026-12-18-thor-chibi',
    category: 'mejora',
    title: 'Thor Chibi llegó con 100 ocurrencias nuevas ⚡🔨',
    message: 'Cuando te salga la temática de Thor (o mientras paseas por el Día 16), toca varias veces la pantalla para que aparezca Thor Chibi con 100 frases asgardianas escritas especialmente para sacarte una sonrisa.',
    link: 'index.html?calendario=1',
    linkText: 'Invocar a Thor →'
  },
  {
    id: 'notif-2026-12-18-nov30-santuario',
    category: 'mejora',
    title: 'Renové el Santuario del León Blanco en el 30 de Nov 🦁✨',
    message: 'Volví al 30 de noviembre para dejarlo aún más bonito: ahora tiene un mandala animado, 6 guardianes ilustrados (con tu León Blanco del Infinito), una carta coleccionable para guardar y fotos que puedes abrir en grande.',
    link: 'dias/nov-30.html',
    linkText: 'Ver Santuario →'
  },
  {
    id: 'notif-2026-12-18-nov29-v2',
    category: 'mejora',
    title: 'Un cariño extra al 29 de Nov: Modo Infinito y tu Aura 📡✨',
    message: 'Le sumé cositas nuevas al 29 de noviembre por si quieres volver a jugarlo: sonidos suaves en las señales, Modo Infinito de 30 segundos y una Tarjeta de Aura lista para descargar.',
    link: 'dias/nov-29.html',
    linkText: 'Entrar al 29 de Nov →'
  },
  {
    id: 'notif-2026-12-18-nov28-temas',
    category: 'mejora',
    title: 'Tu personaje ahora te acompaña dentro de cada sobre ⚡∞',
    message: 'Ya sea que elijas a Gojo o a Thor al entrar, su ambiente te sigue al abrir los días. Además, dejé el 28 de noviembre con visor de fotos en grande y ondas vivas en el Mini Podcast.',
    link: 'dias/nov-28.html',
    linkText: 'Abrir 28 de Nov →'
  },
  {
    id: 'notif-2026-12-16-dia16',
    category: 'dia',
    title: 'Tormenta sobre Asgard (Día 16) ⚡🔨',
    message: 'Un día entero dedicado a Thor: pon a prueba tu dignidad levantando el Mjölnir, elige a tu Thor Supremo, forja el Stormbreaker, abre el Bifrost y llévate tu Certificado de Asgard.',
    link: 'dias/dia-16.html',
    linkText: 'Entrar al Día 16 →',
    highlightDay: '16'
  },
  {
    id: 'notif-2026-12-17-multiverso-temas',
    category: 'mejora',
    title: '¡Ahora el calendario alterna entre Gojo y Thor! ⚡∞',
    message: 'Para que cada vez que entres haya una sorpresa distinta, el calendario cambia entre Satoru Gojo y Thor con su propia música, luces y partículas — y siempre puedes cambiarlo tocando el retrato de arriba.',
    link: 'index.html?calendario=1',
    linkText: 'Probar temáticas →'
  },
  {
    id: 'notif-2026-12-17-dia4-ig-v2',
    category: 'instagram',
    title: 'Nuestro Instagram Privado quedó aún más nuestro 📸✨',
    message: 'Lo dejé mucho más vivo para los dos: puedes entrar como Manu o Pedro, darle doble toque ❤️ a las fotos, pausar historias y ver al instante nuestras notas, ubicaciones y comentarios.',
    link: 'dias/dia-4.html',
    linkText: 'Abrir Instagram →',
    highlightDay: '4'
  },
  {
    id: 'notif-2026-12-17-dia10-hero',
    category: 'mejora',
    title: 'Nightmare Hero y Boleto VIP en el Día 10 🎸🔥',
    message: 'Para subirle el volumen al Día 10 te dejé un minijuego de guitarra de 4 cuerdas, una ruleta con sonido y tu Boleto VIP de concierto listo para descargar.',
    link: 'dias/dia-10.html',
    linkText: 'Jugar Día 10 →',
    highlightDay: '10'
  },
  {
    id: 'notif-2026-12-17-dia13-gp-v2',
    category: 'mejora',
    title: 'Gran Premio F1 a toda velocidad en el Día 13 🏎️🔥',
    message: 'Mejoré la carrera para que se sienta como una vuelta de clasificación de verdad: entrada cinemática con tu escudería, pista nocturna con curvas, rebufo, zona DRS y un Pit Stop de reflejos.',
    link: 'dias/dia-13.html',
    linkText: 'Probar nuevo GP →',
    highlightDay: '13'
  },
  {
    id: 'notif-2026-12-14-dia14',
    category: 'dia',
    title: 'Crónicas de Mystic Falls (Día 14) 🧛‍♀️✨',
    message: 'Te espera la biblioteca Salvatore con 7 rincones inspirados en The Vampire Diaries para que explores, juegues y selles tu propia página en el diario.',
    link: 'dias/dia-14.html',
    linkText: 'Explorar Día 14 →',
    highlightDay: '14'
  },
  {
    id: 'notif-2026-12-13-gojo-frases',
    category: 'mejora',
    title: 'Satoru Gojo ahora tiene 100 frases escondidas ∞✨',
    message: 'Le escribí 50 ocurrencias más al Gojo escondido del calendario. Cuando te provoque reírte un poco, toca varias veces la pantalla para llamarlo.',
    link: 'index.html?calendario=1',
    linkText: 'Probar en el calendario →'
  },
  {
    id: 'notif-2026-12-13-dia13',
    category: 'dia',
    title: '¡Lights out en el Día 13! Gran Premio F1 🏎️🏁',
    message: 'Elige tu piloto y escudería favorita, pon a prueba tus reflejos en el semáforo de salida, corre el Gran Premio del Infinito y escucha la radio de Max Verstappen.',
    link: 'dias/dia-13.html',
    linkText: 'Correr Día 13 →',
    highlightDay: '13'
  },
  {
    id: 'notif-2026-12-13-cuponera',
    category: 'mejora',
    title: 'Tu Cuponera VIP siempre a la mano 🎟️',
    message: 'Ahora puedes abrir todos tus cupones desde el botón «🎟️ Cuponera» en el calendario, volver a guardar tus favoritos y seguir descubriendo nuevos sin que se repitan.',
    action: 'openCoupons',
    linkText: 'Abrir Cuponera →'
  },
  {
    id: 'notif-2026-12-13-dia12-polygraph',
    category: 'mejora',
    title: 'Polígrafo Winchester en el Día 12 🕵️‍♂️',
    message: 'Sumé un detector de verdad al estilo de los Hombres de Letras con medidor EMF para que pongas a prueba cualquier excusa cuando quieras.',
    link: 'dias/dia-12.html',
    linkText: 'Probar polígrafo →',
    highlightDay: '12'
  },
  {
    id: 'notif-2026-12-13-dia12',
    category: 'dia',
    title: 'Laboratorio Sensorial en el Día 12 🧪',
    message: 'Ya puedes entrar al Día 12 para mezclar esencias en la Mesa de Destilación con sonidos relajantes pensados para bajar el ritmo.',
    link: 'dias/dia-12.html',
    linkText: 'Abrir Día 12 →',
    highlightDay: '12'
  },
  {
    id: 'notif-2026-12-12-dia10',
    category: 'mejora',
    title: 'Más rock y detalles en el Día 10 🎸',
    message: 'Te dejé la pedalera de efectos en vivo, el armador de setlist y la ruleta rockera para que juegues un rato con el álbum.',
    link: 'dias/dia-10.html',
    linkText: 'Ver mejora →',
    highlightDay: '10'
  },
  {
    id: 'notif-2026-12-11-dia11',
    category: 'foto',
    title: 'Galería orbital y Pulso del Infinito (Día 11) ∞',
    message: 'Renové el Día 11 con una galería que gira en 3D y el reactor del Pulso del Infinito para que lo explores con calma.',
    link: 'dias/dia-11.html',
    linkText: 'Explorar Día 11 →',
    highlightDay: '11'
  },
  {
    id: 'notif-2026-12-04-ig',
    category: 'instagram',
    title: 'Nuestro Instagram Privado siempre abierto 📸',
    message: 'Cuando quieras pasar a mirar recuerdos o subir alguna foto nueva, recuerda que en el Día 4 nos espera nuestro feed privado.',
    link: 'dias/dia-4.html',
    linkText: 'Ir al Instagram →',
    highlightDay: '4'
  }
];
