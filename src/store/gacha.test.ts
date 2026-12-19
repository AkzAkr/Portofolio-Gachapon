import { beforeEach, describe, expect, it } from 'vitest'
import { FEATURED_WORKS, WORKS } from '../content/works'
import { DEFAULT_STATUS, pickFor, useGacha } from '../store/gacha'

const FEATURED_IDS = FEATURED_WORKS.map((w) => w.id)

beforeEach(() => {
  useGacha.setState({
    owned: [],
    busy: false,
    flow: 'idle',
    status: DEFAULT_STATUS,
    result: null,
    resultDup: false,
    newId: null,
    lastWork: null,
    lastDup: false,
    hint: true,
    soundOn: true,
    pullRequest: 0,
    resetTick: 0,
    completeTick: 0,
  })
  localStorage.clear()
})

describe('pickFor', () => {
  it('tidak mengembalikan kapsul yang sudah dimiliki', () => {
    // miliki semua kapsul kecuali Terminal Hacker (id 5); undian harus mengembalikannya
    const w = pickFor(FEATURED_IDS.filter((id) => id !== 5))
    expect(w.id).toBe(5)
  })

  it('pool gacha hanya proyek unggulan', () => {
    for (let i = 0; i < 30; i++) {
      expect(FEATURED_IDS).toContain(pickFor([]).id)
    }
  })

  it('hasil selalu bagian dari daftar karya', () => {
    const w = pickFor([])
    expect(WORKS.map((x) => x.id)).toContain(w.id)
  })
})

describe('store', () => {
  it('init memuat koleksi dari localStorage', () => {
    localStorage.setItem('gacha-owned-v1', JSON.stringify([1, 2]))
    useGacha.getState().init()
    expect(useGacha.getState().owned).toEqual([1, 2])
    expect(useGacha.getState().status).toContain('Selamat datang kembali')
  })

  it('init aman kalau localStorage kosong', () => {
    useGacha.getState().init()
    expect(useGacha.getState().owned).toEqual([])
    expect(useGacha.getState().status).toBe(DEFAULT_STATUS)
  })

  it('commitResult menambah koleksi dan menyiapkan hasil', () => {
    const w = WORKS[0]
    useGacha.getState().commitResult(w, false)
    const s = useGacha.getState()
    expect(s.owned).toEqual([w.id])
    expect(s.result?.id).toBe(w.id)
    expect(s.resultDup).toBe(false)
    expect(s.newId).toBe(w.id)
    expect(s.busy).toBe(false)
    expect(s.flow).toBe('revealed')
    expect(s.status).toContain(`Dapat: ${w.title}`)
  })

  it('commitResult dengan duplikat tidak mengubah koleksi', () => {
    useGacha.setState({ owned: [1] })
    useGacha.getState().commitResult(WORKS[0], true)
    const s = useGacha.getState()
    expect(s.owned).toEqual([1])
    expect(s.resultDup).toBe(true)
    expect(s.newId).toBe(null)
    expect(s.status).toBe('Sudah ada di koleksi. Putar lagi kalau mau.')
  })

  it('status khusus saat koleksi lengkap lewat tarikan terakhir', () => {
    const last = WORKS[4].id
    useGacha.setState({ owned: FEATURED_IDS.filter((id) => id !== last) })
    useGacha.getState().commitResult(WORKS[4], false)
    expect(useGacha.getState().status).toBe('Koleksi lengkap. Terima kasih sudah menjelajah.')
  })

  it('completeTick naik sekali saat koleksi jadi lengkap lewat tarikan', () => {
    const last = WORKS[4].id
    useGacha.setState({ owned: FEATURED_IDS.filter((id) => id !== last), completeTick: 0 })
    useGacha.getState().commitResult(WORKS[4], false)
    expect(useGacha.getState().completeTick).toBe(1)
    useGacha.getState().commitResult(WORKS[0], true)
    expect(useGacha.getState().completeTick).toBe(1)
  })

  it('openAll membuka semua unggulan tanpa gacha', () => {
    useGacha.getState().openAll()
    const s = useGacha.getState()
    expect(s.owned).toEqual(FEATURED_IDS)
    expect(s.status).toContain('Semua kapsul terbuka')
  })

  it('openAll dan reset menyimpan perubahan ke localStorage', () => {
    useGacha.getState().openAll()
    expect(JSON.parse(localStorage.getItem('gacha-owned-v1') ?? '[]')).toEqual(FEATURED_IDS)
    useGacha.getState().reset()
    expect(JSON.parse(localStorage.getItem('gacha-owned-v1') ?? '[]')).toEqual([])
  })

  it('openAll tidak memicu perayaan bila sudah lengkap', () => {
    useGacha.setState({ owned: FEATURED_IDS, completeTick: 0 })
    useGacha.getState().openAll()
    expect(useGacha.getState().completeTick).toBe(0)
  })

  it('commitResult menyimpan lastWork/lastDup untuk kartu hasil hero', () => {
    const w = WORKS[1]
    useGacha.getState().commitResult(w, false)
    let s = useGacha.getState()
    expect(s.lastWork?.id).toBe(w.id)
    expect(s.lastDup).toBe(false)
    useGacha.setState({ owned: [w.id] })
    useGacha.getState().commitResult(w, true)
    s = useGacha.getState()
    expect(s.lastWork?.id).toBe(w.id)
    expect(s.lastDup).toBe(true)
  })

  it('reset menaikkan resetTick agar hero menyetel ulang mesin', () => {
    const before = useGacha.getState().resetTick
    useGacha.setState({ owned: [1] })
    useGacha.getState().reset()
    expect(useGacha.getState().resetTick).toBe(before + 1)
  })

  it('reset mengosongkan koleksi dan mengembalikan petunjuk tuas', () => {
    useGacha.setState({ owned: [1, 2], hint: false })
    useGacha.getState().reset()
    const s = useGacha.getState()
    expect(s.owned).toEqual([])
    expect(s.result).toBe(null)
    expect(s.hint).toBe(true)
    expect(s.status).toContain('Koleksi dikosongkan')
  })

  it('requestPull menaikkan penanda permintaan tarikan', () => {
    const before = useGacha.getState().pullRequest
    useGacha.getState().requestPull()
    expect(useGacha.getState().pullRequest).toBe(before + 1)
  })

  it('menyimpan koleksi ke localStorage', () => {
    useGacha.getState().commitResult(WORKS[2], false)
    expect(JSON.parse(localStorage.getItem('gacha-owned-v1') ?? '[]')).toEqual([WORKS[2].id])
  })
})
