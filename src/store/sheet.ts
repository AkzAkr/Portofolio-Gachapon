import { create } from 'zustand'
import type { Work } from '../content/works'

/**
 * Panel detail 説明書. opener disimpan supaya fokus bisa dikembalikan
 * ke elemen yang membuka panel saat ditutup.
 */
interface SheetState {
  work: Work | null
  opener: HTMLElement | null
  open: (w: Work, opener: HTMLElement | null) => void
  close: () => void
}

export const useSheet = create<SheetState>((set) => ({
  work: null,
  opener: null,
  open: (work, opener) => set({ work, opener }),
  close: () => set({ work: null }),
}))

export function closeSheetAndRestoreFocus(): void {
  const { work, opener, close } = useSheet.getState()
  if (!work) return
  close()
  if (opener && document.contains(opener)) opener.focus({ preventScroll: true })
}
