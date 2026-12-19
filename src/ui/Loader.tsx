import { useEffect, useRef, useState } from 'react'
import { audio } from '../lib/audio'
import { prefersReduced } from '../lib/motion'
import { useUi } from '../store/ui'

const KEY = 'loader-done-v1'

/* jembatan agar tombol Lewati bisa memanggil finish() yang hidup di dalam effect */
const finishRef = { current: null as ((fast: boolean) => void) | null }

function PoleSvg() {
  return (
    <svg viewBox="0 0 120 360" focusable="false">
      <rect x="40" y="348" width="40" height="12" rx="3" fill="#1B2559" />
      <rect x="52" y="120" width="16" height="230" fill="#FFD426" />
      <g fill="#1B2559">
        <rect x="52" y="200" width="16" height="28" />
        <rect x="52" y="256" width="16" height="28" />
        <rect x="52" y="312" width="16" height="28" />
      </g>
      <rect x="52" y="120" width="16" height="230" fill="none" stroke="#1B2559" strokeWidth="3" />
      <g transform="translate(60 30)">
        <rect x="-44" y="-8" width="88" height="16" rx="3" fill="#FFF8E6" stroke="#1B2559" strokeWidth="3" transform="rotate(32)" />
        <rect x="-44" y="-8" width="88" height="16" rx="3" fill="#FFF8E6" stroke="#1B2559" strokeWidth="3" transform="rotate(-32)" />
      </g>
      <rect x="14" y="64" width="92" height="60" rx="12" fill="#FFF8E6" stroke="#1B2559" strokeWidth="4" />
      <circle className="lamp a" cx="40" cy="94" r="17" stroke="#1B2559" strokeWidth="3" />
      <circle className="lamp b" cx="80" cy="94" r="17" stroke="#1B2559" strokeWidth="3" />
      <circle cx="60" cy="150" r="9" fill="#1B2559" />
    </svg>
  )
}

export function Loader() {
  const [done, setDone] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) === '1'
    } catch {
      return false
    }
  })
  const [soundOn, setSoundOn] = useState(false)
  const loaderRef = useRef<HTMLDivElement>(null)
  const numRef = useRef<HTMLSpanElement>(null)
  const ledRef = useRef<HTMLDivElement>(null)
  const metaRef = useRef<HTMLSpanElement>(null)
  const trainRef = useRef<HTMLDivElement>(null)
  const edgeRef = useRef<HTMLDivElement>(null)
  const sfxRef = useRef<HTMLSpanElement>(null)
  const soundRef = useRef(false)

  /* selesai loader = mulai animasi masuk hero (bagian lain membaca flag/atribut ini) */
  useEffect(() => {
    if (!done) return
    document.documentElement.dataset.loaderDone = '1'
    useUi.getState().setLoaderDone()
  }, [done])

  useEffect(() => {
    if (done) return
    const loader = loaderRef.current
    if (!loader) return
    const RM = prefersReduced()
    const timers: number[] = []
    let raf = 0
    let raf2 = 0
    let ring = 0
    let anim: Animation | null = null
    let finished = false
    let fontsReady = false

    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))
    const on = (c: string) => loader.classList.add(c)
    const setLed = (p: number) => {
      const n = Math.round(p * 100)
      if (numRef.current) numRef.current.textContent = n + '%'
      ledRef.current?.setAttribute('aria-valuenow', String(n))
    }
    const stopAll = () => {
      timers.forEach(clearTimeout)
      timers.length = 0
      cancelAnimationFrame(raf)
      cancelAnimationFrame(raf2)
      clearInterval(ring)
    }

    /* kereta menyapu loader: tepi kanan mengikuti ekor kereta, hero muncul di belakangnya */
    const wipe = () => {
      if (!trainRef.current) return
      const r = trainRef.current.getBoundingClientRect().right
      loader.style.clipPath = `inset(0 ${Math.max(0, window.innerWidth - r)}px 0 0)`
      if (edgeRef.current) edgeRef.current.style.transform = `translateX(${r - 8}px)`
      if (r > 0 && !finished) raf2 = requestAnimationFrame(wipe)
    }

    const finish = (fast: boolean) => {
      if (finished) return
      finished = true
      stopAll()
      anim?.cancel()
      try {
        sessionStorage.setItem(KEY, '1')
      } catch {
        /* storage gagal: loader tetap berakhir */
      }
      if (edgeRef.current) edgeRef.current.hidden = true
      document.documentElement.style.overflow = ''
      if (fast || RM) {
        on('is-fade')
        later(() => setDone(true), 400)
      } else {
        setDone(true)
      }
    }
    finishRef.current = finish

    const startTrain = () => {
      on('is-train')
      if (edgeRef.current) edgeRef.current.hidden = false
      const sf = sfxRef.current
      if (sf) {
        sf.classList.remove('on')
        void sf.offsetWidth
        sf.classList.add('on')
      }
      if (soundRef.current) {
        audio.horn()
        audio.rumble()
      }
      const train = trainRef.current
      if (train) {
        const dist = window.innerWidth + train.offsetWidth + 24
        anim = train.animate(
          [{ transform: 'translateX(0)' }, { transform: `translateX(${-dist}px)` }],
          { duration: 2800, easing: 'cubic-bezier(.3,0,.7,1)', fill: 'forwards' },
        )
        anim.onfinish = () => finish(false)
      }
      raf2 = requestAnimationFrame(wipe)
      later(() => loader.classList.remove('is-down'), 1700)
    }

    /* lock scroll selama loader tampil */
    document.documentElement.style.overflow = 'hidden'

    /* progres */
    later(() => {
      const t0 = performance.now()
      const DUR = RM ? 600 : 2200
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / DUR)
        const shown = fontsReady ? p : Math.min(p, 0.9)
        setLed(shown)
        if (shown >= 1) {
          if (metaRef.current) metaRef.current.textContent = 'Siap!'
          later(RM ? () => finish(false) : startTrain, RM ? 200 : 450)
          return
        }
        raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, RM ? 0 : 200)

    /* font siap = progres boleh melewati 90% */
    const fontsDone = () => {
      fontsReady = true
    }
    if (document.fonts) void document.fonts.ready.then(fontsDone)
    else fontsDone()
    later(fontsDone, 3500)

    if (!RM) {
      later(() => {
        on('is-ring')
        if (soundRef.current) audio.kan()
        ring = window.setInterval(() => {
          if (soundRef.current) audio.kan()
        }, 400)
      }, 120)
      later(() => on('is-down'), 350)
    }

    return () => {
      finished = true
      finishRef.current = null
      stopAll()
      anim?.cancel()
      document.documentElement.style.overflow = ''
    }
  }, [done])

  const toggleSound = () => {
    soundRef.current = !soundRef.current
    if (soundRef.current) {
      audio.enabled = true
      audio.kan()
    }
    setSoundOn(soundRef.current)
  }

  if (done) return null

  return (
    <>
      <div id="loader" ref={loaderRef} role="status" aria-live="polite" aria-label="Memuat portofolio">
        <div className="loader-bar">
          <button className="btn btn-sub" type="button" aria-pressed={soundOn} onClick={toggleSound}>
            Suara: {soundOn ? 'nyala' : 'mati'}
          </button>
          <button className="btn btn-main" type="button" onClick={() => {
              finishRef.current?.(true)
            }}
          >
            Lewati
          </button>
        </div>

        <div className="ld-led" ref={ledRef} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} aria-label="Progres memuat">
          <small>読み込み中</small>
          <div className="digits">
            <span className="ghost" aria-hidden="true">
              888%
            </span>
            <span ref={numRef}>0%</span>
          </div>
          <span className="meta" ref={metaRef}>
            Memuat…
          </span>
        </div>

        <div className="ld-track" aria-hidden="true" />
        <div className="ld-train" ref={trainRef} aria-hidden="true">
          <div className="car">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="car">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="car">
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>

        <div className="pole l" aria-hidden="true">
          <PoleSvg />
          <div className="arm" />
        </div>
        <div className="pole r" aria-hidden="true">
          <PoleSvg />
          <div className="arm" />
        </div>
        <span className="kan l" aria-hidden="true">
          カン
        </span>
        <span className="kan r" aria-hidden="true">
          カン
        </span>
        <span className="sfx-train" ref={sfxRef} aria-hidden="true">
          ガタンゴトン!
        </span>

        <div className="pave" />
        <span className="vh">Halaman sedang dimuat.</span>
      </div>
      <div id="ldEdge" className="ld-edge" ref={edgeRef} hidden aria-hidden="true" />
    </>
  )
}
