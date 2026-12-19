import type { Rarity, Work } from '../content/works'

export const WEIGHT: Record<Rarity, number> = { N: 50, R: 30, SR: 15, SSR: 5 }

export const RNAME: Record<Rarity, string> = {
  N: 'Biasa',
  R: 'Langka',
  SR: 'Super langka',
  SSR: 'Legenda',
}

/** Undian berbobot dari satu daftar. Murni; rand bisa disuntik untuk tes. */
export function draw<T extends { rarity: Rarity }>(list: T[], rand: () => number = Math.random): T {
  let n = rand() * list.reduce((s, w) => s + WEIGHT[w.rarity], 0)
  for (const w of list) {
    n -= WEIGHT[w.rarity]
    if (n <= 0) return w
  }
  return list[list.length - 1]
}

/**
 * Pilih kapsul: hanya dari yang belum dimiliki. Kalau koleksi sudah lengkap,
 * undian dari semua (hasilnya duplikat).
 */
export function selectWork(works: Work[], owned: readonly number[], rand = Math.random): Work {
  const pool = works.filter((w) => !owned.includes(w.id))
  const list = pool.length > 0 ? pool : works
  return draw(list, rand)
}
