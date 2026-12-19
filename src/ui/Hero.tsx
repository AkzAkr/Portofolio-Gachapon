import { useCallback, useEffect, useRef, type CSSProperties } from 'react'
import { FEATURED_WORKS } from '../content/works'
import { audio } from '../lib/audio'
import { prefersReduced, sleep } from '../lib/motion'
import { selectWork } from '../lib/rarity'
import { sfxWord } from '../lib/sfx'
import { useGacha } from '../store/gacha'
import { MachineSvg, type MachineApi } from './MachineSvg'
import { useReveal } from './useReveal'

const SFX_PULL = 'ガチャッ!'
const SFX_ROLL = 'ゴロン'

const rv = (i: number) => ({ '--i': i }) as CSSProperties

/** Kapsul kecil dekoratif yang "lepas" di sekitar mesin. */
function LooseCapsule({ c1, c2, className }: { c1: string; c2: string; className: string }) {
  return (
    <svg
      className={`hc-fc ${className}`}
      viewBox="-24 -24 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <g transform="rotate(-20)">
        <circle r="22" fill={c1} />
        <path d="M-22 0A22 22 0 0 0 22 0Z" fill={c2} />
        <circle r="22" fill="none" stroke="#1B2559" strokeWidth="3" />
        <path d="M-22 0H22" stroke="#1B2559" strokeWidth="2" />
        <ellipse
          cx="-8.8"
          cy="-9.9"
          rx="4.84"
          ry="2.42"
          fill="#fff"
          opacity=".6"
          transform="rotate(-35 -8.8 -9.9)"
        />
      </g>
    </svg>
  )
}

export function Hero() {
  const heroRef = useRef<HTMLDivElement>(null)
  useReveal(heroRef)
  const machineRef = useRef<MachineApi>(null)
  const busy = useGacha(s => s.busy)
  const status = useGacha(s => s.status)
  const hint = useGacha(s => s.hint)
  const soundOn = useGacha(s => s.soundOn)

  const pull = useCallback(async () => {
    const store = useGacha.getState()
    if (store.busy) return
    const work = selectWork(FEATURED_WORKS, store.owned)
    const dup = store.owned.includes(work.id)
    store.beginPull()
    audio.rattle()
    sfxWord(SFX_PULL, document.getElementById('knob'), 0, -64, -8)
    const machine = machineRef.current
    machine?.resetDrop()
    machine?.resetReveal?.()
    machine?.spinKnob()
    machine?.tumble()
    await sleep(900)
    machine?.setDrop(work.c)
    if (prefersReduced()) {
      machine?.dropToRest()
      machine?.resetReveal?.()
    } else {
      await machine?.animateDrop()
    }
    audio.thunk()
    sfxWord(SFX_ROLL, document.getElementById('drop'), 74, -10, 7)
    useGacha.getState().setStatus('Kapsul jatuh. Membuka…')
    await sleep(350)
    useGacha.getState().commitResult(work, dup)
  }, [])

  useEffect(() => {
    let lastPull = useGacha.getState().pullRequest
    let lastReset = useGacha.getState().resetTick
    return useGacha.subscribe(s => {
      if (s.pullRequest !== lastPull) {
        lastPull = s.pullRequest
        void pull()
      }
      if (s.resetTick !== lastReset) {
        lastReset = s.resetTick
        machineRef.current?.resetDrop()
      }
    })
  }, [pull])

  const openAll = useCallback(() => {
    const store = useGacha.getState()
    if (store.busy) return
    store.openAll()
    document.getElementById('karya')?.scrollIntoView({
      behavior: prefersReduced() ? 'auto' : 'smooth',
      block: 'start',
    })
  }, [])

  const toggleSound = useCallback(() => {
    const store = useGacha.getState()
    const next = !store.soundOn
    audio.enabled = next
    store.toggleSound()
  }, [])

  return (
    <div className="hc" ref={heroRef}>
      <div className="wrap hc-in">
        <div className="hc-copy">
          <div className="hc-pw" data-rv="l" style={rv(1)}>
            <div className="hc-pill">
              <div className="hc-pl">
                <p className="hc-tag">作品集 · PORTOFOLIO 2026</p>
                <p className="hc-hi">Halo, saya</p>
                <h1 className="hc-name" aria-label="Anang Ismail">
                  <span>ANANG</span>
                  <span>ISMAIL</span>
                </h1>
              </div>
              <div className="hc-seam" aria-hidden="true" />
              <div className="hc-pr">
                <span className="hc-kanji" aria-hidden="true">
                  作
                </span>
                <span className="hc-kar">= KARYA</span>
              </div>
              <i className="hc-gloss" aria-hidden="true" />
            </div>
          </div>

          <div className="hc-sub" data-rv style={rv(3)}>
            <p className="hc-lede">
              Creative developer dan game programmer, mahasiswa Teknik Informatika. Setiap karya
              tersimpan dalam kapsul, putar tuasnya dan lihat apa yang keluar.
            </p>
            <div className="hc-cta">
              <button
                className="btn btn-main"
                id="pull"
                type="button"
                onClick={pull}
                disabled={busy}
              >
                Putar tuas
              </button>
              <button
                className="btn btn-sub"
                id="openAll"
                type="button"
                onClick={openAll}
                disabled={busy}
              >
                Buka semua karya
              </button>
              <button
                className="btn btn-sub btn-sm"
                id="snd"
                type="button"
                aria-pressed={soundOn}
                onClick={toggleSound}
              >
                Suara: {soundOn ? 'nyala' : 'mati'}
              </button>
            </div>
          </div>
        </div>

        <div className="hc-stage" data-rv="u" style={rv(2)}>
          <LooseCapsule c1="#FFD426" c2="#E5382C" className="hc-fc1" />
          <LooseCapsule c1="#6D4FB3" c2="#FF8FB1" className="hc-fc2" />
          <span className="hc-sticker" aria-hidden="true">
            無料 GRATIS
          </span>
          <MachineSvg ref={machineRef} onPull={pull} hint={hint} />
          <div className="hc-ui">
            <p className="status" id="status" aria-live="polite">
              {status}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
