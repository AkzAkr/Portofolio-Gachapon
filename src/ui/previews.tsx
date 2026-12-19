import type { Work } from '../content/works'

const CAL_ON = [3, 4, 9, 10, 11, 16]
const BARS = [40, 70, 55, 90, 65]

function Term() {
  return (
    <>
      <b className="ml w50" />
      <b className="ml w80" />
      <b className="ml w60" />
      <b className="mbtn" />
    </>
  )
}

function Typing() {
  return (
    <>
      <div className="mflash">Aa</div>
      <div className="msw">
        <b />
        <b className="c2" />
        <b className="cn" />
      </div>
    </>
  )
}

function Shop() {
  return (
    <>
      <div className="mrow">
        <b className="ml w60" />
        <b className="mp" />
      </div>
      <div className="mg3">
        <b className="mb" />
        <b className="mb c2" />
        <b className="mb" />
      </div>
      <b className="mbtn" />
    </>
  )
}

function Landing() {
  return (
    <>
      <b className="mhero" />
      <b className="ml w80" />
      <b className="ml w50" />
    </>
  )
}

function Calendar() {
  return (
    <>
      <div className="mcal">
        {Array.from({ length: 21 }, (_, i) => (
          <b key={i} className={CAL_ON.includes(i) ? 'on' : ''} />
        ))}
      </div>
      <b className="mbtn" />
    </>
  )
}

function Dash() {
  return (
    <>
      <div className="mrow">
        <b className="mst" />
        <b className="mst c2" />
      </div>
      <div className="mbars">
        {BARS.map((h) => (
          <b key={h} style={{ height: `${h}%` }} />
        ))}
      </div>
    </>
  )
}

function Cards({ kanji }: { kanji: string }) {
  return (
    <>
      <div className="mflash">{kanji}</div>
      <div className="mrow">
        <b className="mp" />
        <b className="mp c2" />
      </div>
    </>
  )
}

function System() {
  return (
    <>
      <div className="msw">
        <b />
        <b className="c2" />
        <b className="cn" />
        <b className="cy" />
      </div>
      <b className="mbtn" />
      <b className="ml w70" />
    </>
  )
}

const MOCKS: Record<string, (kanji: string) => React.JSX.Element> = {
  term: () => <Term />,
  typing: () => <Typing />,
  shop: () => <Shop />,
  landing: () => <Landing />,
  calendar: () => <Calendar />,
  dash: () => <Dash />,
  cards: (kanji) => <Cards kanji={kanji} />,
  system: () => <System />,
}

/** Jendela pratinjau proyek: tangkapan layar asli kalau ada, ilustrasi kalau tidak. */
export function Preview({ work }: { work: Work }) {
  const body = work.img ? (
    <div className="scr has-img">
      <img src={work.img} alt={`Tangkapan layar ${work.title}`} />
    </div>
  ) : (
    <div className="scr">{MOCKS[work.mock]?.(work.kanji) ?? null}</div>
  )
  return (
    <div className="win" aria-hidden={work.img ? 'false' : 'true'}>
      <div className="bar2">
        <i />
        <i />
        <i />
      </div>
      {body}
    </div>
  )
}
