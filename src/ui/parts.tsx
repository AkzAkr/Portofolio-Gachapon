import type { Work } from '../content/works'

export function WorkTags({ tags }: { tags: string[] }) {
  return (
    <div className="tags">
      {tags.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  )
}

export function WorkLink({ link }: { link: string }) {
  if (!link) return null
  return (
    <a className="btn btn-ghost btn-sm lnk" href={link} target="_blank" rel="noopener">
      Buka proyek ↗
    </a>
  )
}

export function DupNote({ dup }: { dup: boolean }) {
  if (!dup) return null
  return <p className="note">Kapsul ini sudah ada di koleksimu.</p>
}

export type { Work }
