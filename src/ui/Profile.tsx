import { useRef, useState } from 'react'
import { KOMA, LINKS, MAIL, OPEN_FOR, SAY } from '../content/profile'
import { useReveal } from './useReveal'

function Meishi() {
  const [flip, setFlip] = useState(false)
  const [swapLabel, setSwapLabel] = useState('Tukar kartu nama')
  const timerRef = useRef<number | null>(null)

  const swap = async () => {
    let label = 'Kartu ditukar ✓'
    try {
      await navigator.clipboard.writeText(MAIL)
    } catch {
      setFlip(true)
      const mail = document.getElementById('mcMail')
      if (mail) {
        const r = document.createRange()
        r.selectNodeContents(mail)
        const s = getSelection()
        s?.removeAllRanges()
        s?.addRange(r)
      }
      label = 'Email terpilih, salin manual'
    }
    setSwapLabel(label)
    if (timerRef.current !== null) clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setSwapLabel('Tukar kartu nama'), 2400)
  }

  return (
    <div data-rv>
      <div className={`mc${flip ? ' flip' : ''}`} id="mc">
        <div className="mc-stage">
          <div className="mc-in">
            <div className="mc-face mc-f">
              <div className="mc-top">
                <p className="mc-role">
                  クリエイティブ開発者
                  <br />
                  ゲームプログラマー
                </p>
                <svg className="mc-logo" viewBox="0 0 120 120" aria-hidden="true">
                  <use href="#f1" width="120" height="120" />
                </svg>
              </div>
              <div className="mc-mid">
                <h3 className="mc-name">Anang Ismail</h3>
                <p className="mc-kana">アナン・イスマイル</p>
              </div>
              <div className="mc-bot">
                <div>
                  <p className="mc-line">
                    <span>役割</span>Creative developer dan game programmer
                  </p>
                  <p className="mc-line">
                    <span>学</span>Mahasiswa Teknik Informatika
                  </p>
                </div>
                <span className="mc-hanko" aria-hidden="true">
                  作
                </span>
              </div>
            </div>
            <div className="mc-face mc-b">
              <p className="mc-bh">
                連絡先<small>Kontak</small>
              </p>
              <dl className="mc-ct">
                <div>
                  <dt>メール</dt>
                  <dd id="mcMail">{MAIL}</dd>
                </div>
                <div>
                  <dt>GitHub</dt>
                  <dd>
                    <a href={LINKS.github.href} target="_blank" rel="noopener">
                      {LINKS.github.text}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>LinkedIn</dt>
                  <dd>
                    <a href={LINKS.linkedin.href} target="_blank" rel="noopener">
                      {LINKS.linkedin.text}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt>Roblox</dt>
                  <dd>
                    <a href={LINKS.roblox.href} target="_blank" rel="noopener">
                      {LINKS.roblox.text}
                    </a>
                  </dd>
                </div>
              </dl>
              <div className="mc-bot">
                <p className="mc-line">
                  <span>得意</span>Front-end, Roblox (Luau), data science
                </p>
                <span className="mc-open" aria-hidden="true">
                  受付中
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mc-act">
        <button className="btn btn-sub btn-sm" id="mcFlip" type="button" onClick={() => setFlip((f) => !f)}>
          Balik kartu ↻
        </button>
        <button className="btn btn-main btn-sm" id="mcSwap" type="button" onClick={swap}>
          {swapLabel}
        </button>
      </div>
      <p className="mc-hint">名刺交換 · Tukar kartu nama menyalin alamat email.</p>
    </div>
  )
}

export function Profile() {
  const secRef = useRef<HTMLElement>(null)
  useReveal(secRef)
  return (
    <section
      id="profil"
      ref={secRef}
      className="band stripes"
      style={{ '--bg-c': 'var(--yellow)', '--prev': 'var(--pink)' } as React.CSSProperties}
    >
      <div className="wrap">
        <div className="sec-head" data-rv>
          <div className="sec-title">
            <span className="jp">紹介</span>
            <h2>Kenalan dulu</h2>
          </div>
        </div>

        {/* Bento: kartu nama + foto di atas, perkenalan + "terbuka untuk" di bawah,
            4-koma sebagai strip manga tegak di kolom kiri (lihat styles/profile.css). */}
        <div className="kn">
          <div className="kn-main">
            <div className="kn-top">
              <Meishi />
              <div className="kn-phw" data-rv>
                <figure className="kn-ph">
                  <div className="kn-ph-frame">
                    <img src="/profile.jpeg" alt="Foto Anang Ismail" width={640} height={640} loading="lazy" />
                  </div>
                  <figcaption>写真 · Anang</figcaption>
                </figure>
              </div>
            </div>
            <div className="kn-bot">
              <div className="kn-say" data-rv>
                <p>{SAY}</p>
              </div>
              <div className="kn-open" data-rv>
                <h4>受付中 / Terbuka untuk</h4>
                <ul className="kn-tags">
                  {OPEN_FOR.map((o) => (
                    <li key={o.label} style={{ '--c': o.c } as React.CSSProperties}>
                      {o.label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <section className="kn-strip" aria-labelledby="kn-strip-h">
            <h3 id="kn-strip-h" className="kn-strip-h">
              <span aria-hidden="true">4コマ</span> · Cara kerja
            </h3>
            <ol className="kn-koma">
              {KOMA.map((k, i) => (
                <li className="kn-kp" key={k.kk} data-rv style={{ '--i': i } as React.CSSProperties}>
                  <svg className="kn-face" viewBox="0 0 120 120" aria-hidden="true">
                    <use href={`#${k.face}`} width="120" height="120" />
                  </svg>
                  <div>
                    <div className="kn-kh">
                      <span className="kn-kk" aria-hidden="true">
                        {k.kk}
                      </span>
                      <b>{k.title}</b>
                    </div>
                    <p>{k.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </section>
  )
}
