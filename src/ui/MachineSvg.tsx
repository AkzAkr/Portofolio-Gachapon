import { forwardRef, useImperativeHandle, useRef, type CSSProperties } from 'react'
import { prefersReduced } from '../lib/motion'
const NAVY = '#1B2559'

const PAIRS: [string, string][] = [
  ['#2BB3AE', NAVY],
  ['#FFD426', '#E5382C'],
  ['#6D4FB3', '#2BB3AE'],
  ['#35A05F', '#FFD426'],
  ['#E5382C', NAVY],
  ['#FFF8E6', '#6D4FB3'],
  ['#2BB3AE', '#E5382C'],
]

const SPOTS: [number, number, number][] = [
  [62, 186, -20],
  [106, 188, 14],
  [150, 186, -8],
  [194, 188, 30],
  [238, 186, -34],
  [84, 152, 24],
  [128, 154, -16],
  [172, 152, 8],
  [216, 154, -28],
  [260, 152, 18],
  [106, 120, -12],
  [150, 118, 26],
  [194, 120, -22],
  [128, 88, 10],
  [172, 88, -30],
]

export interface MachineApi {
  spinKnob: () => void
  tumble: () => void
  setDrop: (c: [string, string]) => void
  animateDrop: () => Promise<void>
  dropToRest: () => void
  resetDrop: () => void
  /** Momen kapsul besar hanya ada di scene 3D — versi SVG tidak melakukan apa-apa. */
  reveal: (o: unknown) => Promise<void>
  resetReveal: () => void
}

interface Props {
  onPull: () => void
  hint: boolean
}

function capsuleSvgString(r: number, pair: [string, string], rot: number): string {
  return (
    `<g transform="rotate(${rot})">` +
    `<circle r="${r}" fill="${pair[0]}"/>` +
    `<path d="M${-r} 0A${r} ${r} 0 0 0 ${r} 0Z" fill="${pair[1]}"/>` +
    `<circle r="${r}" fill="none" stroke="${NAVY}" stroke-width="3"/>` +
    `<path d="M${-r} 0H${r}" stroke="${NAVY}" stroke-width="2"/>` +
    `<ellipse cx="${-r * 0.4}" cy="${-r * 0.45}" rx="${r * 0.22}" ry="${r * 0.11}" fill="#fff" opacity=".6" transform="rotate(-35 ${-r * 0.4} ${-r * 0.45})"/>` +
    `</g>`
  )
}

export const MachineSvg = forwardRef<MachineApi, Props>(function MachineSvg({ onPull, hint }, ref) {
  const spinRef = useRef<SVGGElement>(null)
  const pileRef = useRef<SVGGElement>(null)
  const dropRef = useRef<SVGGElement>(null)
  const knobRef = useRef<SVGGElement>(null)
  const dragRef = useRef({ dragging: false, last: 0, total: 0, moved: 0 })

  useImperativeHandle(ref, () => ({
    spinKnob() {
      if (prefersReduced()) return
      spinRef.current?.animate(
        [{ transform: 'rotate(0deg)' }, { transform: 'rotate(450deg)' }],
        { duration: 900, easing: 'cubic-bezier(.6,0,.3,1)' },
      )
    },

    tumble() {
      if (prefersReduced()) return
      const r = (n: number) => (Math.random() * 2 - 1) * n
      pileRef.current?.querySelectorAll('.bob').forEach((b) => {
        b.animate(
          [
            { translate: '0 0', rotate: '0deg' },
            { translate: `${r(7)}px ${r(6)}px`, rotate: `${r(50)}deg`, offset: 0.3 },
            { translate: `${r(7)}px ${r(6)}px`, rotate: `${r(50)}deg`, offset: 0.65 },
            { translate: '0 0', rotate: '0deg' },
          ],
          { duration: 900, easing: 'ease-in-out' },
        )
      })
    },

    setDrop(c) {
      const drop = dropRef.current
      if (!drop) return
      drop.innerHTML = capsuleSvgString(20, c, -12)
      drop.style.opacity = '1'
    },

    async animateDrop() {
      const drop = dropRef.current
      if (!drop) return
      const anim = drop.animate(
        [
          { transform: 'translateY(0)' },
          { transform: 'translateY(146px)', offset: 0.68, easing: 'ease-out' },
          { transform: 'translateY(128px)', offset: 0.84, easing: 'ease-in' },
          { transform: 'translateY(140px)' },
        ],
        { duration: 900, fill: 'forwards', easing: 'ease-in' },
      )
      await anim.finished
    },

    dropToRest() {
      const drop = dropRef.current
      if (!drop) return
      drop.style.transform = 'translateY(140px)'
    },

    resetDrop() {
      const drop = dropRef.current
      if (!drop) return
      drop.getAnimations().forEach((a) => a.cancel())
      drop.style.opacity = '0'
      drop.style.transform = ''
    },

    async reveal() {
      // Momen kapsul besar hanya di scene 3D.
    },

    resetReveal() {
      // Tidak ada di versi SVG.
    },
  }))

  const keyHandler = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onPull()
    }
  }

  /* drag tuas melingkar: akumulasi sudut, >=360deg memicu tarikan.
     Klik biasa ditekan bila pointer benar-benar memutar (anti dobel tarikan). */
  const onPointerDown = (e: React.PointerEvent<SVGGElement>) => {
    const knob = knobRef.current
    if (!knob) return
    const r = knob.getBoundingClientRect()
    const d = dragRef.current
    d.dragging = true
    d.moved = 0
    d.last = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2))
    knob.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent<SVGGElement>) => {
    const d = dragRef.current
    if (!d.dragging) return
    const knob = knobRef.current
    if (!knob) return
    const r = knob.getBoundingClientRect()
    const a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2))
    let delta = ((a - d.last) * 180) / Math.PI
    if (delta > 180) delta -= 360
    if (delta < -180) delta += 360
    d.last = a
    d.total += delta
    d.moved += Math.abs(delta)
    const spin = spinRef.current
    if (spin && !prefersReduced()) {
      spin.style.transform = `rotate(${d.total % 360}deg)`
    }
    while (Math.abs(d.total) >= 360) {
      d.total -= Math.sign(d.total) * 360
      d.moved = 999
      onPull()
    }
  }

  const endDrag = (e: React.PointerEvent<SVGGElement>) => {
    const d = dragRef.current
    if (!d.dragging) return
    d.dragging = false
    knobRef.current?.releasePointerCapture(e.pointerId)
  }

  const onClickSuppressed = (e: React.MouseEvent) => {
    if (dragRef.current.moved > 15) {
      e.stopPropagation()
      e.preventDefault()
      dragRef.current.moved = 0
      return
    }
    dragRef.current.moved = 0
    onPull()
  }

  return (
    <svg id="machine" viewBox="0 0 320 456" role="img" aria-label="Mesin gachapon berisi kapsul warna-warni">
      <defs>
        <clipPath id="domeClip">
          <path d="M36 208V112A96 96 0 0 1 132 16H188A96 96 0 0 1 284 112V208Z" />
        </clipPath>
      </defs>
      <rect x="52" y="428" width="50" height="22" rx="4" fill="#1B2559" />
      <rect x="218" y="428" width="50" height="22" rx="4" fill="#1B2559" />
      <rect x="30" y="206" width="260" height="228" rx="20" fill="#FFF8E6" stroke="#1B2559" strokeWidth="4" />
      <path d="M36 208V112A96 96 0 0 1 132 16H188A96 96 0 0 1 284 112V208Z" fill="#CDEBF3" />
      <g clipPath="url(#domeClip)">
        <g ref={pileRef} id="pile">
          {SPOTS.map((s, i) => (
            <g key={i} transform={`translate(${s[0]} ${s[1]})`}>
              <g
                className="bob"
                style={{ animationDelay: `-${(i * 0.37).toFixed(2)}s` } as CSSProperties}
              >
                <g transform={`rotate(${s[2]})`}>
                  <circle r="22" fill={PAIRS[i % PAIRS.length][0]} />
                  <path d="M-22 0A22 22 0 0 0 22 0Z" fill={PAIRS[i % PAIRS.length][1]} />
                  <circle r="22" fill="none" stroke={NAVY} strokeWidth="3" />
                  <path d="M-22 0H22" stroke={NAVY} strokeWidth="2" />
                  <ellipse
                    cx="-8.8"
                    cy="-9.9"
                    rx="4.84"
                    ry="2.42"
                    fill="#fff"
                    opacity="0.6"
                    transform="rotate(-35 -8.8 -9.9)"
                  />
                </g>
              </g>
            </g>
          ))}
        </g>
      </g>
      <path d="M58 100C60 68 80 44 108 34" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="7" strokeLinecap="round" />
      <path d="M36 208V112A96 96 0 0 1 132 16H188A96 96 0 0 1 284 112V208Z" fill="none" stroke="#1B2559" strokeWidth="4" strokeLinejoin="round" />
      <rect x="22" y="198" width="276" height="32" rx="10" fill="#FFD426" stroke="#1B2559" strokeWidth="4" />
      <rect x="82" y="276" width="44" height="104" rx="22" fill="#EADFC0" stroke="#1B2559" strokeWidth="3" />
      <path d="M64 434V410a40 40 0 0 1 80 0V434Z" fill="#1B2559" stroke="#1B2559" strokeWidth="4" strokeLinejoin="round" />
      <g fill="#1B2559">
        <circle cx="216" cy="398" r="2.8" />
        <circle cx="227" cy="398" r="2.8" />
        <circle cx="238" cy="398" r="2.8" />
        <circle cx="216" cy="409" r="2.8" />
        <circle cx="227" cy="409" r="2.8" />
        <circle cx="238" cy="409" r="2.8" />
      </g>
      <g transform="translate(104 270)">
        <g ref={dropRef} id="drop" style={{ opacity: 0 }} />
      </g>
      <rect x="56" y="242" width="208" height="36" rx="8" fill="#E5382C" stroke="#1B2559" strokeWidth="3" />
      <text className="svg-label" x="160" y="266" textAnchor="middle" fontSize="16" fill="#FFF8E6" letterSpacing="1.5">
        ガチャ PORTFOLIO
      </text>
      <text className="svg-label" x="71" y="294" textAnchor="middle" fontSize="12" fill="#1B2559">
        IN
      </text>
      <rect x="58" y="300" width="26" height="48" rx="13" fill="#1B2559" />
      <rect x="67" y="308" width="8" height="32" rx="4" fill="#0A0F2E" />
      <g
        ref={knobRef}
        className={hint ? 'knob hint' : 'knob'}
        id="knob"
        tabIndex={0}
        role="button"
        aria-label="Putar tuas gacha"
        transform="translate(222 332)"
        onClick={onClickSuppressed}
        onKeyDown={keyHandler}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <circle className="ring" r="60" fill="none" stroke="#2B5BE0" strokeWidth="4" strokeDasharray="6 5" />
        <circle r="50" fill="#C98A2B" stroke="#1B2559" strokeWidth="4" />
        <circle r="36" fill="#CDEBF3" stroke="#1B2559" strokeWidth="3" />
        <g className="spin" ref={spinRef}>
          <rect x="-28" y="-9" width="56" height="18" rx="9" fill="#FFD426" stroke="#1B2559" strokeWidth="3" />
        </g>
      </g>
    </svg>
  )
})
