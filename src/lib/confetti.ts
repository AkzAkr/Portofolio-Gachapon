import type { CSSProperties } from 'react'
import type { Work } from '../content/works'

export interface ConfettiPiece {
  left: string
  background: string
  x: string
  d: string
  dl: string
}

export function makeConfetti(rarity: Work['rarity']): ConfettiPiece[] {
  const isSSR = rarity === 'SSR'
  const cols = isSSR
    ? ['#FFD426', '#FF9F3D', '#FFF8E6', '#E5382C', '#2BB3AE']
    : ['#6D4FB3', '#2BB3AE', '#FFF8E6', '#FFD426']
  const n = isSSR ? 60 : 32
  return Array.from({ length: n }, (_, i) => ({
    left: `${(Math.random() * 100).toFixed(1)}%`,
    background: cols[i % cols.length],
    x: `${Math.round(Math.random() * 160 - 80)}px`,
    d: `${(2.2 + Math.random() * 2).toFixed(2)}s`,
    dl: `${(Math.random() * 0.6).toFixed(2)}s`,
  }))
}

/** Konfeti untuk perayaan koleksi lengkap: warna kapsul campuran. */
export function makePartyConfetti(): ConfettiPiece[] {
  const cols = ['#FFD426', '#E5382C', '#2BB3AE', '#6D4FB3', '#35A05F', '#FF8FB1', '#FFF8E6']
  return Array.from({ length: 70 }, (_, i) => ({
    left: `${(Math.random() * 100).toFixed(1)}%`,
    background: cols[i % cols.length],
    x: `${Math.round(Math.random() * 200 - 100)}px`,
    d: `${(2.4 + Math.random() * 2).toFixed(2)}s`,
    dl: `${(Math.random() * 0.8).toFixed(2)}s`,
  }))
}

/** Tampilkan konfeti sekali di body, lalu buang. Pemanggil yang cek reduced-motion. */
export function burstConfetti(pieces: ConfettiPiece[], ttlMs = 3400): void {
  const box = document.createElement('div')
  box.className = 'confetti'
  box.setAttribute('aria-hidden', 'true')
  box.dataset.party = '1'
  for (const c of pieces) {
    const i = document.createElement('i')
    i.style.left = c.left
    i.style.background = c.background
    i.style.setProperty('--x', c.x)
    i.style.setProperty('--d', c.d)
    i.style.setProperty('--dl', c.dl)
    box.appendChild(i)
  }
  document.body.appendChild(box)
  window.setTimeout(() => box.remove(), ttlMs)
}

export function confettiStyle(c: ConfettiPiece): CSSProperties {
  return { left: c.left, background: c.background, '--x': c.x, '--d': c.d, '--dl': c.dl } as CSSProperties
}
