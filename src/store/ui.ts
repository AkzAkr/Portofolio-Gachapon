import { create } from 'zustand'
import { decideView, type View } from '../lib/env'

interface UiState {
  view: View
  loaderDone: boolean
  setView: (v: View) => void
  setLoaderDone: () => void
}

export const useUi = create<UiState>((set) => ({
  view: decideView(),
  loaderDone: false,
  setView: (view) => set({ view }),
  setLoaderDone: () => set({ loaderDone: true }),
}))
