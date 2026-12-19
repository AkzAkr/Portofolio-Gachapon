export type AllWorksFilter = 'semua' | 'unggulan' | 'umum' | 'game'

const FILTER_KEYS: AllWorksFilter[] = ['semua', 'unggulan', 'umum', 'game']

export interface RouteState {
  allWorks: boolean
  filter: AllWorksFilter
}

/** Baca route dari location.hash: '#/proyek' aktif, filter via '#/proyek?unggulan'. */
export function parseHash(): RouteState {
  const h = window.location.hash
  if (!h.startsWith('#/proyek')) return { allWorks: false, filter: 'semua' }
  const f = h.split('?')[1] as AllWorksFilter | undefined
  return { allWorks: true, filter: f && FILTER_KEYS.includes(f) ? f : 'semua' }
}

/** Tulis hash filter tanpa memicu scroll atau entri history baru. */
export function replaceFilter(filter: AllWorksFilter): void {
  try {
    const h = filter === 'semua' ? '#/proyek' : `#/proyek?${filter}`
    history.replaceState(null, '', h)
  } catch {
    /* history gagal: state lokal tetap jalan */
  }
}

/** Pindah route hash tanpa aksi native: fragment "#/proyek" tidak ada di DOM,
    lompatan default browser (smooth ke atas) akan merusak posisi scroll tersimpan. */
export function navHash(ev: { preventDefault(): void }, hash: string): void {
  ev.preventDefault()
  try {
    history.pushState(null, '', hash)
  } catch {
    location.hash = hash
    return
  }
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

/** Balik ke portofolio utama: hapus hash, beri tahu listener route. */
export function navToPortfolio(): void {
  try {
    history.pushState(null, '', location.pathname + location.search)
  } catch {
    try {
      history.replaceState(null, '', location.pathname + location.search)
    } catch {
      /* abaikan */
    }
  }
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
