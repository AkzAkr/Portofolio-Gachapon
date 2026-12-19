import { useEffect, useRef, type CSSProperties } from 'react'
import { FEATURED_WORKS, WORK_GROUPS, WORK_META, type Work } from '../content/works'
import { audio } from '../lib/audio'
import { burstConfetti, makePartyConfetti } from '../lib/confetti'
import { prefersReduced } from '../lib/motion'
import { navHash } from '../lib/route'
import { useGacha } from '../store/gacha'
import { useSheet } from '../store/sheet'
import { CapsuleFigure } from './CapsuleFigure'
import { useReveal } from './useReveal'
import { Preview } from './previews'

const SHELVES = WORK_GROUPS.map((group) => ({ group, ...WORK_META[group] }))

function ShelfItem({
  work,
  open,
  isNew,
  isSel,
  idx,
}: {
  work: Work
  open: boolean
  isNew: boolean
  isSel: boolean
  idx: number
}) {
  const openSheet = useSheet((s) => s.open)
  const onClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    openSheet(work, e.currentTarget)
  }
  return (
    <li
      data-work-id={work.id}
      className={[
        'sh-item',
        open ? `is-open rar-${work.rarity}` : '',
        isNew ? 'new' : '',
        isSel ? 'sel' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ '--c1': work.c[0], '--c2': work.c[1], '--i': idx } as CSSProperties}
      data-rv
    >
      <button
        className="sh-btn"
        type="button"
        data-open={open ? work.id : undefined}
        aria-label={open ? `Lihat detail ${work.title}` : `Kapsul nomor ${work.no}, belum terbuka`}
        disabled={!open}
        onClick={onClick}
      >
        <span className="sh-fig">
          {open ? (
            <>
              <Preview work={work} />
              <span className="stk" aria-hidden="true">
                {work.kanji}
              </span>
            </>
          ) : (
            <CapsuleFigure kind="closed" c1={work.c[0]} c2={work.c[1]} token="" />
          )}
        </span>
        <span className="sh-tag">
          <span className="no">No.{work.no}</span>
          <b>{open ? work.title : '???'}</b>
          <span className={`badge${open ? ` b-${work.rarity}` : ''}`}>{open ? work.rarity : '?'}</span>
        </span>
      </button>
    </li>
  )
}

export function Collection() {
  const secRef = useRef<HTMLElement>(null)
  useReveal(secRef)
  const owned = useGacha((s) => s.owned)

  /* perayaan saat koleksi jadi lengkap: fanfare + konfeti + papan rak bounce */
  useEffect(() => {
    let last = useGacha.getState().completeTick
    return useGacha.subscribe((s) => {
      if (s.completeTick === last) return
      last = s.completeTick
      audio.fanfare()
      const shop = document.getElementById('shop')
      if (shop) {
        shop.classList.add('party')
        window.setTimeout(() => shop.classList.remove('party'), 2600)
      }
      if (!prefersReduced()) burstConfetti(makePartyConfetti())
    })
  }, [])
  const newId = useGacha((s) => s.newId)
  const busy = useGacha((s) => s.busy)
  const selId = useSheet((s) => s.work?.id ?? null)

  const onReset = () => {
    const store = useGacha.getState()
    if (store.busy) return
    store.reset()
  }

  return (
    <section
      id="karya"
      ref={secRef}
      className="band dots"
      style={{ '--bg-c': 'var(--pink)', '--prev': 'var(--paper)' } as CSSProperties}
    >
      <div className="wrap">
        <div className="sec-head" data-rv>
          <div className="sec-title">
            <span className="jp">図鑑</span>
            <h2>Koleksi karya</h2>
          </div>
          <div className="sec-tools">
            <div className="progress" aria-hidden="true">
              {FEATURED_WORKS.map((w) => (
                <i
                  key={w.id}
                  className={owned.includes(w.id) ? 'on' : ''}
                  style={{ '--c1': w.c[0] } as CSSProperties}
                />
              ))}
            </div>
            <p className="count">
              <b>{owned.filter((id) => FEATURED_WORKS.some((w) => w.id === id)).length}</b> /{' '}
              <span>{FEATURED_WORKS.length}</span> terbuka
            </p>
            <a className="btn btn-ghost" href="#/proyek" onClick={(e) => navHash(e, '#/proyek')}>
              Lihat semua proyek
            </a>
            <button className="btn btn-ghost" id="reset" type="button" onClick={onReset} disabled={busy}>
              Mulai ulang
            </button>
          </div>
        </div>
        <p className="sh-hint">
          Ketuk proyek yang sudah terbuka untuk melihat detailnya. Seluruh proyek ada di{' '}
          <a href="#/proyek" onClick={(e) => navHash(e, '#/proyek')}>halaman semua proyek</a>.
        </p>
        <div className="shop" id="shop">
          {SHELVES.map((sh) => (
            <section className="shelf" key={sh.group} aria-label={`Rak ${sh.label}`}>
              <h3 className="shelf-sign" data-rv>
                <span className="jp">{sh.jp}</span>
                {sh.label}
                <small>{sh.sub}</small>
              </h3>
              <ul className="sh-row">
                {FEATURED_WORKS.filter((w) => w.group === sh.group).map((w, i) => (
                  <ShelfItem
                    key={w.id}
                    work={w}
                    open={owned.includes(w.id)}
                    isNew={w.id === newId}
                    isSel={w.id === selId}
                    idx={i}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  )
}
