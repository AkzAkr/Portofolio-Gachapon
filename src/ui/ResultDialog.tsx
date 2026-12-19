import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { epOf, type Work } from '../content/works'
import { audio } from '../lib/audio'
import { confettiStyle, makeConfetti, type ConfettiPiece } from '../lib/confetti'
import { prefersReduced } from '../lib/motion'
import { RNAME } from '../lib/rarity'
import { sfxWord } from '../lib/sfx'
import { useGacha } from '../store/gacha'
import { CapsuleFigure } from './CapsuleFigure'
import { DupNote, WorkLink, WorkTags } from './parts'

const SFX_WORD: Record<Work['rarity'], string> = {
  N: 'ポン',
  R: 'パァッ',
  SR: 'キラーン',
  SSR: 'ドーン!!',
}

export function ResultDialog() {
  const result = useGacha((s) => s.result)
  const resultDup = useGacha((s) => s.resultDup)
  const [open, setOpen] = useState(false)
  const [fancy, setFancy] = useState(false)
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([])
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const rarRef = useRef<HTMLParagraphElement>(null)

  const close = useCallback(() => {
    useGacha.getState().closeResult()
    document.getElementById('pull')?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!result) return
    const reduce = prefersReduced()
    const isFancy = result.rarity === 'SR' || result.rarity === 'SSR'
    const withFancy = !reduce && isFancy
    const reveal = () => {
      setOpen(true)
      audio.chime(result.rarity)
      sfxWord(SFX_WORD[result.rarity], rarRef.current, 0, -46, -6)
      if (withFancy) setConfetti(makeConfetti(result.rarity))
    }
    setOpen(false)
    setFancy(withFancy)
    setConfetti([])
    const t = window.setTimeout(reveal, reduce ? 0 : 900)
    return () => window.clearTimeout(t)
  }, [result])

  useEffect(() => {
    if (!result) return
    closeBtnRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [result, close])

  if (!result) return null

  const vars = { '--c1': result.c[0], '--c2': result.c[1] } as CSSProperties

  return (
    <div
      className={`ov r-${result.rarity}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="ov-rays" aria-hidden="true" />
      {fancy && <div className="ov-focus" aria-hidden="true" />}
      {fancy && <div className="ov-band" aria-hidden="true" />}
      <div className={`ov-box${open ? ' in' : ''}`} role="dialog" aria-modal="true" aria-labelledby="ovTitle" style={vars}>
        <p className="ov-rar" ref={rarRef}>
          ★ {result.rarity} ★<small>{RNAME[result.rarity].toUpperCase()}</small>
        </p>
        <CapsuleFigure
          kind="big"
          c1={result.c[0]}
          c2={result.c[1]}
          token={result.kanji}
          open={open}
          wob={!open}
        />
        <div className="ov-card">
          <div className="zrow">
            <span className="no">No.{result.no}</span>
            <span className={`badge b-${result.rarity}`}>{result.rarity}</span>
          </div>
          <p className="ep">{epOf(result)}</p>
          <h3 id="ovTitle">{result.title}</h3>
          <p className="cat">
            {result.cat} · {result.status}
          </p>
          <p className="desc">{result.desc}</p>
          <WorkTags tags={result.tags} />
          <WorkLink link={result.link} />
          <DupNote dup={resultDup} />
        </div>
        <div className="ov-actions">
          <button
            className="btn btn-main"
            type="button"
            onClick={() => {
              close()
              useGacha.getState().requestPull()
            }}
          >
            Putar lagi
          </button>
          <button className="btn btn-sub" type="button" ref={closeBtnRef} onClick={close}>
            Lihat koleksi
          </button>
        </div>
      </div>
      {confetti.length > 0 && (
        <div className="confetti" aria-hidden="true">
          {confetti.map((c, i) => (
            <i key={i} style={confettiStyle(c)} />
          ))}
        </div>
      )}
    </div>
  )
}
