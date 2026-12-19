export interface Station {
  year: string
  kanji: string
  /** rotasi hanko dalam derajat */
  r: number
  /** warna kepala papan stasiun (nilai CSS var) */
  c: string
  name: string
  kana: string
  text: string
  tech: string[]
  /** id proyek di WORKS yang ditautkan ke rak koleksi */
  proj: number[]
}

export const STATIONS: Station[] = [
  {
    year: '2024',
    kanji: '初',
    r: -10,
    c: 'var(--yellow)',
    name: 'Otomasi pakan ikan IoT',
    kana: 'IoT 自動給餌',
    text: 'Pemberi pakan ikan otomatis dengan MQTT, sensor, dan penjadwalan. Dipantau real-time untuk riset akademik.',
    tech: ['MQTT', 'Sensor', 'Penjadwalan'],
    proj: [],
  },
  {
    year: '2025',
    kanji: '伸',
    r: 7,
    c: 'var(--pink)',
    name: 'Analisis AI dan web pertama',
    kana: 'AI 解析 · ウェブ',
    text: 'Analisis lari atlet dengan Python, lalu website pertama, termasuk proyek edukasi bunga matahari.',
    tech: ['Python', 'Analisis AI'],
    proj: [2],
  },
  {
    year: '2026',
    kanji: '遊',
    r: -6,
    c: 'var(--sky)',
    name: 'Game Roblox dan web interaktif',
    kana: 'ゲーム · 体験',
    text: 'Beberapa game Roblox dan website interaktif dengan UI futuristik, animasi, dan UX eksperimental.',
    tech: ['Luau', 'Roblox', 'Animasi'],
    proj: [5],
  },
]
