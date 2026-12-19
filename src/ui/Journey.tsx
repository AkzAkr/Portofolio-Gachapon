import { useEffect, useRef, type CSSProperties } from 'react'
import { WORKS } from '../content/works'
import { STATIONS } from '../content/journey'
import { audio } from '../lib/audio'
import { prefersReduced, sleep } from '../lib/motion'
import { useSheet } from '../store/sheet'
import { useGacha } from '../store/gacha'
import { useReveal } from './useReveal'

const LAST = STATIONS.length - 1
const codeOf = (i: number) => 'JL' + String(i + 1).padStart(2, '0')

function TrainSvg() {
  return (
    <svg viewBox="0 0 132 34" focusable="false">
      <g stroke="#1B2559" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M40 17H44M82 17H86" fill="none" />
        <rect x="2" y="3" width="38" height="28" rx="6" fill="#FFF8E6" />
        <rect x="44" y="3" width="38" height="28" rx="6" fill="#FFF8E6" />
        <path d="M86 9Q86 3 92 3H112Q128 3 130 17V25Q130 31 124 31H92Q86 31 86 25Z" fill="#FFD426" />
      </g>
      <g fill="#E5382C">
        <rect x="5" y="23" width="32" height="5" rx="2" />
        <rect x="47" y="23" width="32" height="5" rx="2" />
        <rect x="89" y="23" width="32" height="5" rx="2" />
      </g>
      <g fill="#CDEBF3" stroke="#1B2559" strokeWidth="2" strokeLinejoin="round">
        <rect x="7" y="8" width="11" height="10" rx="2" />
        <rect x="23" y="8" width="11" height="10" rx="2" />
        <rect x="49" y="8" width="11" height="10" rx="2" />
        <rect x="65" y="8" width="11" height="10" rx="2" />
        <path d="M93 8H108Q118 8 121 17H93Z" />
      </g>
      <circle cx="126" cy="22" r="2" fill="#FFF8E6" />
    </svg>
  )
}

export function Journey() {
  const secRef = useRef<HTMLElement>(null)
  useReveal(secRef)
  const railRef = useRef<HTMLDivElement>(null)
  const trainRef = useRef<HTMLDivElement>(null)
  const klineRef = useRef<HTMLOListElement>(null)
  const rideRef = useRef<HTMLButtonElement>(null)
  const ledK1 = useRef<HTMLSpanElement>(null)
  const ledC1 = useRef<HTMLElement>(null)
  const ledN1 = useRef<HTMLSpanElement>(null)
  const ledC2 = useRef<HTMLElement>(null)
  const ledN2 = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const rail = railRef.current
    const train = trainRef.current
    const root = klineRef.current
    const rideBtn = rideRef.current
    if (!rail || !train || !root || !rideBtn) return
    const railEl: HTMLDivElement = rail
    const trainEl: HTMLDivElement = train
    const rootEl: HTMLOListElement = root
    const rideEl: HTMLButtonElement = rideBtn

    const dots = [...rootEl.querySelectorAll<HTMLButtonElement>('.stn-dot')]
    const stns = [...rootEl.querySelectorAll<HTMLLIElement>('.stn')]
    const hks = [...rootEl.querySelectorAll<HTMLElement>('.hk')]
    const vq = window.matchMedia('(max-width:780px)')
    const reduce = prefersReduced()
    let idx = 0
    let riding = false

    /* posisi kereta: di peron sebelah kanan (desktop) atau di bawah (HP) titik stasiun */
    const tf = (i: number) => {
      const lr = railEl.getBoundingClientRect()
      const d = dots[i].getBoundingClientRect()
      if (vq.matches) {
        return `translate(${d.left + d.width / 2 - lr.left + 17}px, ${d.bottom - lr.top + 10}px) rotate(90deg)`
      }
      return `translate(${d.right - lr.left + 10}px, ${d.top + d.height / 2 - lr.top - 17}px)`
    }

    const place = (i: number, anim: boolean) => {
      trainEl.style.transition = anim && !reduce ? 'transform 1.6s cubic-bezier(.55,0,.25,1)' : 'none'
      trainEl.style.transform = tf(i)
      idx = i
    }

    const put = (el: HTMLElement | null, v: string) => {
      if (el) el.textContent = v
    }

    const led = (i: number, dep: boolean) => {
      put(ledK1.current, dep ? '発車' : 'ただいま')
      put(ledC1.current, codeOf(i))
      put(ledN1.current, dep ? `Berangkat dari ${STATIONS[i].name}` : STATIONS[i].name)
      if (i < LAST) {
        put(ledC2.current, codeOf(i + 1))
        put(ledN2.current, STATIONS[i + 1].name)
      } else {
        put(ledC2.current, '終点')
        put(ledN2.current, 'Kontak, tiket ada di stasiun ini')
      }
    }

    const markOn = (i: number) => stns.forEach((s, k) => s.classList.toggle('on', k === i))

    const stamp = (i: number) => {
      const el = hks[i]
      if (!el) return
      el.classList.remove('stamp')
      void el.offsetWidth
      el.classList.add('stamp')
    }

    const label = () => {
      rideEl.textContent = idx === LAST ? 'もう一度 ▶ Naik lagi' : '発車 ▶ Naik kereta'
    }

    const arrive = (i: number, quiet: boolean) => {
      trainEl.classList.remove('go')
      markOn(i)
      stamp(i)
      led(i, false)
      label()
      if (!quiet) audio.stationChime()
      if (i === LAST && !reduce) {
        const nx = document.querySelector('.next')
        if (nx) {
          nx.classList.add('hit')
          window.setTimeout(() => nx.classList.remove('hit'), 1700)
        }
      }
    }

    async function hop(i: number, quiet: boolean) {
      led(idx, true)
      markOn(-1)
      trainEl.classList.add('go')
      if (!quiet) audio.bell()
      await sleep(quiet ? 300 : 650)
      place(i, true)
      await sleep(1700)
      arrive(i, quiet)
      await sleep(quiet ? 500 : 900)
    }

    async function rideTo(t: number, quiet: boolean, fromStart: boolean) {
      if (riding) return
      riding = true
      rideEl.disabled = true
      try {
        if (fromStart || t < idx) {
          place(0, false)
          led(0, false)
          markOn(0)
          label()
          await sleep(250)
        }
        if (t === idx) {
          stamp(idx)
          return
        }
        for (let i = idx + 1; i <= t; i++) await hop(i, quiet)
      } finally {
        riding = false
        rideEl.disabled = false
        label()
      }
    }

    place(0, false)
    led(0, false)
    markOn(0)
    label()

    /* garis rel "menggambar diri" saat jalur pertama kali masuk viewport */
    let lineIo: IntersectionObserver | undefined
    if (!reduce && 'IntersectionObserver' in window) {
      rootEl.classList.add('rv-line')
      lineIo = new IntersectionObserver(
        (es) => {
          if (es.some((e) => e.isIntersecting)) {
            lineIo?.disconnect()
            rootEl.classList.add('railin')
          }
        },
        { threshold: 0.12 },
      )
      lineIo.observe(railEl)
    }

    const onRide = () => void rideTo(LAST, false, idx === LAST)

    const onDot = (e: MouseEvent) => {
      const d = (e.target as HTMLElement).closest('.stn-dot')
      if (d) void rideTo(dots.indexOf(d as HTMLButtonElement), false, false)
    }

    /* tautan proyek: buka panel 説明書 kalau kapsulnya sudah terbuka, kalau belum arahkan ke kapsul di rak */
    const onPj = (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-proj]')
      if (!b) return
      const w = WORKS.find((x) => x.id === Number(b.dataset.proj))
      if (!w) return
      const tile = document.querySelector<HTMLElement>(`#shop [data-open="${w.id}"]`)
      if (useGacha.getState().owned.includes(w.id) && tile) {
        useSheet.getState().open(w, b)
        return
      }
      const li = document.querySelector<HTMLElement>(`#shop .sh-item[data-work-id="${w.id}"]`)
      ;(li ?? document.getElementById('karya'))?.scrollIntoView({
        behavior: prefersReduced() ? 'auto' : 'smooth',
        block: 'center',
      })
      if (li) {
        const t = li.querySelector('.sh-tag b')
        if (!t) return
        const old = t.textContent
        const msg = 'Putar tuas dulu'
        li.classList.add('ping')
        t.textContent = msg
        window.setTimeout(() => {
          li.classList.remove('ping')
          if (t.isConnected && t.textContent === msg) t.textContent = old
        }, 2600)
      }
    }

    /* tata ulang saat layout berubah (lebar layar, font selesai dimuat) */
    const relayout = () => {
      if (!riding) place(idx, false)
    }

    rideEl.addEventListener('click', onRide)
    rootEl.addEventListener('click', onDot)
    rootEl.addEventListener('click', onPj)
    window.addEventListener('resize', relayout)
    vq.addEventListener?.('change', relayout)
    void document.fonts?.ready.then(relayout)

    /* kereta berangkat sendiri sekali, saat jalur pertama kali terlihat (tanpa suara) */
    let io: IntersectionObserver | undefined
    if (!reduce && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (es) => {
          if (es.some((e) => e.isIntersecting)) {
            io?.disconnect()
            void rideTo(LAST, true, false)
          }
        },
        { threshold: 0.45 },
      )
      io.observe(railEl)
    }

    return () => {
      io?.disconnect()
      lineIo?.disconnect()
      rideEl.removeEventListener('click', onRide)
      rootEl.removeEventListener('click', onDot)
      rootEl.removeEventListener('click', onPj)
      window.removeEventListener('resize', relayout)
      vq.removeEventListener?.('change', relayout)
    }
  }, [])

  return (
    <section id="jejak" ref={secRef} className="band stripes" style={{ '--bg-c': 'var(--mint)', '--prev': 'var(--sky)' } as CSSProperties}>
      <div className="wrap">
        <div className="sec-head" data-rv>
          <div className="sec-title">
            <span className="jp">経歴</span>
            <h2>Jejak langkah</h2>
          </div>
          <div className="line-name" aria-hidden="true">
            <i>JL</i>
            <span>
              Jejak Line
              <br />
              経歴線 · 2024 → 2026
            </span>
          </div>
        </div>
        <div className="deck" data-rv>
          <div className="led" id="led" role="status" aria-live="polite" aria-atomic="true">
            <p className="led-r">
              <span className="led-k" ref={ledK1}>
                ただいま
              </span>
              <b className="led-c" ref={ledC1 as React.RefObject<HTMLElement>} />
              <span className="led-n" ref={ledN1} />
            </p>
            <p className="led-r">
              <span className="led-k">つぎは</span>
              <b className="led-c" ref={ledC2 as React.RefObject<HTMLElement>} />
              <span className="led-n" ref={ledN2} />
            </p>
          </div>
          <div className="deck-act">
            <button className="btn btn-main" id="ride" type="button" ref={rideRef}>
              発車 ▶ Naik kereta
            </button>
          </div>
        </div>
        <div className="rail" id="rail" ref={railRef}>
          <ol className="k-line" id="kline" ref={klineRef}>
            {STATIONS.map((s, i) => {
              const code = codeOf(i)
              const nxt = i < LAST ? `次 → ${codeOf(i + 1)}` : '次は Kontak'
              return (
                <li className="stn" key={code}>
                  <button
                    className="stn-dot"
                    type="button"
                    aria-label={`Naik kereta ke stasiun ${code}`}
                  >
                    <span className="hk" style={{ '--hr': `${s.r}deg` } as CSSProperties} aria-hidden="true">
                      {s.kanji}
                    </span>
                  </button>
                  <div className="stn-sign" data-rv style={{ '--c': s.c, '--i': i } as CSSProperties}>
                    <div className="sg-head">
                      <span className="sg-no" role="img" aria-label={`Stasiun ${code}`}>
                        <small aria-hidden="true">JL</small>
                        <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                      </span>
                      <div className="sg-name">
                        <b>{s.name}</b>
                        <small>{s.kana}</small>
                      </div>
                    </div>
                    <p className="sg-text">{s.text}</p>
                    <div className="tags">
                      {s.tech.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                      {s.proj.map((id) => {
                        const w = WORKS.find((x) => x.id === id)
                        if (!w) return null
                        return (
                          <button className="pj" type="button" data-proj={id} key={id}>
                            → {w.title}
                          </button>
                        )
                      })}
                    </div>
                    <p className="sg-foot">
                      <span>{s.year}年</span>
                      <span>{nxt}</span>
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
          <div className="train" id="train" ref={trainRef} aria-hidden="true">
            <TrainSvg />
          </div>
        </div>
        <a className="next" href="#kontak" data-rv style={{ '--i': 2 } as CSSProperties}>
          <span className="nx-jp" aria-hidden="true">
            次は
          </span>
          <span className="nx-body">
            <small>つぎは · Stasiun berikutnya</small>
            <b>Kontak</b>
            <em>Tiket kontak ada di stasiun ini.</em>
          </span>
          <span className="nx-arrow" aria-hidden="true">
            →
          </span>
        </a>
      </div>
    </section>
  )
}
