import type { Work } from '../content/works'

export const STORAGE_KEY = 'gacha-owned-v1'

export function loadOwned(validIds: readonly number[]): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id): id is number => typeof id === 'number' && validIds.includes(id))
  } catch {
    return []
  }
}

export function saveOwned(ids: readonly number[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Penyimpanan gagal (diblokir/penuh) — halaman tetap berfungsi.
  }
}

export function workIds(works: readonly Work[]): number[] {
  return works.map((w) => w.id)
}
