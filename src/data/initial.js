// Datos de ejemplo (modo local). Edítalos o bórralos desde la app.
// Cuando conectes Supabase, estas tablas empiezan vacías (puedes insertar estos ejemplos con seed.sql si quieres).

const t = (iso) => new Date(iso).toISOString()

export const INITIAL_DATA = {
  memories: [
    {
      id: 'm1',
      year: 2020,
      category: 'Fechas Especiales',
      title: 'Donde empezó todo (ejemplo)',
      note: 'Esto es un recuerdo de ejemplo. Toca "Subir recuerdo" para agregar el tuyo con foto y escribir aquí la anécdota del respaldo.',
      image_url: null,
      author: 'Sergio',
      created_at: t('2026-12-01T10:00:00-05:00'),
    },
    {
      id: 'm2',
      year: 2022,
      category: 'Viajes',
      title: 'Primer viaje (ejemplo)',
      note: 'Al reverso de cada foto va la historia: qué pasó, qué comimos, qué se nos perdió en el camino.',
      image_url: null,
      author: 'Laura',
      created_at: t('2026-12-01T10:05:00-05:00'),
    },
    {
      id: 'm3',
      year: 2024,
      category: 'Navidad',
      title: 'Una Navidad cualquiera (ejemplo)',
      note: 'Las fotos cotidianas también cuentan. A veces son las que más se extrañan.',
      image_url: null,
      author: 'Sergio',
      created_at: t('2026-12-01T10:10:00-05:00'),
    },
    {
      id: 'm4',
      year: 2026,
      category: 'Cotidiano',
      title: 'Domingo sin planes (ejemplo)',
      note: 'Reemplaza este recuerdo por uno real.',
      image_url: null,
      author: 'Laura',
      created_at: t('2026-12-01T10:15:00-05:00'),
    },
  ],

  videos: [
    {
      id: 'v1',
      title: 'Video del 5.º Aniversario',
      url: '',
      description: 'Ficha técnica: duración, música, edición y lugar de grabación. Edítala con el botón "Editar".',
      dedication: 'Dedicatoria: escribe aquí unas palabras para quien lo vea.',
      is_featured: true,
      author: 'Sergio',
      created_at: t('2026-12-01T09:00:00-05:00'),
    },
  ],

  letters: [
    {
      id: 'l1',
      kind: 'digital',
      title: 'Primera carta del buzón (ejemplo)',
      body: 'Este es el buzón digital. Escribe cuando quieras: una carta larga, tres líneas o un "gracias por hoy". Todo queda guardado con fecha y firma.',
      to_person: 'Laura',
      author: 'Sergio',
      created_at: t('2026-12-01T11:00:00-05:00'),
    },
    {
      id: 'l2',
      kind: 'capsule',
      title: 'Cápsula de ejemplo',
      body: 'Si estás leyendo esto, ya llegó la fecha. Esta es una carta de ejemplo de la cápsula del tiempo.',
      to_person: 'Sergio',
      author: 'Laura',
      open_at: t('2027-12-12T00:00:00-05:00'),
      created_at: t('2026-12-01T11:10:00-05:00'),
    },
  ],

  songs: [
    {
      id: 's1',
      title: 'Canción de ejemplo',
      artist: 'Artista',
      from_person: 'Sergio',
      to_person: 'Laura',
      story: 'Aquí va la historia de por qué esta canción nos recuerda a nosotros. Pega un link de Spotify al dedicar una nueva para ver el reproductor.',
      spotify_url: '',
      author: 'Sergio',
      created_at: t('2026-12-01T12:00:00-05:00'),
    },
  ],

  wishes: [
    { id: 'w1', kind: 'trip', title: 'Bogotá (ejemplo)', note: 'Un plan por vivir.', status: 'pending', author: 'Laura', created_at: t('2026-12-01T13:00:00-05:00') },
    { id: 'w2', kind: 'trip', title: 'Nuestro primer viaje (ejemplo)', note: 'Un lugar ya vivido, con fecha y foto opcional.', status: 'done', done_date: '2022-01-01', image_url: null, author: 'Sergio', created_at: t('2026-12-01T13:05:00-05:00') },
    { id: 'w3', kind: 'wish', title: 'Quiero que pasemos más tiempo sin celulares', note: '', status: 'pending', reactions: [], replies: [], author: 'Laura', created_at: t('2026-12-01T13:10:00-05:00') },
    { id: 'w4', kind: 'wish', title: 'Quiero que veamos una película este domingo', note: '', status: 'doing', reactions: [], replies: [], author: 'Sergio', created_at: t('2026-12-01T13:15:00-05:00') },
    { id: 'w5', kind: 'wish', title: 'Quiero que viajemos juntos a…', note: 'Completa esta frase con un destino.', status: 'pending', reactions: [], replies: [], author: 'Laura', created_at: t('2026-12-01T13:20:00-05:00') },
  ],

  trivia: [
    { id: 't1', question: '¿En qué año empezó nuestra historia?', options: ['2019', '2020', '2021', '2022'], answer: 1, hint: 'Pista: está en el subtítulo de la app.', author: 'Ejemplo', created_at: t('2026-12-01T14:00:00-05:00') },
    { id: 't2', question: '¿Cuántos años cumplimos juntos en 2026?', options: ['4', '5', '6', '7'], answer: 2, hint: '', author: 'Ejemplo', created_at: t('2026-12-01T14:01:00-05:00') },
    { id: 't3', question: '¿Cuál es el plan perfecto de domingo? (edítame con la respuesta real)', options: ['Película y manta', 'Salir a caminar', 'Cocinar juntos', 'No hacer nada'], answer: 0, hint: '', author: 'Ejemplo', created_at: t('2026-12-01T14:02:00-05:00') },
    { id: 't4', question: '¿Quién dijo "te quiero" primero? (edítame con la respuesta real)', options: ['Sergio', 'Laura', 'Al mismo tiempo', 'Nadie se acuerda'], answer: 3, hint: '', author: 'Ejemplo', created_at: t('2026-12-01T14:03:00-05:00') },
    { id: 't5', question: '¿Qué comida pediríamos sin pensarlo? (edítame con la respuesta real)', options: ['Pizza', 'Sushi', 'Hamburguesas', 'Algo con queso'], answer: 3, hint: '', author: 'Ejemplo', created_at: t('2026-12-01T14:04:00-05:00') },
  ],
}
