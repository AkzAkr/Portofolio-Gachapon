type NoteSpec = { freq: number; at: number; dur: number; type: OscillatorType; vol: number; freq2?: number }

export class AudioEngine {
  private ac: AudioContext | null = null
  private flip = false
  enabled = true

  private ensure(): AudioContext | null {
    if (!this.enabled) return null
    try {
      if (!this.ac) {
        const Ctor =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!Ctor) return null
        this.ac = new Ctor()
      }
      if (this.ac.state === 'suspended') void this.ac.resume()
      return this.ac
    } catch {
      return null
    }
  }

  private tone(c: AudioContext, spec: NoteSpec): void {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = spec.type
    o.frequency.setValueAtTime(spec.freq, spec.at)
    if (spec.freq2) o.frequency.exponentialRampToValueAtTime(spec.freq2, spec.at + spec.dur)
    g.gain.setValueAtTime(spec.vol, spec.at)
    g.gain.exponentialRampToValueAtTime(0.0001, spec.at + spec.dur)
    o.connect(g)
    g.connect(c.destination)
    o.start(spec.at)
    o.stop(spec.at + spec.dur + 0.02)
  }

  rattle(): void {
    const c = this.ensure()
    if (!c) return
    const t = c.currentTime
    for (let i = 0; i < 10; i++) {
      this.tone(c, { freq: 170 + (i % 2) * 40, at: t + i * 0.085, dur: 0.05, type: 'square', vol: 0.05 })
    }
  }

  thunk(): void {
    const c = this.ensure()
    if (!c) return
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'sine'
    o.frequency.setValueAtTime(140, c.currentTime)
    o.frequency.exponentialRampToValueAtTime(45, c.currentTime + 0.22)
    g.gain.setValueAtTime(0.28, c.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.22)
    o.connect(g)
    g.connect(c.destination)
    o.start(c.currentTime)
    o.stop(c.currentTime + 0.24)
  }

  chime(rarity: 'N' | 'R' | 'SR' | 'SSR'): void {
    const c = this.ensure()
    if (!c) return
    const t = c.currentTime
    const notes: Record<string, number[]> = {
      N: [659, 880],
      R: [659, 880, 1109],
      SR: [523, 659, 784, 1047],
      SSR: [523, 659, 784, 1047, 1319, 1568],
    }
    notes[rarity].forEach((f, i) => {
      this.tone(c, { freq: f, at: t + i * 0.09, dur: 0.38, type: 'triangle', vol: 0.12 })
    })
  }

  /** Bel kereta berangkat (Journey). */
  bell(): void {
    const c = this.ensure()
    if (!c) return
    const t = c.currentTime
    ;[0, 0.15, 0.3, 0.45].forEach((d) =>
      this.tone(c, { freq: 1568, at: t + d, dur: 0.11, type: 'square', vol: 0.05 }),
    )
    this.tone(c, { freq: 80, at: t + 0.6, dur: 1.5, type: 'sawtooth', vol: 0.025, freq2: 55 })
  }

  /** Chime kereta tiba di stasiun (Journey). */
  stationChime(): void {
    const c = this.ensure()
    if (!c) return
    const t = c.currentTime
    this.tone(c, { freq: 880, at: t, dur: 0.25, type: 'triangle', vol: 0.12 })
    this.tone(c, { freq: 659, at: t + 0.28, dur: 0.4, type: 'triangle', vol: 0.12 })
  }

  /** Fanfare koleksi lengkap: arpeggio C5 → C6. */
  fanfare(): void {
    const c = this.ensure()
    if (!c) return
    const t = c.currentTime
    const notes = [523, 659, 784, 1047, 784, 1047, 1319, 1568]
    notes.forEach((f, i) => {
      this.tone(c, {
        freq: f,
        at: t + i * 0.095,
        dur: i === notes.length - 1 ? 0.6 : 0.22,
        type: 'triangle',
        vol: 0.13,
      })
    })
    this.tone(c, { freq: 262, at: t + notes.length * 0.095, dur: 0.7, type: 'sine', vol: 0.1 })
  }

  /** カンカン — bel palang kereta, bergantian nada tinggi-rendah. */
  kan(): void {
    const c = this.ensure()
    if (!c) return
    this.flip = !this.flip
    this.tone(c, { freq: this.flip ? 1568 : 1319, at: c.currentTime, dur: 0.16, type: 'sine', vol: 0.09 })
  }

  /** Klakson kereta. */
  horn(): void {
    const c = this.ensure()
    if (!c) return
    const t = c.currentTime
    this.tone(c, { freq: 392, at: t, dur: 0.45, type: 'triangle', vol: 0.08 })
    this.tone(c, { freq: 494, at: t, dur: 0.45, type: 'triangle', vol: 0.06 })
  }

  /** Gemuruh roda kereta. */
  rumble(): void {
    const c = this.ensure()
    if (!c) return
    const t = c.currentTime
    for (let i = 0; i < 28; i++) {
      this.tone(c, { freq: 55 + (i % 2) * 14, at: t + i * 0.09, dur: 0.07, type: 'square', vol: 0.04 })
    }
  }
}

export const audio = new AudioEngine()
