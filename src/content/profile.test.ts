import { describe, expect, it } from 'vitest'
import { LINKS, MAIL } from './profile'

/* Guard konten: setiap entri LINKS harus lengkap supaya tiket transit
   dan tag kontak tercetak benar tanpa menyentuh kode. */

type LinkKey = keyof typeof LINKS
const keys = Object.keys(LINKS) as LinkKey[]

describe('LINKS (tujuan tiket kontak)', () => {
  it('ada minimal tiga tujuan', () => {
    expect(keys.length).toBeGreaterThanOrEqual(3)
  })

  it.each(keys.map((k) => [k] as const))('entri %s lengkap & valid', (k) => {
    const l = LINKS[k]
    expect(l.label.trim()).toBeTruthy()
    expect(l.href).toMatch(/^https:\/\//)
    expect(l.text.trim()).toBeTruthy()
    expect(l.to.trim()).toBeTruthy()
    expect(l.to).toBe(l.to.toUpperCase())
    expect(l.kelas.trim()).toBeTruthy()
    expect(l.fare.trim()).toBeTruthy()
    expect(l.c).toMatch(/^[a-z]+$/)
  })

  it('kunci tujuan unik', () => {
    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe('MAIL', () => {
  it('format alamat valid', () => {
    expect(MAIL).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/)
  })
})
