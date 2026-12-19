// ================= LISTA DE NOVEDADES Y ACTUALIZACIONES =================
// Para avisar de algo nuevo, agrega un objeto al inicio de este arreglo con un "id" único
// usando el prefijo YYYY-MM-DD (ej. 'notif-2026-12-16-dia16') para calcular la fecha ("Hoy"/"Ayer") automáticamente.
// Categorías disponibles: 'instagram' | 'foto' | 'mejora' | 'dia'
// highlightDay (opcional): número del día en el calendario (ej. '4', '14', '15') para ponerle insignia "Nuevo"
//                          y evitar spoilers antes de su hora de desbloqueo.
// action (opcional): 'openCoupons' para abrir la Cuponera sin recargar la página.

window.CALENDAR_NOTIFICATIONS = [
  {
    id: 'notif-2026-12-23-dia23',
    category: 'dia',
    title: '¡La Víspera: Museo de las Pequeñas Cosas Bonitas en el Día 23! 🕯️✨',
    message: 'Un recorrido cálido antes del gran final: descubre 12 pequeñas alegrías, enciende la vela de la víspera, ilumina el Infinito estrella por estrella y mira la cuenta regresiva hacia El Libro del Infinito.',
    link: 'dias/dia-23.html',
    linkText: 'Entrar a La Víspera →',
    highlightDay: '23'
  },
  {
    id: 'notif-2026-12-22-dia22',
    category: 'dia',
    title: '¡Observatorio de los 20: Mapa de Sueños en el Día 22! 🔭🌌',
    message: 'Explora el cielo nocturno con el telescopio para descubrir 6 constelaciones, suelta farolitos con tus metas de los 20, pide un deseo fugaz y descarga tu Mapa Estelar en PNG HD.',
    link: 'dias/dia-22.html',
    linkText: 'Abrir el Observatorio →',
    highlightDay: '22'
  },
  {
    id: 'notif-2026-12-21-dia21',
    category: 'dia',
    title: '¡Backstage Animado: Canal de Pedro en el Día 21! 🎬✨',
    message: 'Entra a la Sala de Estreno animada con videoteca auto-actualizable y reacciones en vivo, dirige tu propia animación como Directora por 1 Día y crea una miniatura 1280×720 en HD.',
    link: 'dias/dia-21.html',
    linkText: 'Entrar al Backstage →',
    highlightDay: '21'
  },
  {
    id: 'notif-2026-12-20-dia20',
    category: 'dia',
    title: '¡Brunch de Domingo & «The Manu Times» en el Día 20! 🥞🗞️',
    message: 'Una mañana dorada a tu ritmo: apila la Torre de Pancakes, arma tu Bandeja de Desayuno Ideal y edita tu propia portada dominical de «The Manu Times» descargable en PNG HD.',
    link: 'dias/dia-20.html',
    linkText: 'Abrir el Brunch →',
    highlightDay: '20'
  },
  {
    id: 'notif-2026-12-19-dia19',
    category: 'dia',
    title: '¡Cafetería de Invierno & Jardín de Lirios en el Día 19! ☕❄️🌸',
    message: 'Un respiro tranquilo sin afanes: limpia la ventana empañada por la nieve, prepara tus 4 antojos en Cozy Barista, diseña tu ramo digital de lirios en PNG y relájate con el tocadiscos invernal.',
    link: 'dias/dia-19.html',
    linkText: 'Entrar a la Cafetería →',
    highlightDay: '19'
  },
  {
    id: 'notif-2026-12-19-dia15-abierto',
    category: 'dia',
    title: '¡Ya abrió el Día 15: Especial Supernatural! 🔥🪽',
    message: 'El Búnker de los Hombres de Letras ya está completo: Supernaturaldle con los 28 retratos (4 modos), Rockola del Impala 67, Círculo de Sal, Detector EMF Nivel 5, Diario de John, 8 logros y 5 escenas legendarias.',
    link: 'dias/dia-15.html',
    linkText: 'Entrar al Día 15 →',
    highlightDay: '15'
  },
  {
    id: 'notif-2026-12-19-progreso-pasaporte',
    category: 'mejora',
    title: '¡Nuevo «Mi Progreso» y etiquetas en tu calendario! 🗺️✨',
    message: 'Estrenamos tu Pasaporte del Infinito para ver tus pistas hacia El Libro del Infinito del 24, tu Cuponera VIP y saltar directo a cualquier actividad. Además, cada día abierto muestra su temática y transforma su marco al guardar tu pista.',
    link: 'progreso.html',
    linkText: 'Abrir Mi Progreso →'
  },
  {
    id: 'notif-2026-12-19-dia6-radio-vivo',
    category: 'mejora',
    title: '¡Radio FM del Día 6 ahora 100 % en vivo + audio mejorado! 📻🔊',
    message: 'Las 4 emisoras de PedroDJ ahora transmiten en vivo de forma continua con dial analógico FM (88–108 MHz) y consola estéreo renovada. También reforzamos el audio de las radios de Verstappen en el Día 13 y la música se pausa sola al reproducir videos.',
    link: 'dias/dia-6.html',
    linkText: 'Sintonizar Día 6 →',
    highlightDay: '6'
  },
  {
    id: 'notif-2026-12-19-portada-novedades',
    category: 'mejora',
    title: '¡Novedades centradas, música aleatoria y siguiente pista! 🎵⚡',
    message: 'Renovamos este Centro de Novedades adaptado a Gojo y Thor, agregamos botón ⏭ junto a la música para cambiar de canción al instante, arranque aleatorio por personaje y espacio para pedir el próximo personaje del calendario.',
    link: 'index.html?calendario=1',
    linkText: 'Explorar portada →'
  },
  {
    id: 'notif-2026-12-18-dia18',
    category: 'dia',
    title: '¡Escapada a Brasil: Atardecer en Río en el Día 18! 🇧🇷🌴',
    message: 'Aterrizamos en Copacabana: controla la hora dorada sobre el Pan de Azúcar y el Cristo, toca 3 tambores en Copacabana Beat, juega Altinha en la arena, arma tu tarde en Ipanema y descarga tu Postal desde Río en PNG.',
    link: 'dias/dia-18.html',
    linkText: 'Volar a Río →',
    highlightDay: '18'
  },
  {
    id: 'notif-2026-12-18-calendario-arcos',
    category: 'mejora',
    title: '¡Portada renovada y arcos temáticos para Gojo y Thor! ⚡∞',
    message: 'Estrenamos medallón celestial en el inicio, sobre con sello dinámico, bordes con relámpagos y puntas asgardianas en Thor (y aura del Infinito en Gojo), además del nuevo ícono ∞ / ⚡ en la pestaña.',
    link: 'index.html?calendario=1',
    linkText: 'Ver calendario →'
  },
  {
    id: 'notif-2026-12-18-dia14-v2',
    category: 'mejora',
    title: '¡Día 14 (Mystic Falls) mejorado: 7 Sellos, música y juegos! 🦇💍',
    message: 'Se añadió la barra de 7 sellos de progreso, arranque suave de Mystic Falls OST, Gala de Caroline con rachas y chispas, Bóveda de los Originales con notas musicales reales y mejor experiencia en celular.',
    link: 'dias/dia-14.html',
    linkText: 'Entrar a Mystic Falls →',
    highlightDay: '14'
  },
  {
    id: 'notif-2026-12-17-dia17',
    category: 'dia',
    title: '¡Operación Five-0: Honolulu en el Día 17! 🌺🚨',
    message: 'Especial de Hawaii Five-0 con Steve McGarrett: resuelve el Expediente del Zafiro, corona a tu Steve Supremo, supera la Sala de Interrogatorios, derrota a Wo Fat con el Camaro Turbo y forja tu Placa Five-0 en HD.',
    link: 'dias/dia-17.html',
    linkText: 'Entrar al Día 17 →',
    highlightDay: '17'
  },
  {
    id: 'notif-2026-12-18-thor-chibi',
    category: 'mejora',
    title: '¡Llegó Thor Chibi con 100 frases nuevas! ⚡🔨',
    message: 'Cuando el calendario esté en temática de Thor (o dentro del Día 16), toca varias veces la pantalla para invocar a Thor Chibi y descubrir sus 100 frases asgardianas hechas para ti.',
    link: 'index.html?calendario=1',
    linkText: 'Invocar a Thor →'
  },
  {
    id: 'notif-2026-12-18-nov30-santuario',
    category: 'mejora',
    title: '¡Nuevo Santuario del León Blanco en el 30 de Nov! 🦁✨',
    message: 'Arte renovado en el 30 de Nov: Mandala Mágico animado, 6 guardianes ilustrados en vivo (incluyendo tu León Blanco del Infinito), Carta Coleccionable en PNG, boleto troquelado con sellos y visor de fotos.',
    link: 'dias/nov-30.html',
    linkText: 'Ver Santuario →'
  },
  {
    id: 'notif-2026-12-18-nov29-v2',
    category: 'mejora',
    title: '¡29 de Nov mejorado: Modo Infinito y Tarjeta de Aura! 📡✨',
    message: 'Nuevas cartas en dos bloques, juego de señales con sonidos suaves, 3 dificultades + Modo Infinito (30s), Tarjeta de Aura descargable en PNG y foto ampliable en pantalla completa.',
    link: 'dias/nov-29.html',
    linkText: 'Entrar al 29 de Nov →'
  },
  {
    id: 'notif-2026-12-18-nov28-temas',
    category: 'mejora',
    title: '¡Tu temática ahora te acompaña en los días + 28 de Nov pulido! ⚡∞',
    message: 'El personaje que elijas en el inicio (Gojo o Thor) ahora se sincroniza al entrar a los sobres del calendario. Además, el 28 de Nov tiene visor de fotos en grande y ondas en vivo en el Mini Podcast.',
    link: 'dias/nov-28.html',
    linkText: 'Abrir 28 de Nov →'
  },
  {
    id: 'notif-2026-12-16-dia16',
    category: 'dia',
    title: '¡Tormenta sobre Asgard en el Día 16! ⚡🔨',
    message: 'Edición especial de Thor (Chris Hemsworth): levanta el Mjölnir, corona a tu Thor Supremo, forja el Stormbreaker, abre el Bifrost, derrota a Hela y descarga tu Certificado de Asgard en PNG.',
    link: 'dias/dia-16.html',
    linkText: 'Entrar al Día 16 →',
    highlightDay: '16'
  },
  {
    id: 'notif-2026-12-17-multiverso-temas',
    category: 'mejora',
    title: '¡Nuevo Multiverso de Temáticas en el Calendario! ⚡∞',
    message: 'Ahora el calendario cambia aleatoriamente entre Satoru Gojo y Thor (con su propia música, colores y partículas). Toca el personaje de arriba para cambiarlo cuando quieras.',
    link: 'index.html?calendario=1',
    linkText: 'Probar temáticas →'
  },
  {
    id: 'notif-2026-12-17-dia4-ig-v2',
    category: 'instagram',
    title: '¡Nuestro Instagram Privado mejorado en el Día 4! 📸✨',
    message: 'Ahora puedes entrar como Manu o Pedro (likes individuales y "Publicado por..."), la nota, ubicaciones y comentarios se sincronizan en vivo, y tiene doble toque ❤️, visor completo e historias pausables.',
    link: 'dias/dia-4.html',
    linkText: 'Abrir Instagram →',
    highlightDay: '4'
  },
  {
    id: 'notif-2026-12-17-dia10-hero',
    category: 'mejora',
    title: '¡Nightmare Hero y Boleto VIP en el Día 10! 🎸🔥',
    message: 'Se añadió el minijuego de guitarra de 4 cuerdas, ruleta con nombres y sonido, boleto VIP descargable en PNG, visualizador de espectro y reproductor compacto en celular.',
    link: 'dias/dia-10.html',
    linkText: 'Jugar Día 10 →',
    highlightDay: '10'
  },
  {
    id: 'notif-2026-12-17-dia13-gp-v2',
    category: 'mejora',
    title: '¡Gran Premio F1 renovado en el Día 13! 🏎️🔥',
    message: 'Transición cinemática de 5s con la foto de tu escudería, circuito nocturno con curvas, cámara dinámica siguiendo tu auto, mini-mapa, rebufo, zona DRS verde, Pit Stop interactivo de 1.9s y 3 dificultades.',
    link: 'dias/dia-13.html',
    linkText: 'Probar nuevo GP →',
    highlightDay: '13'
  },
  {
    id: 'notif-2026-12-14-dia14',
    category: 'dia',
    title: 'Crónicas de Mystic Falls en el Día 14 🧛‍♀️✨',
    message: 'Entra a la biblioteca Salvatore, juega las 7 actividades interactivas de The Vampire Diaries y sella tu página en el diario.',
    link: 'dias/dia-14.html',
    linkText: 'Explorar Día 14 →',
    highlightDay: '14'
  },
  {
    id: 'notif-2026-12-13-gojo-frases',
    category: 'mejora',
    title: '¡50 frases nuevas para Satoru Gojo! ∞✨',
    message: 'El Gojo escondido del calendario ahora tiene 100 frases distintas. Toca varias veces la pantalla para invocarlo y descubrir todas sus ocurrencias.',
    link: 'index.html?calendario=1',
    linkText: 'Probar en el calendario →'
  },
  {
    id: 'notif-2026-12-13-dia13',
    category: 'dia',
    title: '¡Lights out en el Día 13! Gran Premio F1 🏎️🏁',
    message: 'Elige entre los 22 pilotos y 11 escuderías, corre el Gran Premio del Infinito, mide tus reflejos en el semáforo FIA y sintoniza la radio de Max Verstappen.',
    link: 'dias/dia-13.html',
    linkText: 'Correr Día 13 →',
    highlightDay: '13'
  },
  {
    id: 'notif-2026-12-13-cuponera',
    category: 'mejora',
    title: 'Cuponera Oficial sincronizada y visor en el calendario 🎟️',
    message: 'Ya puedes consultar todos tus cupones raspados desde el botón "🎟️ Cuponera" en el calendario, volver a descargar tus tarjetas y descubrir cupones nuevos sin repeticiones.',
    action: 'openCoupons',
    linkText: 'Abrir Cuponera →'
  },
  {
    id: 'notif-2026-12-13-dia12-polygraph',
    category: 'mejora',
    title: 'Nueva actividad en el Día 12: Polígrafo Winchester 🕵️‍♂️',
    message: 'Se añadió el detector de verdad de los Hombres de Letras con medidor EMF y modo libre para poner a prueba cualquier excusa.',
    link: 'dias/dia-12.html',
    linkText: 'Probar polígrafo →',
    highlightDay: '12'
  },
  {
    id: 'notif-2026-12-13-dia12',
    category: 'dia',
    title: 'Nuevo laboratorio disponible en el Día 12 🧪',
    message: 'Ya puedes entrar al Día 12 y probar la Mesa de Destilación Sensorial con sonido ambiental en vivo.',
    link: 'dias/dia-12.html',
    linkText: 'Abrir Día 12 →',
    highlightDay: '12'
  },
  {
    id: 'notif-2026-12-12-dia10',
    category: 'mejora',
    title: 'Actividad mejorada en el Día 10 🎸',
    message: 'Se añadieron la pedalera de efectos en vivo, el constructor de setlist y la ruleta rockera al álbum.',
    link: 'dias/dia-10.html',
    linkText: 'Ver mejora →',
    highlightDay: '10'
  },
  {
    id: 'notif-2026-12-11-dia11',
    category: 'foto',
    title: 'Galería orbital y reactor en el Día 11 ∞',
    message: 'Se renovó el Día 11 con carrusel orbital 3D y el reactor Pulso del Infinito.',
    link: 'dias/dia-11.html',
    linkText: 'Explorar Día 11 →',
    highlightDay: '11'
  },
  {
    id: 'notif-2026-12-04-ig',
    category: 'instagram',
    title: 'Nuestro Instagram Privado está activo 📸',
    message: 'Recuerda que en el Día 4 tienes nuestro feed privado para ver fotos nuevas, dejar likes y comentar.',
    link: 'dias/dia-4.html',
    linkText: 'Ir al Instagram →',
    highlightDay: '4'
  }
];
