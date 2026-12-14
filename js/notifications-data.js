// ================= LISTA DE NOVEDADES Y ACTUALIZACIONES =================
// Para avisar de algo nuevo, agrega un objeto al inicio de este arreglo con un "id" único.
// Categorías disponibles: 'instagram' | 'foto' | 'mejora' | 'dia'
// highlightDay (opcional): número del día en el calendario (ej. '4', '10', '12') para ponerle insignia "Nuevo".

window.CALENDAR_NOTIFICATIONS = [
  {
    id: 'notif-2026-12-13-gojo-frases',
    date: '13 Dic • Hoy',
    category: 'mejora',
    title: '¡50 frases nuevas para Satoru Gojo! ∞✨',
    message: 'El Gojo escondido del calendario ahora tiene 100 frases distintas. Toca varias veces la pantalla para invocarlo y descubrir todas sus ocurrencias.',
    link: 'index.html?calendario=1',
    linkText: 'Probar en el calendario →'
  },
  {
    id: 'notif-2026-12-13-dia13',
    date: '13 Dic • Hoy',
    category: 'dia',
    title: '¡Lights out en el Día 13! Gran Premio F1 🏎️🏁',
    message: 'Elige entre los 22 pilotos y 11 escuderías, corre el Gran Premio del Infinito, mide tus reflejos en el semáforo FIA y sintoniza la radio de Max Verstappen.',
    link: 'dias/dia-13.html',
    linkText: 'Correr Día 13 →',
    highlightDay: '13'
  },
  {
    id: 'notif-2026-12-13-cuponera',
    date: '13 Dic • Hoy',
    category: 'mejora',
    title: 'Cuponera Oficial sincronizada y visor en el calendario 🎟️',
    message: 'Ya puedes consultar todos tus cupones raspados desde el botón "🎟️ Cuponera" en el calendario, volver a descargar tus tarjetas y descubrir cupones nuevos sin repeticiones.',
    link: 'index.html?calendario=1',
    linkText: 'Ver en el calendario →'
  },
  {
    id: 'notif-2026-12-13-dia12-polygraph',
    date: '13 Dic • Hoy',
    category: 'mejora',
    title: 'Nueva actividad en el Día 12: Polígrafo Winchester 🕵️‍♂️',
    message: 'Se añadió el detector de verdad de los Hombres de Letras con medidor EMF y modo libre para poner a prueba cualquier excusa.',
    link: 'dias/dia-12.html',
    linkText: 'Probar polígrafo →',
    highlightDay: '12'
  },
  {
    id: 'notif-2026-12-13-dia12',
    date: '13 Dic • Hoy',
    category: 'dia',
    title: 'Nuevo laboratorio disponible en el Día 12 🧪',
    message: 'Ya puedes entrar al Día 12 y probar la Mesa de Destilación Sensorial con sonido ambiental en vivo.',
    link: 'dias/dia-12.html',
    linkText: 'Abrir Día 12 →',
    highlightDay: '12'
  },
  {
    id: 'notif-2026-12-12-dia10',
    date: '12 Dic',
    category: 'mejora',
    title: 'Actividad mejorada en el Día 10 🎸',
    message: 'Se añadieron la pedalera de efectos en vivo, el constructor de setlist y la ruleta rockera al álbum.',
    link: 'dias/dia-10.html',
    linkText: 'Ver mejora →',
    highlightDay: '10'
  },
  {
    id: 'notif-2026-12-11-dia11',
    date: '11 Dic',
    category: 'foto',
    title: 'Galería orbital y reactor en el Día 11 ∞',
    message: 'Se renovó el Día 11 con carrusel orbital 3D y el reactor Pulso del Infinito.',
    link: 'dias/dia-11.html',
    linkText: 'Explorar Día 11 →',
    highlightDay: '11'
  },
  {
    id: 'notif-2026-12-04-ig',
    date: '04 Dic',
    category: 'instagram',
    title: 'Nuestro Instagram Privado está activo 📸',
    message: 'Recuerda que en el Día 4 tienes nuestro feed privado para ver fotos nuevas, dejar likes y comentar.',
    link: 'dias/dia-4.html',
    linkText: 'Ir al Instagram →',
    highlightDay: '4'
  }
];