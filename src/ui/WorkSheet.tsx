import { useEffect, useRef, type CSSProperties } from 'react'
import { WORKS, WORK_META, epOf } from '../content/works'
import { RNAME } from '../lib/rarity'
import { closeSheetAndRestoreFocus, useSheet } from '../store/sheet'
import { Preview } from './previews'
import { WorkLink, WorkTags } from './parts'

/** Panel 説明書: lembar detail proyek (drawer di desktop, bottom sheet di ponsel). */
export function WorkSheet() {
  const work = useSheet((s) => s.work)
  const xRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!work) return
    xRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSheetAndRestoreFocus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [work])

  if (!work) return null
  const known = WORKS.some((w) => w.id === work.id)

  return (
    <div className="sheet-wrap">
      <div className="sheet-back" data-close onClick={closeSheetAndRestoreFocus} />
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shTitle"
        style={{ '--c1': work.c[0], '--c2': work.c[1] } as CSSProperties}
      >
        <div className="sheet-top">
          <span className="chip-s">説明書</span>
          {known && <span className="chip-s">{epOf(work)}</span>}
          <span className="chip-s">No.{work.no}</span>
          <button className="btn btn-ghost btn-sm sheet-x" type="button" data-close ref={xRef} onClick={closeSheetAndRestoreFocus}>
            Tutup ✕
          </button>
        </div>
        <h2 id="shTitle">{work.title}</h2>
        <div className="sheet-fig">
          <Preview work={work} />
          <span className="stk" aria-hidden="true">
            {work.kanji}
          </span>
        </div>
        <dl className="spec">
          <div>
            <dt>種類</dt>
            <dd>{work.cat}</dd>
          </div>
          <div>
            <dt>状態</dt>
            <dd>{work.status}</dd>
          </div>
          <div>
            <dt>棚</dt>
            <dd>{WORK_META[work.group].label}</dd>
          </div>
          <div>
            <dt>希少度</dt>
            <dd>
              <span className={`badge b-${work.rarity}`}>{work.rarity}</span> {RNAME[work.rarity]}
            </dd>
          </div>
        </dl>
        <p className="desc">{work.desc}</p>
        <WorkTags tags={work.tags} />
        <div className="sheet-act">
          <WorkLink link={work.link} />
        </div>
      </div>
    </div>
  )
}
