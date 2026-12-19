/** Simbol SVG bersama (wajah, vending, kucing, tanaman, AC, bendera) — dirender sekali di App. */
const D = { fontFamily: 'var(--f-display)' } as const
const STROKE = {
  stroke: '#1B2559',
  strokeWidth: 3,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const

export function SharedDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <symbol id="f1" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="#5CC8F0" stroke="#1B2559" strokeWidth="4" />
          <path d="M6 60A54 54 0 0 0 114 60Z" fill="#FFFAF0" stroke="#1B2559" strokeWidth="4" />
          <circle cx="42" cy="44" r="5" fill="#1B2559" />
          <circle cx="78" cy="44" r="5" fill="#1B2559" />
          <path d="M44 74Q60 90 76 74" fill="none" stroke="#1B2559" strokeWidth="4" strokeLinecap="round" />
        </symbol>
        <symbol id="f2" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="#FFD426" stroke="#1B2559" strokeWidth="4" />
          <path d="M6 60A54 54 0 0 0 114 60Z" fill="#FFFAF0" stroke="#1B2559" strokeWidth="4" />
          <circle cx="46" cy="38" r="5" fill="#1B2559" />
          <circle cx="82" cy="38" r="5" fill="#1B2559" />
          <circle cx="62" cy="82" r="7" fill="none" stroke="#1B2559" strokeWidth="4" />
        </symbol>
        <symbol id="f3" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="#FF8FB1" stroke="#1B2559" strokeWidth="4" />
          <path d="M6 60A54 54 0 0 0 114 60Z" fill="#FFFAF0" stroke="#1B2559" strokeWidth="4" />
          <path d="M32 36L48 44L32 52M88 36L72 44L88 52" fill="none" stroke="#1B2559" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M44 80Q52 72 60 80Q68 88 76 80" fill="none" stroke="#1B2559" strokeWidth="4" strokeLinecap="round" />
        </symbol>
        <symbol id="f4" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="#8EE0B5" stroke="#1B2559" strokeWidth="4" />
          <path d="M6 60A54 54 0 0 0 114 60Z" fill="#FFFAF0" stroke="#1B2559" strokeWidth="4" />
          <path d="M32 48Q40 34 50 48M70 48Q80 34 88 48" fill="none" stroke="#1B2559" strokeWidth="4" strokeLinecap="round" />
          <path d="M42 72Q60 100 78 72Z" fill="#E5382C" stroke="#1B2559" strokeWidth="3" strokeLinejoin="round" />
        </symbol>

        <pattern id="bt1" x="14" y="24" width="20" height="38" patternUnits="userSpaceOnUse">
          <g stroke="#1B2559" strokeWidth="2" strokeLinejoin="round">
            <rect x="5" y="9" width="10" height="27" rx="3" fill="#8EE0B5" />
            <rect x="7" y="3" width="6" height="7" rx="1.5" fill="#1B2559" />
          </g>
        </pattern>
        <pattern id="bt2" x="14" y="70" width="20" height="38" patternUnits="userSpaceOnUse">
          <g stroke="#1B2559" strokeWidth="2" strokeLinejoin="round">
            <rect x="5" y="9" width="10" height="27" rx="3" fill="#FFD426" />
            <rect x="7" y="3" width="6" height="7" rx="1.5" fill="#1B2559" />
          </g>
        </pattern>
        <pattern id="bt3" x="14" y="116" width="20" height="38" patternUnits="userSpaceOnUse">
          <g stroke="#1B2559" strokeWidth="2" strokeLinejoin="round">
            <rect x="4" y="14" width="12" height="22" rx="2.5" fill="#E5382C" />
            <rect x="4" y="19" width="12" height="7" fill="#FFF8E6" />
          </g>
        </pattern>

        <symbol id="vm" viewBox="0 0 150 280">
          <g {...STROKE} strokeWidth={3.5}>
            <rect x="3" y="3" width="144" height="272" rx="10" style={{ fill: 'var(--vb,#E5382C)' }} />
            <rect x="12" y="12" width="126" height="156" rx="6" fill="#F4FBFF" />
          </g>
          <rect x="14" y="24" width="120" height="38" fill="url(#bt1)" />
          <rect x="14" y="70" width="120" height="38" fill="url(#bt2)" />
          <rect x="14" y="116" width="120" height="38" fill="url(#bt3)" />
          <g fill="#1B2559">
            <rect x="13" y="62" width="124" height="5" />
            <rect x="13" y="108" width="124" height="5" />
            <rect x="13" y="154" width="124" height="5" />
          </g>
          <path d="M20 14H60L20 74Z" fill="#fff" opacity=".45" />
          <g {...STROKE}>
            <rect x="14" y="180" width="56" height="32" rx="4" fill="#CDEBF3" />
            <path d="M28 204l3-9 4 4 4-4 3 9z" fill="#FF8FB1" strokeWidth={2} />
            <circle cx="102" cy="190" r="7" fill="#FFD426" />
            <circle cx="124" cy="190" r="7" fill="#8EE0B5" />
            <rect x="82" y="204" width="46" height="10" rx="3" fill="#FFF8E6" />
            <rect x="20" y="226" width="110" height="36" rx="6" fill="#1B2559" />
          </g>
        </symbol>

        <symbol id="cs" viewBox="0 0 60 72">
          <g {...STROKE}>
            <path d="M46 64Q62 62 56 42" fill="none" />
            <path d="M14 67Q10 38 30 36Q50 38 46 67Z" style={{ fill: 'var(--cf,#fff)' }} />
            <path d="M15 26L16 8L28 17ZM45 26L44 8L32 17Z" style={{ fill: 'var(--cf,#fff)' }} />
            <ellipse cx="30" cy="27" rx="16" ry="13" style={{ fill: 'var(--cf,#fff)' }} />
            <ellipse cx="39" cy="23" rx="6" ry="5" stroke="none" style={{ fill: 'var(--cp,transparent)' }} />
          </g>
          <g>
            <circle cx="24" cy="28" r="2.6" style={{ fill: 'var(--ce,#1B2559)' }} />
            <circle cx="36" cy="28" r="2.6" style={{ fill: 'var(--ce,#1B2559)' }} />
            <path d="M28 32h4l-2 2.5z" fill="#1B2559" />
          </g>
          <path d="M12 31H4M12 35L5 38M48 31h8M48 35l7 3" stroke="#1B2559" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </symbol>

        <symbol id="cl" viewBox="0 0 90 44">
          <g {...STROKE}>
            <path d="M80 38Q95 36 88 20" fill="none" />
            <path d="M12 41Q8 20 30 16H62Q82 18 80 41Z" style={{ fill: 'var(--cf,#fff)' }} />
            <path d="M11 18L12 3L22 11ZM33 18L32 3L22 11Z" style={{ fill: 'var(--cf,#fff)' }} />
            <ellipse cx="22" cy="25" rx="15" ry="12" style={{ fill: 'var(--cf,#fff)' }} />
            <ellipse cx="58" cy="26" rx="9" ry="7" stroke="none" style={{ fill: 'var(--cp,transparent)' }} />
          </g>
          <path d="M15 25q3 3 6 0M26 25q3 3 6 0" stroke="#1B2559" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M20 30h4l-2 2.4z" fill="#1B2559" />
        </symbol>

        <symbol id="pl" viewBox="0 0 70 110">
          <g {...STROKE}>
            <path d="M35 72C10 62 8 30 22 14C38 26 44 48 35 72Z" fill="#35A05F" />
            <path d="M35 72C58 60 66 36 56 18C40 28 28 48 35 72Z" fill="#2BB3AE" />
            <path d="M35 74C30 50 36 26 35 6C46 24 46 52 35 74Z" fill="#8EE0B5" />
            <path d="M15 76H55L50 106H20Z" style={{ fill: 'var(--pc,#FF8FB1)' }} />
            <rect x="10" y="70" width="50" height="10" rx="3" fill="#FFF8E6" />
          </g>
        </symbol>

        <symbol id="ac" viewBox="0 0 100 84">
          <g {...STROKE}>
            <rect x="3" y="3" width="94" height="78" rx="8" fill="#FFF8E6" />
            <circle cx="50" cy="42" r="30" fill="#CDEBF3" />
            <circle cx="50" cy="42" r="21" fill="none" />
            <circle cx="50" cy="42" r="11" fill="none" />
            <path d="M50 42 50 14M50 42 74 56M50 42 26 56" fill="none" />
            <circle cx="50" cy="42" r="4" fill="#1B2559" />
          </g>
        </symbol>

        <symbol id="bn" viewBox="0 0 50 130">
          <g {...STROKE}>
            <rect x="4" y="3" width="42" height="122" rx="8" fill="#E5382C" />
            <rect x="2" y="0" width="46" height="8" fill="#1B2559" />
          </g>
          <g fill="#FFF8E6" fontSize="26" textAnchor="middle" style={D}>
            <text x="25" y="42">ガ</text>
            <text x="25" y="72">チ</text>
            <text x="25" y="102">ャ</text>
          </g>
        </symbol>
      </defs>
    </svg>
  )
}
