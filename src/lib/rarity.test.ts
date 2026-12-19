import { describe, expect, it } from 'vitest'
import { WORKS, type Rarity } from '../content/works'
import { draw, selectWork, WEIGHT } from './rarity'

/** PRNG deterministik (mulberry32) supaya tes tidak flaky. */
function seeded(seed: number): () => number {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

describe('draw (undian berbobot)', () => {
  it('selalu mengembalikan anggota daftar', () => {
    const rand = seeded(1)
    for (let i = 0; i < 500; i++) {
      expect(WORKS).toContain(draw(WORKS, rand))
    }
  })

  it('mengikuti bobot N:50 R:30 SR:15 SSR:5 secara statistik', () => {
    const rand = seeded(42)
    const counts: Record<Rarity, number> = { N: 0, R: 0, SR: 0, SSR: 0 }
    const total = 20000
    for (let i = 0; i < total; i++) counts[draw(WORKS, rand).rarity]++
    // bobot per karya: N dan R masing-masing punya 2 karya
    const totalWeight = WORKS.reduce((s, w) => s + WEIGHT[w.rarity], 0)
    for (const r of ['N', 'R', 'SR', 'SSR'] as const) {
      const share = counts[r] / total
      const nOfR = WORKS.filter((w) => w.rarity === r).length
      const expected = (nOfR * WEIGHT[r]) / totalWeight
      // toleransi lebar agar tidak flaky, cukup untuk menangkap bobot yang salah
      expect(share).toBeGreaterThan(expected * 0.6)
      expect(share).toBeLessThan(expected * 1.5)
    }
  })

  it('SSR jauh lebih jarang daripada N', () => {
    const rand = seeded(7)
    let n = 0
    let ssr = 0
    for (let i = 0; i < 10000; i++) {
      const r = draw(WORKS, rand).rarity
      if (r === 'N') n++
      if (r === 'SSR') ssr++
    }
    expect(n).toBeGreaterThan(ssr * 3)
  })
})

describe('selectWork (tanpa duplikat sampai koleksi lengkap)', () => {
  it('hanya mengambil dari kapsul yang belum dimiliki', () => {
    // miliki semua kapsul kecuali yang terakhir; undian harus selalu mengembalikannya
    const owned = WORKS.filter((w) => w.id !== 9).map((w) => w.id)
    const rand = seeded(3)
    for (let i = 0; i < 200; i++) {
      const w = selectWork(WORKS, owned, rand)
      expect(w.id).toBe(9)
    }
  })

  it('tidak pernah mengembalikan kapsul yang sudah dimiliki', () => {
    const owned = [2, 4]
    const rand = seeded(11)
    for (let i = 0; i < 500; i++) {
      expect(owned).not.toContain(selectWork(WORKS, owned, rand).id)
    }
  })

  it('setelah koleksi lengkap, undian lanjut dari semua kapsul', () => {
    const all = WORKS.map((w) => w.id)
    const rand = seeded(5)
    const seen = new Set<number>()
    for (let i = 0; i < 500; i++) seen.add(selectWork(WORKS, all, rand).id)
    expect(seen.size).toBeGreaterThan(1)
    for (const id of seen) expect(all).toContain(id)
  })
})
