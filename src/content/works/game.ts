import { defineWorks } from './types'

/** Proyek game: Roblox/Luau. Nomor dimulai lagi dari 001. */
export const WORKS_GAME = defineWorks('game', [
  {
    id: 5,
    rarity: 'SR',
    featured: true,
    kanji: '端',
    c: ['#E5382C', '#1B2559'],
    status: 'Published',
    mock: 'term',
    img: '/works/Game/Terminal-Hacker.webp',
    title: 'Terminal Hacker',
    cat: 'Game simulasi keamanan siber',
    desc: 'Simulasi keamanan siber di Roblox dengan interaksi gaya terminal dan sistem modular, terinspirasi pengintaian, eskalasi hak akses, enkripsi, dan analisis kerentanan.',
    tags: ['Luau', 'DataStore', 'ModuleScript', 'GUI System', 'OOP'],
    link: 'https://www.roblox.com/id/games/105731922583962/Terminal-Hacker',
  },
  {
    id: 6,
    rarity: 'N',
    featured: true,
    kanji: '打',
    c: ['#2BB3AE', '#FFD426'],
    status: 'Beta',
    mock: 'typing',
    img: '/works/Game/Test-Typing.webp',
    title: 'Test Typing',
    cat: 'Prototipe game mengetik',
    desc: 'Prototipe game mengetik di Roblox yang berfokus pada alur mengetik, umpan balik sistem, dan pemolesan mekanik.',
    tags: ['Luau', 'Roblox Studio'],
    link: '',
  },
  {
    id: 11,
    rarity: 'SSR',
    featured: true,
    kanji: '声',
    c: ['#2BB3AE', '#FFD426'],
    status: 'Beta',
    mock: 'typing',
    img: '/works/Game/Tropical-Voice.webp',
    title: 'Tropical Voice',
    cat: 'Social Hangout Game (Roblox)',
    desc: 'Ruang nongkrong virtual di Roblox untuk berkomunikasi bebas antar pemain dengan latar dunia low-poly tropis. Bertanggung jawab penuh atas pengembangan sistem gameplay (Luau) serta desain UI bergaya pixel.',
    tags: ['Luau', 'Roblox Studio', 'UI Design', 'Pixel Art'],
    link: 'https://www.roblox.com/id/games/97223696220300/Tropical-Voice',
  },
  {
    id: 12,
    rarity: 'R',
    featured: true,
    kanji: '家', // Kanji untuk "Rumah"
    c: ['#FF8C42', '#4ECDC4'], // Sesuaikan palet warna kapsulnya
    status: 'Live', // Ganti 'Beta' jika masih tahap pengujian
    mock: 'typing',
    img: '/works/Game/Rumah-Kita.webp', // Ganti dengan path gambar yang sesuai
    title: 'Rumah Kita',
    cat: 'Game Sosial & Virtual Hangout',
    desc: 'Game hangout multi-platform di Roblox (PC, Mobile, Konsol, VR). Saya menangani pemrograman sistem utama menggunakan Luau, mencakup mekanik memancing, sistem peliharaan, pemutar musik, animasi emote, hingga fitur panggung interaktif.',
    tags: ['Luau', 'Roblox Studio', 'Game Systems'],
    link: '',
  },
  {
    id: 13,
    rarity: 'R',
    featured: true,
    kanji: '森', // Kanji untuk "Rumah"
    c: ['#42ffc0', '#52bed1'], // Sesuaikan palet warna kapsulnya
    status: 'Live', // Ganti 'Beta' jika masih tahap pengujian
    mock: 'typing',
    img: '/works/Game/Forest-Chat.webp', // Ganti dengan path gambar yang sesuai
    title: 'Forest Voice Chat',
    cat: 'Game Sosial & Virtual Hangout',
    desc: 'Game hangout multi-platform di Roblox (PC, Mobile, Konsol, VR). Saya menangani pemrograman sistem utama menggunakan Luau, mencakup mekanik memancing, sistem peliharaan, pemutar musik, animasi emote, hingga fitur panggung interaktif.',
    tags: ['Luau', 'Roblox Studio', 'Game Systems'],
    link: '',
  },
])
