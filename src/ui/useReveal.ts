import { useEffect, type RefObject } from 'react'
import { prefersReduced } from '../lib/motion'
import { useUi } from '../store/ui'

/**
 * Scroll-reveal: elemen ber-atribut data-rv di dalam ref disembunyikan lalu
 * dimunculkan (class .rin) saat masuk viewport, dengan stagger via --i.
 * Varian arah lewat nilai atribut: "" naik, "l" dari kiri, "d" turun,
 * "u" naik jauh, "stamp" cap hanko.
 * Tanpa JS / reduced-motion: elemen tetap terlihat (class tidak dipasang).
 * Setelah animasi selesai, class dibersihkan agar hover transform tidak bentrok.
 * Observasi dimulai setelah loader selesai (flag loaderDone) agar animasi
 * masuk berjalan setelah loader tampil, bukan di baliknya. Class .rv tetap
 * dipasang saat mount supaya tidak ada kedipan saat flag berbalik.
 */
export function useReveal(ref: RefObject<HTMLElement | null>) {
  const ready = useUi((s) => s.loaderDone)
  useEffect(() => {
    const root = ref.current
    if (!root || !('IntersectionObserver' in window) || prefersReduced()) return
    const els = [...root.querySelectorAll<HTMLElement>('[data-rv]')].filter(
      (el) => !el.classList.contains('rved'),
    )
    if (!els.length) return
    els.forEach((el, i) => {
      if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', String(Math.min(i, 8)))
      el.classList.add('rv')
    })
    if (!ready) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          io.unobserve(el)
          el.classList.add('rin')
          el.addEventListener(
            'animationend',
            (ev) => {
              if (ev.target !== el || !ev.animationName.startsWith('rvin')) return
              el.classList.remove('rv', 'rin')
              el.classList.add('rved')
            },
            true,
          )
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  })
}
