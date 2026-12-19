export * from './types'
export { WORKS_UMUM } from './umum'
export { WORKS_GAME } from './game'

import { WORKS_GAME } from './game'
import { WORKS_UMUM } from './umum'
import type { Work } from './types'

/**
 * Gabungan kedua kategori. Diurutkan lagi berdasarkan id lama supaya urutan
 * kapsul, epOf, dan asumsi test tidak berubah saat input dipisah per kategori.
 */
export const WORKS: Work[] = [...WORKS_UMUM, ...WORKS_GAME].sort((a, b) => a.id - b.id)

/*
URL tangkapan layar asli (untuk ronde screenshot — simpan lokal ke public/,
JANGAN di-hotlink karena host asset lama milik pihak lain):
- Terminal Hacker : https://tr.rbxcdn.com/180DAY-670d033741a01b5ad07b1e8672be64ce/768/432/Image/Png/noFilter
- FloraID         : https://personal-portofolio-tan-ten.vercel.app/asset/floraid.png
- FSA Atom        : https://personal-portofolio-tan-ten.vercel.app/asset/fsa-atom.png
- The Flowers     : https://personal-portofolio-tan-ten.vercel.app/asset/TheFlowers.png
*/

/** Proyek unggulan: rak koleksi utama + pool kapsul gacha. */
export const FEATURED_WORKS = WORKS.filter((w) => w.featured)
