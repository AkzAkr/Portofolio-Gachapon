const ITEMS = [
  'ポートフォリオ 2026',
  'FRONT-END',
  'ROBLOX / LUAU',
  'DATA SCIENCE',
  'ガチャ 無料',
  'TERBUKA UNTUK PROYEK',
]

/** Satu putaran: item diapit bintang, sama seperti mockup. */
function Run() {
  return (
    <>
      {ITEMS.map((t) => (
        <span key={t}>
          {t}
          <span className="s">★</span>
        </span>
      ))}
    </>
  )
}

export function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="track">
        <Run />
        <Run />
      </div>
    </div>
  )
}
