import { useEffect, type CSSProperties } from 'react'
import { WORKS, WORK_GROUPS, WORK_META, type Work } from '../content/works'
import { navToPortfolio, type AllWorksFilter } from '../lib/route'
import { useSheet } from '../store/sheet'
import { Preview } from './previews'

const FILTERS: { key: AllWorksFilter; label: string; test: (w: Work) => boolean }[] = [
  { key: 'semua', label: 'Semua', test: () => true },
  { key: 'unggulan', label: 'Unggulan', test: (w) => w.featured },
  { key: 'umum', label: 'Umum', test: (w) => w.group === 'umum' },
  { key: 'game', label: 'Game dev', test: (w) => w.group === 'game' },
]

const SHELVES = WORK_GROUPS.map((group) => ({ group, ...WORK_META[group] }))

function Card({ work }: { work: Work }) {
  const openSheet = useSheet((s) => s.open)
  return (
    <li
      className={`sh-item is-open rar-${work.rarity}${work.featured ? ' feat' : ''}`}
      style={{ '--c1': work.c[0], '--c2': work.c[1] } as CSSProperties}
    >
      <button
        className="sh-btn"
        type="button"
        aria-label={`Lihat detail ${work.title}`}
        onClick={(e) => openSheet(work, e.currentTarget)}
      >
        <span className="sh-fig">
          <Preview work={work} />
          <span className="stk" aria-hidden="true">
            {work.kanji}
          </span>
          {work.featured && <span className="fav">★ Unggulan</span>}
        </span>
        <span className="sh-tag">
          <span className="no">No.{work.no}</span>
          <b>{work.title}</b>
          <span className={`badge b-${work.rarity}`}>{work.rarity}</span>
        </span>
      </button>
    </li>
  )
}

/** Halaman katalog 全作品 (route hash #/proyek): semua proyek terbuka + filter. */
export function AllWorks({ filter, onFilter }: { filter: AllWorksFilter; onFilter: (f: AllWorksFilter) => void }) {
  const list = WORKS.filter(FILTERS.find((f) => f.key === filter)!.test)

  useEffect(() => {
    document.title = 'Semua Proyek - Anang Ismail'
    return () => {
      document.title = 'Anang Ismail - Portofolio'
    }
  }, [])

  return (
    <>
      <header className="top">
        <div className="wrap bar">
          <a className="logo" href="#atas" onClick={(e) => { e.preventDefault(); navToPortfolio() }} aria-label="Anang Ismail, kembali ke portofolio">
            <svg width="32" height="32" viewBox="0 0 30 30" aria-hidden="true">
              <circle cx="15" cy="15" r="12.5" fill="#2BB3AE" stroke="#1B2559" strokeWidth="2.5" />
              <path d="M2.5 15a12.5 12.5 0 0 0 25 0z" fill="#E5382C" />
              <circle cx="15" cy="15" r="12.5" fill="none" stroke="#1B2559" strokeWidth="2.5" />
              <path d="M2.5 15h25" stroke="#1B2559" strokeWidth="2" />
            </svg>
            Anang Ismail
          </a>
          <a className="btn btn-main btn-sm" href="#atas" onClick={(e) => { e.preventDefault(); navToPortfolio() }}>
            Kembali ke portofolio
          </a>
        </div>
      </header>

      <main>
        <section className="band dots" style={{ '--bg-c': 'var(--pink)', '--prev': 'var(--card)' } as CSSProperties}>
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-title">
                <span className="jp">全作品</span>
                <h2>Semua proyek</h2>
              </div>
              <div className="sec-tools">
                <div className="filters" role="group" aria-label="Filter proyek">
                  {FILTERS.map((f) => (
                    <button
                      key={f.key}
                      className="btn btn-ghost btn-sm"
                      type="button"
                      aria-pressed={filter === f.key}
                      onClick={() => onFilter(f.key)}
                    >
                      {f.label} <small>{WORKS.filter(f.test).length}</small>
                    </button>
                  ))}
                </div>
                <p className="count" aria-live="polite">
                  <b>{list.length}</b> / <span>{WORKS.length}</span> proyek
                </p>
              </div>
            </div>
            <p className="sh-hint">
              Ketuk proyek untuk melihat detailnya. Proyek bertanda ★ Unggulan juga tampil di portofolio utama.
            </p>
            <div className="shop" id="shop">
              {SHELVES.map((sh) => {
                const items = list.filter((w) => w.group === sh.group)
                return (
                  <section className="shelf" key={sh.group} aria-label={`Rak ${sh.label}`} hidden={items.length === 0}>
                    <h3 className="shelf-sign">
                      <span className="jp">{sh.jp}</span>
                      {sh.label}
                      <small>{sh.sub}</small>
                    </h3>
                    <ul className="sh-row">
                      {items.map((w) => (
                        <Card key={w.id} work={w} />
                      ))}
                    </ul>
                  </section>
                )
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="foot band" style={{ '--bg-c': 'var(--navy)', '--prev': 'var(--pink)', color: 'var(--cream)' } as CSSProperties}>
        <div className="wrap foot-in">
          <span>© 2026 Anang Ismail</span>
          <a className="btn btn-main btn-sm" href="#atas" onClick={(e) => { e.preventDefault(); navToPortfolio() }}>
            Kembali ke portofolio
          </a>
        </div>
      </footer>
    </>
  )
}
