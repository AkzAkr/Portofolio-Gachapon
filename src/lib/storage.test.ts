import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadOwned, saveOwned, STORAGE_KEY } from './storage'

afterEach(() => {
  vi.unstubAllGlobals()
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // abaikan
  }
})

describe('loadOwned', () => {
  it('membaca array id yang valid', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([1, 3]))
    expect(loadOwned([1, 2, 3])).toEqual([1, 3])
  })

  it('membuang id yang tidak dikenal', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([1, 99, 'x']))
    expect(loadOwned([1, 2, 3])).toEqual([1])
  })

  it('mengembalikan array kosong kalau data rusak', () => {
    localStorage.setItem(STORAGE_KEY, 'bukan json{')
    expect(loadOwned([1, 2, 3])).toEqual([])
  })

  it('mengembalikan array kosong kalau isinya bukan array', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ a: 1 }))
    expect(loadOwned([1, 2, 3])).toEqual([])
  })

  it('aman kalau localStorage diblokir (melempar error)', () => {
    const throwing = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
      removeItem: () => undefined,
    }
    vi.stubGlobal('localStorage', throwing)
    expect(loadOwned([1, 2, 3])).toEqual([])
    expect(() => saveOwned([1])).not.toThrow()
  })
})

describe('saveOwned', () => {
  it('menyimpan dan bisa dibaca lagi', () => {
    saveOwned([2, 3])
    expect(loadOwned([1, 2, 3])).toEqual([2, 3])
  })

  it('aman kalau penyimpanan penuh (melempar error)', () => {
    const throwing = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota')
      },
    }
    vi.stubGlobal('localStorage', throwing)
    expect(() => saveOwned([1, 2])).not.toThrow()
  })
})
