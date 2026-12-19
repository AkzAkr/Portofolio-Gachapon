import { prefersReduced } from './motion'

/** Kata SFX ala manga (ガチャッ!, ゴロン, キラーン…) — dekoratif, dilempar ke body. */
export function sfxWord(txt: string, el: Element | null, dx: number, dy: number, rot: number): void {
  if (prefersReduced() || !el) return
  const r = el.getBoundingClientRect()
  const n = document.createElement('div')
  n.className = 'sfx'
  n.setAttribute('aria-hidden', 'true')
  n.textContent = txt
  n.style.left = Math.max(80, Math.min(window.innerWidth - 80, r.left + r.width / 2 + dx)) + 'px'
  n.style.top = Math.max(50, Math.min(window.innerHeight - 50, r.top + r.height / 2 + dy)) + 'px'
  n.style.setProperty('--r', rot + 'deg')
  document.body.appendChild(n)
  window.setTimeout(() => n.remove(), 1000)
}
