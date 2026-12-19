import { useEffect, useRef, useState } from 'react'
import { parseHash, replaceFilter, type RouteState } from './lib/route'
import { useGacha } from './store/gacha'
import { useUi } from './store/ui'
import { AllWorks } from './ui/AllWorks'
import { BackTop } from './ui/BackTop'
import { Collection } from './ui/Collection'
import { Contact } from './ui/Contact'
import { Footer } from './ui/Footer'
import { Header } from './ui/Header'
import { Hero } from './ui/Hero'
import { Journey } from './ui/Journey'
import { Loader } from './ui/Loader'
import { Profile } from './ui/Profile'
import { ResultDialog } from './ui/ResultDialog'
import { Scrollbar } from './ui/Scrollbar'
import { SharedDefs } from './ui/SharedDefs'
import { Skills } from './ui/Skills'
import { Ticker } from './ui/Ticker'
import { WorkSheet } from './ui/WorkSheet'

export default function App() {
  const init = useGacha((s) => s.init)
  const view = useUi((s) => s.view)
  const [route, setRoute] = useState<RouteState>(() => parseHash())
  const prevRoute = useRef(false)
  const scrollRef = useRef(0)

  useEffect(() => {
    init()
  }, [init])

  // Sinkronkan atribut view (dibaca CSS untuk mode fallback).
  useEffect(() => {
    document.documentElement.dataset.view = view
  }, [view])

  // Route hash: daftarkan listener + simpan/pulihkan posisi scroll.
  // Simpan posisi DI listener (sinkron, sebelum layout berubah): saat route
  // aktif <main> unmount, halaman menyusut dan browser mem-clamp scrollY
  // tanpa event — posisi asli hilang kalau dibaca di effect.
  useEffect(() => {
    const onHash = () => {
      const next = parseHash()
      if (next.allWorks && !prevRoute.current) scrollRef.current = window.scrollY
      setRoute(next)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (route.allWorks && !prevRoute.current) {
      window.scrollTo({ top: 0, behavior: 'instant' })
    } else if (!route.allWorks && prevRoute.current) {
      window.scrollTo({ top: scrollRef.current, behavior: 'instant' })
    }
    prevRoute.current = route.allWorks
  }, [route.allWorks])

  const onFilter = (f: RouteState['filter']) => {
    replaceFilter(f)
    setRoute((r) => ({ ...r, filter: f }))
  }

  return (
    <>
      <SharedDefs />
      <Loader />
      {route.allWorks ? (
        <AllWorks filter={route.filter} onFilter={onFilter} />
      ) : (
        <>
          <div id="atas" />
          <Ticker />
          <Header />
          <main>
            <Hero />
            <Collection />
            <Profile />
            <Skills />
            <Journey />
            <Contact />
          </main>
          <Footer />
          <BackTop />
        </>
      )}
      <Scrollbar />
      <ResultDialog />
      <WorkSheet />
    </>
  )
}
