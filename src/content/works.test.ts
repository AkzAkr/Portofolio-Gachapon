import { describe, expect, it } from 'vitest'
import {
  FEATURED_WORKS,
  WORKS,
  WORKS_GAME,
  WORKS_UMUM,
  WORK_GROUPS,
  WORK_META,
  epOf,
} from './works'

describe('konten works terpisah per kategori', () => {
  it('mengisi group otomatis dan menomori ulang tiap kategori', () => {
    expect(WORKS_UMUM.map((w) => [w.group, w.no])).toEqual([
      ['umum', '001'],
      ['umum', '002'],
      ['umum', '003'],
      ['umum', '004'],
      ['umum', '005'],
      ['umum', '006'],
      ['umum', '007'],
      ['umum', '008'],
    ])
    expect(WORKS_GAME.map((w) => [w.group, w.no])).toEqual([
      ['game', '001'],
      ['game', '002'],
    ])
  })

  it('menggabungkan dengan id lama tetap unik dan urut', () => {
    expect(WORKS.map((w) => w.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(new Set(WORKS.map((w) => w.id)).size).toBe(WORKS.length)
    expect(FEATURED_WORKS).toHaveLength(9)
  })

  it('proyek baru masuk katalog saja dan tautan Test Typing terisi', () => {
    const locales = WORKS.find((w) => w.id === 10)!
    expect(locales.title).toBe('Locales Pro')
    expect(locales.featured).toBe(false)
    expect(FEATURED_WORKS.map((w) => w.id)).not.toContain(10)
    expect(WORKS.find((w) => w.id === 6)!.link).toContain('roblox.com')
  })

  it('nomor sama lintas kategori tidak bentrok karena id berbeda', () => {
    expect(WORKS_UMUM[0].no).toBe(WORKS_GAME[0].no)
    expect(WORKS_UMUM[0].id).not.toBe(WORKS_GAME[0].id)
  })

  it('epOf mengikuti nomor per kategori', () => {
    expect(epOf(WORKS_GAME[0])).toBe('第一話')
    expect(epOf(WORKS.find((w) => w.id === 7)!)).toBe('第五話')
  })

  it('metadata kategori tersedia untuk UI', () => {
    expect(WORK_GROUPS).toEqual(['umum', 'game'])
    expect(WORK_META.game.label).toBe('Game dev')
  })
})
