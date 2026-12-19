import type { CSSProperties } from 'react'

interface Props {
  c1: string
  c2: string
  token: string
  kind?: 'shown' | 'closed' | 'big'
  open?: boolean
  wob?: boolean
  className?: string
}

/** Figur kapsul CSS (.cap di mockup). */
export function CapsuleFigure({ c1, c2, token, kind = 'shown', open, wob, className }: Props) {
  const cls = [
    'cap',
    kind,
    open ? 'open' : '',
    wob ? 'wob' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={cls} style={{ '--c1': c1, '--c2': c2 } as CSSProperties} aria-hidden="true">
      <div className="token">{token}</div>
      {kind === 'closed' || kind === 'big' ? (
        <>
          <div className="half top" />
          <div className="half bot" />
        </>
      ) : null}
      {kind === 'closed' ? <div className="q">?</div> : null}
    </div>
  )
}
