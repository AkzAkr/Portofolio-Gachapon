import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { prefersReduced } from '../lib/motion'
import { useUi } from '../store/ui'

/* Definisi band scrollbar kapsul: satu entri per band halaman utama.
   Warna lewat token; jp = label kanji di tooltip. */
interface BandDef {
  sel: string
  jp: string
  name: string
  c1: string
  c2: string
}

const BANDS: BandDef[] = [
  { sel: '#atas', jp: '先頭', name: 'Atas', c1: 'var(--yellow)', c2: 'var(--red)' },
  { sel: '#karya', jp: '図鑑', name: 'Karya', c1: 'var(--pink)', c2: 'var(--purple)' },
  { sel: '#profil', jp: '紹介', name: 'Profil', c1: 'var(--yellow)', c2: 'var(--orange)' },
  { sel: '#skill', jp: '技能', name: 'Skill', c1: 'var(--sky)', c2: 'var(--teal)' },
  { sel: '#jejak', jp: '経歴', name: 'Jejak', c1: 'var(--mint)', c2: 'var(--green)' },
  { sel: '#kontak', jp: '連絡', name: 'Kontak', c1: 'var(--red)', c2: 'var(--yellow)' },
  { sel: '#akhir', jp: '終', name: 'Akhir', c1: 'var(--navy)', c2: 'var(--red)' },
]

/* Halaman tanpa band utama (#/proyek): warna default senada koleksi */
const FALLBACK: BandDef = {
  sel: '',
  jp: '図鑑',
  name: 'Karya',
  c1: 'var(--pink)',
  c2: 'var(--purple)',
}

interface BandEl {
  def: BandDef
  el: Element
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export function Scrollbar() {
  const ready = useUi((s) => s.loaderDone)
  const boxRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)
  const capRef = useRef<HTMLDivElement>(null)
  const jpRef = useRef<HTMLElement>(null)
  const pctRef = useRef<HTMLSpanElement>(null)
  const [usable, setUsable] = useState(false)
  const [ticks, setTicks] = useState<number[]>([])

  const bandsRef = useRef<BandEl[]>([])
  const maxRef = useRef(0)
  const lastRef = useRef(0)
  const tickingRef = useRef(false)
  const draggingRef = useRef(false)
  const startYRef = useRef(0)
  const startScrollRef = useRef(0)
  const hideTRef = useRef(0)
  const tiltTRef = useRef(0)

  /* scrollbar bawaan disembunyikan sejak mount (mencegah kilat scrollbar
     bawaan saat loader), dikembalikan saat komponen unmount */
  useEffect(() => {
    document.documentElement.classList.add('has-sb')
    return () => document.documentElement.classList.remove('has-sb')
  }, [])

  const update = () => {
    tickingRef.current = false
    const track = trackRef.current
    const thumb = thumbRef.current
    const fill = fillRef.current
    if (!track || !thumb || !fill) return
    const max = maxRef.current
    if (max <= 4) return
    const y = Math.min(max, Math.max(0, window.scrollY))
    const p = y / max
    const trackH = track.clientHeight
    const thumbH = thumb.offsetHeight
    const travel = trackH - thumbH
    thumb.style.transform = `translateY(${p * travel}px)`
    fill.style.height = `${p * travel + thumbH / 2}px`
    const root = document.documentElement
    let cur: BandDef = bandsRef.current.length ? bandsRef.current[0].def : FALLBACK
    for (const b of bandsRef.current) {
      if (b.el.getBoundingClientRect().top <= window.innerHeight * 0.45) cur = b.def
    }
    /* mentok dasar halaman: tampilkan band terakhir */
    if (y >= max - 2 && bandsRef.current.length) cur = bandsRef.current[bandsRef.current.length - 1].def
    root.style.setProperty('--sb-c1', cur.c1)
    root.style.setProperty('--sb-c2', cur.c2)
    if (jpRef.current) jpRef.current.textContent = cur.jp
    if (pctRef.current) pctRef.current.textContent = `${Math.round(p * 100)}%`
    thumb.classList.add('show')
    window.clearTimeout(hideTRef.current)
    hideTRef.current = window.setTimeout(() => thumb.classList.remove('show'), 900)
    if (!prefersReduced() && !draggingRef.current && capRef.current) {
      const cap = capRef.current
      const tilt = Math.max(-16, Math.min(16, (y - lastRef.current) * 0.6))
      cap.style.transform = `rotate(${tilt}deg)`
      window.clearTimeout(tiltTRef.current)
      tiltTRef.current = window.setTimeout(() => {
        cap.style.transform = ''
      }, 140)
    }
    lastRef.current = y
  }

  const req = () => {
    if (tickingRef.current) return
    tickingRef.current = true
    requestAnimationFrame(update)
  }

  const measure = () => {
    const box = boxRef.current
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!box || !track || !thumb) return
    const max = document.documentElement.scrollHeight - window.innerHeight
    maxRef.current = max
    bandsRef.current = BANDS.flatMap((def) => {
      const el = document.querySelector(def.sel)
      return el ? [{ def, el }] : []
    })
    if (max > 4) {
      setUsable(true)
      const trackH = track.clientHeight
      const thumbH = thumb.offsetHeight
      const next: number[] = []
      for (const b of bandsRef.current.slice(1)) {
        const f = Math.min(1, Math.max(0, (b.el.getBoundingClientRect().top + window.scrollY) / max))
        next.push(thumbH / 2 + f * (trackH - thumbH))
      }
      setTicks(next)
    } else {
      setUsable(false)
      setTicks([])
    }
    update()
  }

  /* ukur + pasang listener setelah loader beres (halaman benar-benar aktif) */
  useEffect(() => {
    if (!ready) return
    measure()
    let ro: ResizeObserver | null = null
    if (window.ResizeObserver) {
      ro = new ResizeObserver(measure)
      ro.observe(document.body)
    }
    let fontsDone = false
    if (document.fonts) void document.fonts.ready.then(() => {
      if (!fontsDone) measure()
      fontsDone = true
    })
    window.addEventListener('scroll', req, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('scroll', req)
      window.removeEventListener('resize', measure)
      ro?.disconnect()
      window.clearTimeout(hideTRef.current)
      window.clearTimeout(tiltTRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  const onThumbDown = (e: RPointerEvent) => {
    draggingRef.current = true
    thumbRef.current?.classList.add('drag')
    thumbRef.current?.setPointerCapture(e.pointerId)
    startYRef.current = e.clientY
    startScrollRef.current = window.scrollY
    e.preventDefault()
  }

  const onThumbMove = (e: RPointerEvent) => {
    if (!draggingRef.current) return
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!track || !thumb) return
    const travel = track.clientHeight - thumb.offsetHeight
    if (travel <= 0) return
    window.scrollTo({
      top: startScrollRef.current + (e.clientY - startYRef.current) * (maxRef.current / travel),
      behavior: 'auto',
    })
  }

  const onStop = () => {
    draggingRef.current = false
    thumbRef.current?.classList.remove('drag')
  }

  const onTrackDown = (e: RPointerEvent) => {
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!track || !thumb) return
    const r = track.getBoundingClientRect()
    const f = (e.clientY - r.top - thumb.offsetHeight / 2) / (r.height - thumb.offsetHeight)
    window.scrollTo({
      top: clamp01(f) * maxRef.current,
      behavior: prefersReduced() ? 'auto' : 'smooth',
    })
  }

  return (
    <div id="csb" ref={boxRef} aria-hidden="true" hidden={!ready || !usable}>
      <div className="sb-track" ref={trackRef} onPointerDown={onTrackDown}>
        <div className="sb-fill" ref={fillRef} />
        {ticks.map((top, i) => (
          <i key={i} className="sb-tick" style={{ top }} />
        ))}
      </div>
      <div
        className="sb-thumb"
        ref={thumbRef}
        onPointerDown={onThumbDown}
        onPointerMove={onThumbMove}
        onPointerUp={onStop}
        onPointerCancel={onStop}
      >
        <div className="sb-cap" ref={capRef} />
        <div className="sb-tip">
          <b ref={jpRef}>先頭</b>
          <span ref={pctRef}>0%</span>
        </div>
      </div>
    </div>
  )
}
