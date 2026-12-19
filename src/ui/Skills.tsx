import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { SKILL_CATS, SKILLS } from '../content/skills'
import { useReveal } from './useReveal'

const S = {
  stroke: '#1B2559',
  strokeWidth: 3,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {children}
    </svg>
  )
}

const ICON: Record<string, React.JSX.Element> = {
  onigiri: (
    <Svg>
      <path d="M32 7 56 50q3 7-5 7H13q-8 0-5-7Z" fill="#FFFAF0" {...S} />
      <path d="M22 40h20l5 17H17Z" fill="#1B2559" {...S} />
    </Svg>
  ),
  tamago: (
    <Svg>
      <rect x="7" y="16" width="50" height="32" rx="9" fill="#FFD426" {...S} />
      <path d="M9 27q23 6 46 0M9 38q23 6 46 0" fill="none" stroke="#E0A400" strokeWidth="3" strokeLinecap="round" />
    </Svg>
  ),
  naruto: (
    <Svg>
      <circle cx="32" cy="32" r="24" fill="#FFFAF0" {...S} />
      <path d="M32 32a4 4 0 1 1 6 3 9 9 0 1 1-14-6 14 14 0 1 1 20 8" fill="none" stroke="#FF8FB1" strokeWidth="4" strokeLinecap="round" />
    </Svg>
  ),
  tako: (
    <Svg>
      <path d="M18 34q-4 14-8 20M27 38q-2 12-5 20M37 38q2 12 5 20M46 34q4 14 8 20" fill="none" stroke="#1B2559" strokeWidth="11" strokeLinecap="round" />
      <path d="M18 34q-4 14-8 20M27 38q-2 12-5 20M37 38q2 12 5 20M46 34q4 14 8 20" fill="none" stroke="#E5382C" strokeWidth="5" strokeLinecap="round" />
      <circle cx="32" cy="24" r="18" fill="#E5382C" {...S} />
      <circle cx="25" cy="23" r="2.6" fill="#1B2559" />
      <circle cx="39" cy="23" r="2.6" fill="#1B2559" />
      <path d="M27 31q5 4 10 0" fill="none" stroke="#1B2559" strokeWidth="2.6" strokeLinecap="round" />
    </Svg>
  ),
  brocc: (
    <Svg>
      <rect x="27" y="32" width="10" height="24" rx="4" fill="#8EE0B5" {...S} />
      <circle cx="21" cy="29" r="12" fill="#35A05F" {...S} />
      <circle cx="43" cy="29" r="12" fill="#35A05F" {...S} />
      <circle cx="32" cy="19" r="13" fill="#35A05F" {...S} />
    </Svg>
  ),
  ume: (
    <Svg>
      <rect x="9" y="13" width="46" height="40" rx="11" fill="#FFFAF0" {...S} />
      <circle cx="32" cy="33" r="11" fill="#E5382C" {...S} />
      <circle cx="28" cy="29" r="2.5" fill="#FFF8E6" />
    </Svg>
  ),
  kamaboko: (
    <Svg>
      <path d="M7 46a25 25 0 0 1 50 0Z" fill="#FF8FB1" {...S} />
      <path d="M7 46h50v6H7Z" fill="#FFFAF0" {...S} />
    </Svg>
  ),
  karaage: (
    <Svg>
      <circle cx="24" cy="38" r="15" fill="#D9892B" {...S} />
      <circle cx="42" cy="28" r="13" fill="#E9A33F" {...S} />
      <circle cx="22" cy="21" r="10" fill="#E9A33F" {...S} />
    </Svg>
  ),
  gyoza: (
    <Svg>
      <path d="M7 42a25 21 0 0 1 50 0q-25 13-50 0Z" fill="#FFE9B0" {...S} />
      <path d="M17 31v8M25 28v10M33 27v10M41 28v10M49 31v8" fill="none" stroke="#1B2559" strokeWidth="2.5" strokeLinecap="round" />
    </Svg>
  ),
  edamame: (
    <Svg>
      <path d="M10 46C6 28 22 12 52 12c4 22-12 38-42 34Z" fill="#8EE0B5" {...S} />
      <circle cx="24" cy="34" r="5" fill="#35A05F" {...S} />
      <circle cx="34" cy="28" r="5" fill="#35A05F" {...S} />
      <circle cx="43" cy="21" r="4.5" fill="#35A05F" {...S} />
    </Svg>
  ),
  dango: (
    <Svg>
      <path d="M12 54 52 10" stroke="#1B2559" strokeWidth="3" strokeLinecap="round" />
      <circle cx="21" cy="44" r="9" fill="#35A05F" {...S} />
      <circle cx="32" cy="32" r="9" fill="#FFFAF0" {...S} />
      <circle cx="43" cy="20" r="9" fill="#FF8FB1" {...S} />
    </Svg>
  ),
  pickle: (
    <Svg>
      <circle cx="23" cy="36" r="15" fill="#8EE0B5" {...S} />
      <circle cx="23" cy="36" r="8" fill="#DDF6E6" stroke="#1B2559" strokeWidth={2} />
      <circle cx="43" cy="26" r="13" fill="#8EE0B5" {...S} />
      <circle cx="43" cy="26" r="6.5" fill="#DDF6E6" stroke="#1B2559" strokeWidth={2} />
    </Svg>
  ),
}

function Stars({ n }: { n: number }) {
  return (
    <span className="stars" role="img" aria-label={`Level ${n} dari 5`}>
      {'★'.repeat(n)}
      <s>{'★'.repeat(5 - n)}</s>
    </span>
  )
}

const LV: Record<number, string> = { 2: 'Dasar', 3: 'Menengah', 4: 'Mahir', 5: 'Ahli' }

const COL_A = ['web', 'data']
const COL_B = ['game', 'node']

export function Skills() {
  const secRef = useRef<HTMLElement>(null)
  const dtRef = useRef<HTMLElement>(null)
  useReveal(secRef)
  const heroIdx = SKILLS.findIndex((x) => x.hero)
  const [sel, setSel] = useState(heroIdx === -1 ? 0 : heroIdx)
  const [pops, setPops] = useState(0)

  const catOf = SKILL_CATS.find((c) => c.id === SKILLS[sel].cat)
  const x = SKILLS[sel]
  const used =
    x.used && x.used.length > 0 ? x.used.join('・') : 'Belum ada proyek publik, masih tahap belajar.'

  const pick = (i: number) => {
    setSel(i)
    setPops((p) => p + 1)
    if (matchMedia('(max-width: 900px)').matches) {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
      dtRef.current?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
    }
  }

  const pickCat = (id: string) => {
    const i = SKILLS.findIndex((s) => s.cat === id && !s.slot)
    if (i >= 0) pick(i)
  }

  const renderCat = (catId: string) => {
    const cat = SKILL_CATS.find((c) => c.id === catId)!
    return (
      <section
        className={`bc ${cat.id}`}
        style={{ '--c': cat.c } as CSSProperties}
        key={catId}
        aria-label={cat.label}
        data-rv
      >
        <p className="bc-tag">
          {cat.jp}
          <small>{cat.label}</small>
        </p>
        {SKILLS.map((sk) => {
          if (sk.cat !== catId) return null
          const i = SKILLS.indexOf(sk)
          if (sk.slot) {
            return (
              <div className="slot" key={sk.name}>
                <span className="plus" aria-hidden="true">
                  ＋
                </span>
                <b>{sk.name}</b>
              </div>
            )
          }
          const row = sk.cat !== 'web' && !sk.hero
          return (
            <button
              type="button"
              className={`bi${row ? ' row' : ''}${sk.hero ? ' hero-skill' : ''}`}
              aria-pressed={i === sel}
              onClick={() => pick(i)}
              key={sk.name}
            >
              <span className="ic">
                {sk.icon ? ICON[sk.icon] : null}
                {sk.fl && (
                  <span className="fl" aria-hidden="true">
                    {sk.fl}
                  </span>
                )}
              </span>
              <span>
                <b>{sk.name}</b>
                <Stars n={sk.lv ?? 0} />
              </span>
            </button>
          )
        })}
      </section>
    )
  }

  return (
    <section
      id="skill"
      ref={secRef}
      className="band dots"
      style={{ '--bg-c': 'var(--sky)', '--prev': 'var(--yellow)' } as CSSProperties}
    >
      <div className="wrap">
        <div className="sec-head" data-rv>
          <div className="sec-title">
            <span className="jp">技能</span>
            <h2>Bento skill</h2>
          </div>
        </div>
        <div className="bx">
          <div className="mat">
            <div className="bento sel" id="bento">
              <div className="col">
                {COL_A.map((id) => renderCat(id))}
              </div>
              <div className="col">
                {COL_B.map((id) => renderCat(id))}
              </div>
            </div>
            <div className="chop" aria-hidden="true">
              <i />
              <i />
            </div>
          </div>
          <article
            className="dt"
            ref={dtRef}
            aria-live="polite"
            style={{ '--c': catOf?.c ?? 'var(--yellow)' } as CSSProperties}
          >
            <div className={pops > 0 ? 'dt-p' : undefined} key={pops}>
              <div className="sale" aria-hidden="true">
                <span>
                  {LV[x.lv ?? 0]}
                  <small>{x.lv ?? 0}/5</small>
                </span>
              </div>
              <div className="lb-top">
                <span>品名</span>
                <span>{catOf ? `${catOf.jp} · ${catOf.label}` : ''}</span>
              </div>
              <div className="lb-main">
                <div className="plate">{x.icon ? ICON[x.icon] : null}</div>
                <div>
                  <h3>{x.name}</h3>
                  <p className="note">{x.note}</p>
                </div>
              </div>
              <dl className="lb-tbl">
                <div>
                  <dt>
                    区分
                    <small>Kategori</small>
                  </dt>
                  <dd>{catOf ? `${catOf.jp} · ${catOf.label}` : ''}</dd>
                </div>
                <div>
                  <dt>
                    レベル
                    <small>Level</small>
                  </dt>
                  <dd>
                    <Stars n={x.lv ?? 0} />
                  </dd>
                </div>
              </dl>
              <p className="lb-bahan">
                <b>原材料</b>
                {' Dipakai di: '}
                {used}
              </p>
              <div className="lb-bar" aria-hidden="true" />
            </div>
          </article>
          <div className="mn">
            <h3 className="mn-h">お品書き</h3>
            <div className="mn-l">
              {SKILL_CATS.map((c) => {
                const list = SKILLS.filter((sk) => sk.cat === c.id && !sk.slot)
                const avg = Math.round(
                  list.reduce((a, s) => a + (s.lv ?? 0), 0) / Math.max(list.length, 1),
                )
                return (
                  <button
                    type="button"
                    className={`mrow${x.cat === c.id ? ' on' : ''}`}
                    onClick={() => pickCat(c.id)}
                    key={c.id}
                  >
                    <span className="k">{c.jp}</span>
                    <span>
                      <b>
                        {c.label}
                        <i className="lead" aria-hidden="true" />
                        <Stars n={avg} />
                      </b>
                      <small>{list.map((s) => s.name).join('・')}</small>
                    </span>
                    <span className="stamp" aria-hidden="true">
                      選
                    </span>
                  </button>
                )
              })}
              <p className="scale">
                Skala 1 sampai 5 bintang. Dasar = 2, menengah = 3, mahir = 4. Klik skill atau kategori
                untuk melihat detailnya.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
