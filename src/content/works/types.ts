export type Rarity = 'N' | 'R' | 'SR' | 'SSR'
export type WorkGroup = 'umum' | 'game'

export interface Work {
  /** ID unik global. Jangan diubah: dipakai localStorage gacha dan tautan Jejak. */
  id: number
  /** Nomor tampilan. Diulang per kategori: Umum 001..., Game 001... */
  no: string
  /** Diisi otomatis oleh defineWorks dari file kategori. */
  group: WorkGroup
  rarity: Rarity
  featured: boolean // unggulan: tampil di rak koleksi utama & jadi kapsul gacha
  kanji: string // satu karakter untuk stiker
  c: [string, string] // pasangan warna kapsul
  status: string // 'Deployed' | 'Published' | 'Beta' | ...
  mock: string // kunci gambar pratinjau ilustrasi (mockup) kalau img kosong
  img: string // path tangkapan layar; '' = pakai pratinjau ilustrasi
  title: string
  cat: string
  desc: string
  tags: string[]
  link: string // tautan demo; '' = tidak ada tombol
}

/** Entri yang ditulis di file kategori: group dan no tidak perlu diisi manual. */
export type WorkInput = Omit<Work, 'group' | 'no'>

export const WORK_GROUPS = ['umum', 'game'] as const satisfies readonly WorkGroup[]

export const WORK_META = {
  umum: { jp: '一般', label: 'Umum', sub: 'Web dan aplikasi' },
  game: { jp: 'ゲーム', label: 'Game dev', sub: 'Roblox' },
} as const satisfies Record<WorkGroup, { jp: string; label: string; sub: string }>

/** Menambahkan group dan nomor urut per kategori ke setiap entri. */
export function defineWorks(group: WorkGroup, items: WorkInput[]): Work[] {
  return items.map((item, i) => ({
    ...item,
    group,
    no: String(i + 1).padStart(3, '0'),
  }))
}

const KJ = ['一', '二', '三', '四', '五', '六', '七', '八', '九']

/** Nomor episode ala anime: 第一話, dst. Mengikuti nomor per kategori. */
export function epOf(w: Work): string {
  const n = Number(w.no)
  return '第' + (KJ[n - 1] ?? n) + '話'
}
