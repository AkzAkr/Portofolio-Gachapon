export function prefersReduced(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, prefersReduced() ? 0 : ms))
}
