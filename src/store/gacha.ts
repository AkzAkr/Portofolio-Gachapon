import { create } from 'zustand'
import { FEATURED_WORKS, WORKS, type Work } from '../content/works'
import { selectWork } from '../lib/rarity'
import { loadOwned, saveOwned } from '../lib/storage'

export type FlowState = 'idle' | 'turning' | 'dropping' | 'landing' | 'opening' | 'revealed'

export const DEFAULT_STATUS = 'Putar tuas untuk mendapat satu kapsul.'

interface GachaState {
  owned: number[]
  busy: boolean
  flow: FlowState
  status: string
  result: Work | null
  resultDup: boolean
  /** Hasil terakhir untuk kartu hasil di hero — tetap ada setelah overlay ditutup. */
  lastWork: Work | null
  lastDup: boolean
  newId: number | null
  hint: boolean
  soundOn: boolean
  pullRequest: number
  /** Naik tiap reset — dipakai Hero untuk mengembalikan mesin (kapsul jatuh, hint). */
  resetTick: number
  /** Naik saat koleksi jadi lengkap (commitResult atau openAll) — pemicu perayaan. */
  completeTick: number
  init: () => void
  setStatus: (s: string) => void
  beginPull: () => void
  commitResult: (w: Work, dup: boolean) => void
  requestPull: () => void
  openAll: () => void
  reset: () => void
  closeResult: () => void
  toggleSound: () => void
}

function featuredIds(): number[] {
  return FEATURED_WORKS.map((w) => w.id)
}

function isComplete(owned: readonly number[]): boolean {
  return featuredIds().every((id) => owned.includes(id))
}

function finalStatus(state: Pick<GachaState, 'owned'>, w: Work, dup: boolean): string {
  if (isComplete(state.owned) && !dup) {
    return 'Koleksi lengkap. Terima kasih sudah menjelajah.'
  }
  if (dup) return 'Sudah ada di koleksi. Putar lagi kalau mau.'
  return `Dapat: ${w.title} (${w.rarity})`
}

export const useGacha = create<GachaState>((set, get) => ({
  owned: [],
  busy: false,
  flow: 'idle',
  status: DEFAULT_STATUS,
  result: null,
  resultDup: false,
  lastWork: null,
  lastDup: false,
  newId: null,
  hint: true,
  soundOn: true,
  pullRequest: 0,
  resetTick: 0,
  completeTick: 0,

  init: () => {
    const ids = loadOwned(WORKS.map((w) => w.id))
    set({
      owned: ids,
      status: ids.length > 0 ? `Selamat datang kembali. Koleksimu: ${ids.length} dari ${FEATURED_WORKS.length}.` : DEFAULT_STATUS,
    })
  },

  setStatus: (s) => set({ status: s }),

  beginPull: () => {
    set({ busy: true, flow: 'turning', status: 'Berputar…', hint: false })
  },

  commitResult: (w, dup) => {
    const owned = dup ? get().owned : [...get().owned, w.id]
    saveOwned(owned)
    const complete = !dup && isComplete(owned)
    set({
      owned,
      busy: false,
      flow: 'revealed',
      result: w,
      resultDup: dup,
      lastWork: w,
      lastDup: dup,
      newId: dup ? null : w.id,
      status: finalStatus({ owned }, w, dup),
      completeTick: complete ? get().completeTick + 1 : get().completeTick,
    })
  },

  requestPull: () => set((s) => ({ pullRequest: s.pullRequest + 1 })),

  openAll: () => {
    const ids = featuredIds()
    const wasComplete = isComplete(get().owned)
    saveOwned(ids)
    set({
      owned: ids,
      newId: null,
      status: 'Semua kapsul terbuka. Lihat koleksi di bawah.',
      completeTick: wasComplete ? get().completeTick : get().completeTick + 1,
    })
  },

  reset: () => {
    saveOwned([])
    set((s) => ({
      owned: [],
      result: null,
      lastWork: null,
      lastDup: false,
      newId: null,
      hint: true,
      flow: 'idle',
      status: 'Koleksi dikosongkan. Putar tuas untuk mulai lagi.',
      resetTick: s.resetTick + 1,
    }))
  },

  closeResult: () => set({ result: null, flow: 'idle' }),

  toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
}))

/** Ambil kapsul sesuai aturan (tanpa duplikat sampai koleksi lengkap). Murni untuk tes. */
export function pickFor(owned: readonly number[], rand = Math.random): Work {
  return selectWork(FEATURED_WORKS, owned, rand)
}
