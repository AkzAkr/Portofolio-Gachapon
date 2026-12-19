import { useEffect, useRef, useState, type CSSProperties } from 'react'

/* Navbar "dock kapsul" (opsi B2): pil melayang di atas hero, menempel (sticky)
   saat scroll. Di layar sempit (<= 720px) menu menjadi tombol hamburger yang
   membuka panel kotak-kotak berwarna. Gaya ada di styles/header.css. */

const LINKS = [
  { id: 'karya', label: 'Karya', jp: '作品', c: 'var(--yellow)' },
  { id: 'profil', label: 'Profil', jp: '紹介', c: 'var(--pink)' },
  { id: 'skill', label: 'Skill', jp: '技能', c: 'var(--sky)' },
  { id: 'jejak', label: 'Jejak', jp: '経歴', c: 'var(--mint)' },
  { id: 'kontak', label: 'Kontak', jp: '連絡', c: 'var(--red)', hot: true },
] as const

const MOBILE = '(max-width: 720px)'

export function Header() {
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  // Scrollspy: tandai bagian yang sedang tampil.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.isIntersecting) setActive((e.target as HTMLElement).id)
        }
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    )
    LINKS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.5) setActive('')
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // Panel hamburger: tutup dengan Escape, klik di luar, atau saat layar melebar.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    const mq = window.matchMedia(MOBILE)
    const onMq = () => {
      if (!mq.matches) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    mq.addEventListener('change', onMq)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <header className={`dock${open ? ' is-open' : ''}`} ref={rootRef}>
      <div className="dock-bar">
        <a className="dock-logo" href="#atas" aria-label="Anang Ismail, ke atas" onClick={close}>
          <svg width="32" height="32" viewBox="0 0 30 30" aria-hidden="true">
            <circle cx="15" cy="15" r="12.5" fill="#2BB3AE" stroke="#1B2559" strokeWidth="2.5" />
            <path d="M2.5 15a12.5 12.5 0 0 0 25 0z" fill="#E5382C" />
            <circle cx="15" cy="15" r="12.5" fill="none" stroke="#1B2559" strokeWidth="2.5" />
            <path d="M2.5 15h25" stroke="#1B2559" strokeWidth="2" />
          </svg>
          Anang Ismail
        </a>

        <nav id="dock-menu" className="dock-nav" aria-label="Menu utama">
          {LINKS.map((l) => {
            const hot = 'hot' in l
            const cls = [hot ? 'hot' : '', active === l.id ? 'on' : ''].filter(Boolean).join(' ')
            return (
              <a
                key={l.id}
                href={`#${l.id}`}
                className={cls || undefined}
                style={{ '--c': l.c } as CSSProperties}
                aria-current={active === l.id ? 'true' : undefined}
                onClick={close}
              >
                <i aria-hidden="true" />
                <span>{l.label}</span>
                <b aria-hidden="true" lang="ja">
                  {l.jp}
                </b>
              </a>
            )
          })}
        </nav>

        <button
          ref={btnRef}
          className="dock-btn"
          type="button"
          aria-expanded={open}
          aria-controls="dock-menu"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true">
            <path
              d={open ? 'M4 4l12 12M16 4L4 16' : 'M3 5h14M3 10h14M3 15h14'}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </header>
  )
}
