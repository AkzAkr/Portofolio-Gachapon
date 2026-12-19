import { WORKS } from '../content/works'

export function Footer() {
  return (
    <footer id="akhir" className="foot band" style={{ '--bg-c': 'var(--navy)', '--prev': 'var(--red)', color: 'var(--cream)' } as React.CSSProperties}>
      <div className="wrap foot-in">
        <div className="roll">
          <p className="roll-h">
            スタッフロール<small>Kredit</small>
          </p>
          <dl>
            <div>
              <dt>制作</dt>
              <dd>Anang Ismail</dd>
            </div>
            <div>
              <dt>出演</dt>
              <dd>{WORKS.filter((w) => w.featured).length} kapsul proyek di koleksi</dd>
            </div>
            <div>
              <dt>音響</dt>
              <dd>Web Audio API</dd>
            </div>
            <div>
              <dt>書体</dt>
              <dd>Dela Gothic One, Zen Maru Gothic, DotGothic16</dd>
            </div>
          </dl>
        </div>
        <span>© 2026 Anang Ismail</span>
        <span className="lbl">ご覧いただきありがとうございました</span>
        <a className="btn btn-main btn-sm" href="#atas">
          上へ ↑ Ke atas
        </a>
      </div>
    </footer>
  )
}
