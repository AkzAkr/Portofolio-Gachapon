import { useEffect, useState } from 'react'

export function BackTop() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setShow(window.scrollY > window.innerHeight * 0.8)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <button
      className={`totop${show ? ' show' : ''}`}
      type="button"
      aria-label="Kembali ke atas"
      tabIndex={show ? 0 : -1}
      onClick={toTop}
    >
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="17" fill="#FFD426" stroke="#1B2559" strokeWidth="3" />
        <path d="M3 20a17 17 0 0 0 34 0z" fill="#E5382C" />
        <circle cx="20" cy="20" r="17" fill="none" stroke="#1B2559" strokeWidth="3" />
        <path d="M3 20h34" stroke="#1B2559" strokeWidth="2" />
        <path
          d="M13 20 20 13 27 20M20 13v13"
          fill="none"
          stroke="#1B2559"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="tt-lbl" aria-hidden="true">
        上へ
      </span>
    </button>
  )
}
