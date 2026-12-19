import { useEffect, useMemo, useRef, useState } from 'react'
import { LINKS, MAIL } from '../content/profile'
import { prefersReduced } from '../lib/motion'
import { useReveal } from './useReveal'

/* Tiket kontak (Portofolio_Gachapon_kontak_tiket.html):
   salin = cap "TERSALIN"; kirim = cap "TERKIRIM" lalu sobekan dirobek,
   lalu tujuan baru dibuka. Semua tombol (Kirim/Gmail/Berangkat) menunggu
   cap+sobek selesai sebelum membuka apa pun. Tujuan lain (乗換) dua
   langkah: klik tag -> tiket transit (tanpa bukaan), lalu Berangkat. */

type TagKey = keyof typeof LINKS

const SUBJECT = 'Proyek baru dari portofolio'
const BODY = 'Halo Anang,\n\nSaya ingin membuat: \nTenggat: \nCatatan lain: \n\nTerima kasih!'

const MAILTO =
  `mailto:${MAIL}` + `?subject=${encodeURIComponent(SUBJECT)}` + `&body=${encodeURIComponent(BODY)}`

/* Gmail web: compose dengan to/su/body terisi */
const GMAIL =
  `https://mail.google.com/mail/?view=cm&fs=1` +
  `&to=${encodeURIComponent(MAIL)}` +
  `&su=${encodeURIComponent(SUBJECT)}` +
  `&body=${encodeURIComponent(BODY)}`

/* meta tiket transit per tujuan (乗換) ikut dari LINKS di content/profile.ts */

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

function MascotSvg() {
  return (
    <svg className="mascot" viewBox="0 0 100 112" aria-hidden="true">
      <ellipse cx="50" cy="106" rx="28" ry="5" fill="#1B2559" opacity=".25" />
      <g className="bodyg">
        <circle cx="50" cy="58" r="40" fill="#FFD426" />
        <path d="M10 58a40 40 0 0 0 80 0z" fill="#E5382C" />
        <circle cx="50" cy="58" r="40" fill="none" stroke="#1B2559" strokeWidth="4" />
        <path d="M10 58H90" stroke="#1B2559" strokeWidth="3" />
        <g className="eyes" fill="#1B2559">
          <ellipse cx="35" cy="42" rx="4.5" ry="6" />
          <ellipse cx="65" cy="42" rx="4.5" ry="6" />
        </g>
        <ellipse cx="26" cy="52" rx="6" ry="3.5" fill="#E5382C" opacity=".55" />
        <ellipse cx="74" cy="52" rx="6" ry="3.5" fill="#E5382C" opacity=".55" />
        <path
          d="M41 76q9 9 18 0"
          fill="none"
          stroke="#FFF8E6"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

export function Contact() {
  const secRef = useRef<HTMLElement>(null)
  useReveal(secRef)
  const tkRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const stubRef = useRef<HTMLDivElement>(null)
  const stampCRef = useRef<HTMLDivElement>(null)
  const stampSRef = useRef<HTMLDivElement>(null)
  const mailRef = useRef<HTMLElement>(null)
  const copyTimerRef = useRef<number | null>(null)
  const busyRef = useRef(false)
  const aliveRef = useRef(true)

  const [copyLabel, setCopyLabel] = useState('Salin alamat')
  const [sendLabel, setSendLabel] = useState('Kirim email')
  const [busy, setBusy] = useState(false)
  const [trip, setTrip] = useState<TagKey | null>(null)
  const [say, setSay] = useState('Silakan isi tiket Anda di atas, ya!')

  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
      if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current)
    }
  }, [])

  /* barcode: RNG berbibit (seed 24, sama dengan mockup) -> gradient garis navy */
  const barcode = useMemo(() => {
    let seed = 24
    let pos = 0
    const st: string[] = []
    const rnd = () => {
      seed = (seed * 9301 + 49297) % 233280
      return seed / 233280
    }
    while (pos < 96) {
      const b = 1 + Math.floor(rnd() * 3)
      const g = 1 + Math.floor(rnd() * 3)
      st.push(`#1B2559 ${pos}px ${pos + b}px`, `transparent ${pos + b}px ${pos + b + g}px`)
      pos += b + g
    }
    const s = st.join(',')
    return { v: `linear-gradient(to bottom,${s})`, h: `linear-gradient(to right,${s})` }
  }, [])

  /* tanggal hari ini untuk chip dan cap TERKIRIM */
  const today = useMemo(() => {
    const d = new Date()
    const p = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`
  }, [])

  const restamp = (el: HTMLElement | null) => {
    if (!el) return
    el.classList.remove('on')
    void el.offsetWidth
    el.classList.add('on')
  }
  const thud = () => {
    const tk = tkRef.current
    if (!tk) return
    tk.classList.remove('thud')
    void tk.offsetWidth
    tk.classList.add('thud')
  }

  const copy = async () => {
    let ok = true
    try {
      await navigator.clipboard.writeText(MAIL)
    } catch {
      ok = false
      const mail = mailRef.current
      if (mail) {
        const r = document.createRange()
        r.selectNodeContents(mail)
        const s = getSelection()
        s?.removeAllRanges()
        s?.addRange(r)
      }
    }
    if (ok) {
      setCopyLabel('Tersalin ✓')
      restamp(stampCRef.current)
      thud()
      setSay('Tersalin! Tiket keberangkatanmu sudah dicap kondektur.')
    } else {
      setCopyLabel('Terpilih, salin manual')
      setSay('Alamat sudah kupilih, silakan disalin manual untuk memesan tiket.')
    }
    if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => {
      setCopyLabel('Salin alamat')
      stampCRef.current?.classList.remove('on')
    }, 2600)
  }

  const confetti = () => {
    const tk = tkRef.current
    const stub = stubRef.current
    if (!tk || !stub) return
    const v = window.matchMedia('(max-width:560px)').matches
    const cols = ['#FFD426', '#FFF8E6', '#E5382C', '#2BB3AE']
    for (let i = 0; i < 14; i++) {
      const b = document.createElement('span')
      b.className = 'tk-bit'
      b.style.background = cols[i % 4]
      b.style.left = `${v ? Math.random() * tk.offsetWidth : stub.offsetLeft}px`
      b.style.top = `${v ? stub.offsetTop : Math.random() * tk.offsetHeight}px`
      tk.appendChild(b)
      const dx = v ? (Math.random() - 0.5) * 120 : 30 + Math.random() * 130
      const dy = v ? 30 + Math.random() * 100 : (Math.random() - 0.3) * 120
      b.animate(
        [
          { transform: 'translate(0,0) rotate(0)', opacity: 1 },
          {
            transform: `translate(${dx}px,${dy}px) rotate(${Math.random() * 540 - 270}deg)`,
            opacity: 0,
          },
        ],
        { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' },
      ).onfinish = () => b.remove()
    }
  }

  /* sobekan dirobek: goyang -> konfeti -> terbang -> hilang */
  const tear = async () => {
    const stub = stubRef.current
    const main = mainRef.current
    if (!stub || !main) return
    const v = window.matchMedia('(max-width:560px)').matches
    stub.style.transformOrigin = v ? '0 0' : '0 100%'
    const pull = stub.animate(
      [
        { transform: 'rotate(0)' },
        { transform: 'rotate(4deg) translate(2px,0)', offset: 0.25 },
        { transform: 'rotate(1.5deg)', offset: 0.45 },
        { transform: 'rotate(7deg) translate(4px,0)', offset: 0.72 },
        { transform: 'rotate(9deg) translate(6px,-1px)' },
      ],
      { duration: 520, easing: 'ease-in-out', fill: 'forwards' },
    )
    await pull.finished.catch(() => {})
    confetti()
    main.animate(
      [
        { translate: '0 0' },
        { translate: v ? '0 -5px' : '-8px 0', offset: 0.3 },
        { translate: '0 0' },
      ],
      { duration: 320, easing: 'ease-out' },
    )
    const fly = stub.animate(
      [
        { transform: 'rotate(9deg) translate(6px,-1px)', opacity: 1 },
        {
          transform: `rotate(${v ? 40 : 34}deg) translate(${v ? '30px,180px' : '160px,130px'})`,
          opacity: 0,
        },
      ],
      { duration: 640, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' },
    )
    await fly.finished.catch(() => {})
    stub.style.visibility = 'hidden'
    pull.cancel()
    fly.cancel()
  }

  /* email: semua tombol menunggu cap+sobek, baru tujuan dibuka. mailto lewat
   location.assign (a.click() sintetis tidak pernah membawa user activation);
   Gmail lewat window.open, dan kalau popup diblokir langsung di tab ini. */
  const sendMail = async (kind: 'mail' | 'gmail') => {
    if (busyRef.current) return
    busyRef.current = true
    setBusy(true)
    setSendLabel('Mencap…')
    setSay('Sebentar, tiketmu dicap dulu…')
    restamp(stampSRef.current)
    thud()
    const rm = prefersReduced()
    await wait(rm ? 300 : 800)
    if (!aliveRef.current) return
    if (rm) {
      if (stubRef.current) stubRef.current.style.visibility = 'hidden'
    } else {
      await tear()
    }
    if (!aliveRef.current) return
    if (kind === 'mail') {
      location.assign(MAILTO)
    } else {
      const w = window.open(GMAIL, '_blank')
      if (w) {
        w.opener = null
      } else {
        location.assign(GMAIL)
      }
    }
    setSendLabel('Terkirim ✓')
    setSay('Email dibuka! Kalau aplikasi email tidak muncul, salin alamatnya.')
    await wait(rm ? 1500 : 4600)
    if (!aliveRef.current) return
    resetTicket()
  }

  /* transisi kecil saat mode tiket berganti (kontak <-> transit).
     Sengaja class-imperatif, bukan key remount: refs ada di dalam .tk-main. */
  const swapTk = () => {
    const main = mainRef.current
    if (!main || prefersReduced()) return
    main.classList.add('tk-swap')
    main.addEventListener('animationend', () => main.classList.remove('tk-swap'), { once: true })
  }

  /* tag tujuan: cukup memilih, tiket berubah jadi transit — belum berangkat */
  const pickTrip = (k: TagKey) => {
    if (busyRef.current) return
    setTrip(k)
    swapTk()
    setSay(`Tiket transit ke ${LINKS[k].label}. Tekan Berangkat kalau siap!`)
  }
  const cancelTrip = () => {
    if (busyRef.current) return
    setTrip(null)
    swapTk()
    setSay('Balik ke email. Tiket kontakmu tercetak lagi!')
  }

  /* Berangkat: cap 乗換済 -> sobekan dirobek -> link tujuan terbuka */
  const depart = async () => {
    if (busyRef.current || !trip) return
    busyRef.current = true
    setBusy(true)
    setSay('Sebentar, tiket transitmu dicap dulu…')
    restamp(stampSRef.current)
    thud()
    const rm = prefersReduced()
    await wait(rm ? 300 : 800)
    if (!aliveRef.current) return
    if (rm) {
      if (stubRef.current) stubRef.current.style.visibility = 'hidden'
    } else {
      await tear()
    }
    if (!aliveRef.current) return
    const url = LINKS[trip].href
    /* tanpa 'noopener': spec-nya return-nya selalu null, dan fallback
       location.assign jadi ikut jalan (dobel buka). Selesaikan opener manual. */
    const w = window.open(url, '_blank')
    if (w) {
      w.opener = null
    } else {
      location.assign(url)
    }
    setSay(`Berangkat ke ${LINKS[trip].label}! Tiket transitmu sudah dirobek.`)
    await wait(rm ? 1500 : 4600)
    if (!aliveRef.current) return
    resetTicket()
  }

  /* reset bersama: tiket kontak tercetak lagi */
  const resetTicket = () => {
    stampSRef.current?.classList.remove('on')
    stampCRef.current?.classList.remove('on')
    const stub = stubRef.current
    const rm = prefersReduced()
    if (stub) {
      stub.style.visibility = 'visible'
      if (!rm) {
        stub.animate(
          [
            { opacity: 0, transform: 'translateY(-14px) scale(.96)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 380, easing: 'ease-out' },
        )
      }
    }
    setTrip(null)
    setSendLabel('Kirim email')
    setCopyLabel('Salin alamat')
    swapTk()
    setSay('Tiket baru sudah dicetak. Siap merencanakan rute berikutnya?.')
    busyRef.current = false
    setBusy(false)
  }

  const dest = trip ? LINKS[trip] : null
  const destLabel = trip ? LINKS[trip].label : null

  return (
    <section
      id="kontak"
      ref={secRef}
      className="band hot-band"
      style={{ '--prev': 'var(--mint)' } as React.CSSProperties}
    >
      <div className="wrap contact">
        <div className="contact-copy" data-rv>
          <span className="jp">お問い合わせ</span>
          <h2>Siap memulai perjalanan proyek Anda?.</h2>
          <p>
            Terbuka untuk peluang magang, kolaborasi front-end, game development, dan data science.
            Mari diskusikan arah dan tujuan ide Anda. Isi formulir tiket di samping untuk
            menjadwalkan keberangkatan proyek kita. Saya akan merespons dalam waktu 24 jam.
          </p>
          <svg className="burst" viewBox="0 0 100 100" aria-hidden="true">
            <polygon
              points="50.0,0.0 58.7,12.0 71.7,5.0 74.3,19.5 89.1,18.8 85.1,33.1 98.7,38.9 89.0,50.0 98.7,61.1 85.1,66.9 89.1,81.2 74.3,80.5 71.7,95.0 58.7,88.0 50.0,100.0 41.3,88.0 28.3,95.0 25.7,80.5 10.9,81.2 14.9,66.9 1.3,61.1 11.0,50.0 1.3,38.9 14.9,33.1 10.9,18.8 25.7,19.5 28.3,5.0 41.3,12.0"
              fill="#FFD426"
              stroke="#1B2559"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <text
              x="50"
              y="46"
              textAnchor="middle"
              fontSize="14"
              fill="#1B2559"
              style={{ fontFamily: 'var(--f-display)' }}
            >
              お気軽に
            </text>
            <text
              x="50"
              y="63"
              textAnchor="middle"
              fontSize="14"
              fill="#1B2559"
              style={{ fontFamily: 'var(--f-display)' }}
            >
              どうぞ！
            </text>
          </svg>
        </div>
        <div className="tkx" data-rv style={{ '--i': 1 } as React.CSSProperties}>
          <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
            <filter id="tkRough">
              <feTurbulence
                type="fractalNoise"
                baseFrequency=".8"
                numOctaves="2"
                seed="4"
                result="n"
              />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
            </filter>
          </svg>
          <div
            className="tk"
            ref={tkRef}
            style={{ '--bc-v': barcode.v, '--bc-h': barcode.h } as React.CSSProperties}
          >
            <div className="tk-main" ref={mainRef}>
              <span className="nq t" />
              <span className="nq b" />
              <div className="tk-top">
                <b>ご利用券</b>
                <span>{dest ? '乗換券 · TIKET TRANSIT' : 'TIKET KONTAK · 切符'}</span>
              </div>
              <div className="tk-route">
                <div>
                  <small>発 DARI</small>
                  <b>ANDA</b>
                </div>
                <svg
                  className="tk-arrow"
                  viewBox="0 0 90 14"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 7H84M76 2l8 5-8 5"
                    fill="none"
                    stroke="#1B2559"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <div className="to">
                  <small>着 KE</small>
                  <b>{dest ? dest.to : 'ANANG'}</b>
                </div>
                <div className="tk-stamp tk-stamp-c" ref={stampCRef} aria-hidden="true">
                  <b>コピー</b>
                  <small>TERSALIN</small>
                </div>
              </div>
              <div className="tk-chips">
                <div>
                  <small>種別 KELAS</small>
                  <b>{dest ? dest.kelas : 'PROYEK'}</b>
                </div>
                <div>
                  <small>{dest ? '運賃 FARE' : '返信 BALASAN'}</small>
                  <b>{dest ? dest.fare : '≤ 24 JAM'}</b>
                </div>
                <div>
                  <small>日付 TANGGAL</small>
                  <b>{today}</b>
                </div>
              </div>
              {!dest && (
                <>
                  <span className="lbl">メール / Alamat email</span>
                  <code ref={mailRef}>{MAIL}</code>
                </>
              )}
              <div className="tk-act">
                {dest ? (
                  <>
                    <button className="btn btn-main" type="button" disabled={busy} onClick={depart}>
                      Berangkat ke {destLabel}
                    </button>
                    <button
                      className="btn btn-ghost"
                      type="button"
                      disabled={busy}
                      onClick={cancelTrip}
                    >
                      Balik ke email
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-main" type="button" disabled={busy} onClick={copy}>
                      {copyLabel}
                    </button>
                    <button
                      className="btn btn-sub"
                      type="button"
                      disabled={busy}
                      data-mailto={MAILTO}
                      onClick={() => sendMail('mail')}
                    >
                      {sendLabel}
                    </button>
                    <button
                      className="btn btn-ghost"
                      type="button"
                      disabled={busy}
                      onClick={() => sendMail('gmail')}
                    >
                      Buka Gmail
                    </button>
                  </>
                )}
              </div>
              <span className="lbl">乗換 / TUJUAN LAIN</span>
              <div className="tk-tags">
                {(Object.keys(LINKS) as TagKey[]).map(k => (
                  <a
                    key={k}
                    className={`tk-tag${trip === k ? ' on' : ''}`}
                    style={
                      {
                        '--c': `var(--${LINKS[k].c})`,
                      } as React.CSSProperties
                    }
                    href={LINKS[k].href}
                    aria-disabled={busy || undefined}
                    aria-current={trip === k ? 'true' : undefined}
                    onClick={e => {
                      e.preventDefault()
                      pickTrip(k)
                    }}
                  >
                    <span>{LINKS[k].label}</span>
                  </a>
                ))}
              </div>
              <div className="tk-stamp tk-stamp-s" ref={stampSRef} aria-hidden="true">
                <b>{dest ? '乗換済' : '送信済'}</b>
                <small>{dest ? 'BERANGKAT' : 'TERKIRIM'}</small>
                <small>{today}</small>
              </div>
            </div>
            <div className="tk-stub" ref={stubRef}>
              <span className="nq t" />
              <span className="nq b" />
              <div className="tk-admit">
                <b>一名様</b>
                <small>ADMIT ONE</small>
              </div>
              <div className="tk-bar" />
              <small className="tk-no">NO. 000024</small>
            </div>
          </div>
          <div className="mrow2">
            <MascotSvg />
            <p className="bubble tk-say" role="status" aria-live="polite">
              {say}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
