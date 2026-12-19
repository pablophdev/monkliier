/**
 * Contenido y enlaces editables de la landing.
 * Cambia aquí las URLs, los textos del ticker o las fotos.
 */
export const site = {
  name: 'MONKLIIER',
  handle: '@monkliier',
  kickUrl: 'https://kick.com/monkliier',
  instagramUrl: 'https://www.instagram.com/monkliier/',
  giraflow: {
    name: 'Giraflow',
    kickUrl: 'https://kick.com/giraflow',
    photo: '/fotos/giraflow-1.webp',
    photoAlt: '/fotos/giraflow-2.webp',
  },
  raelo: {
    name: 'Raelo 33',
    photo: '/fotos/raelo33.webp',
  },
  photos: {
    stream: '/fotos/monkliier-stream.webp',
    selfie: '/fotos/monkliier-selfie.webp',
    about: '/fotos/monkliier-moncler.webp',
  },
  nav: [
    { label: 'Inicio', href: '#inicio' },
    { label: 'Sobre mí', href: '#sobre-mi' },
    { label: 'El círculo', href: '#circulo' },
    { label: 'El directo', href: '#directo' },
  ],
} as const

export const marqueeItems = [
  'CHILENO EN EE. UU.',
  'EN VIVO POR KICK',
  'GIRAFLOW',
  'RAELO 33',
  'CAOS PREMIUM',
  'MONKLIIER',
  'CON ACENTO Y SIN FILTRO',
] as const
