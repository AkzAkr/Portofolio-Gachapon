# DECISIONS.md

Catatan keputusan untuk proyek Portofolio Gachapon 3D. Sumber kebenaran: `context.md`.
Referensi tampilan/perilaku: `mockup-reference.html` (jangan diubah).

## Stack dan versi (pinned exact)

| Paket | Versi | Catatan |
|---|---|---|
| react / react-dom | 18.3.1 | sesuai context.md (React 18) |
| zustand | 5.0.3 | state gacha + kamera |
| typescript | 5.8.3 | strict |
| vite | 6.3.5 | build |
| @vitejs/plugin-react | 4.4.1 | |
| vitest | 3.1.4 | tes unit (jsdom 26.0.0) |
| eslint | 9.24.0 | flat config + typescript-eslint 8.29.1 |
| prettier | 3.5.3 | singleQuote, tanpa semi |
| three, @react-three/fiber, @react-three/drei, @react-three/rapier, @react-three/postprocessing | — | diinstall di Tahap 2, versi eksak sesuai tabel kompatibilitas |
| gsap | — | diinstall saat dibutuhkan (Tahap 4) |

### Ditambahkan di Tahap 2 (pinned exact)

| Paket | Versi | Catatan |
|---|---|---|
| three | 0.180.0 | dipilih aman untuk drei 9.x (bukan 0.186) |
| @react-three/fiber | 8.18.0 | v8 = React 18; v9 butuh React 19 |
| @react-three/drei | 9.122.0 | terpasang, belum diimpor (chunk tetap kecil); dipakai mulai Tahap 4/5 |
| @types/three | 0.180.0 | dev |

## Keputusan

- **Scaffold manual**, bukan wizard `create-vite`, karena folder proyek berisi file referensi
  (`context.md`, `mockup-reference.html`, `Portofolio Gachapon.html`) dan wizard akan menolak
  folder non-kosong.
- **`Portofolio Gachapon.html`** di root adalah salinan minified dari mockup — tidak dipakai sebagai
  referensi, hanya `mockup-reference.html`.
- **Tema:** CSS saja (`prefers-color-scheme` + `data-theme`), sama seperti mockup. Switcher tema UI
  belum dibuat (mockup tidak punya) — mengikuti tema pengguna.
- **Prettier:** `singleQuote`, tanpa `semi`, `trailingComma: all`.
- **Script `check`:** `tsc --noEmit && eslint .`; `build` = `tsc --noEmit && vite build`.
- **Skema data:** tipe `Work` menambah field `mock: string` (kunci gambar pratinjau ilustrasi dari
  konstanta `MOCK` di mockup). Dibutuhkan untuk kartu koleksi ketika `img` kosong; akan tetap dipakai
  di mode fallback 2D.
- **Overlay hasil:** mockup menyimpan `.ov` di DOM dengan atribut `hidden`, tetapi CSS-nya
  `display:flex` mengalahkan `[hidden]` sehingga overlay gelap selalu terlihat (tint di atas hero)
  dan memblokir klik di Chromium. Port React merender overlay secara kondisional (hanya saat ada
  hasil). Perilaku saat overlay terbuka identik; perbedaan hanya pada keadaan tertutup, di mana
  versi React yang benar.

## Insiden lingkungan (npm + TLS)

- Node 24.15.0 (OpenSSL 3.5.5) di jaringan ini sering gagal unduhan tarball npm dengan
  `ERR_SSL_CIPHER_OPERATION_FAILED` / `ERR_SSL_WRONG_VERSION_NUMBER` (TLS korup di tengah stream;
  bukan masalah proxy — semua konfigurasi proxy kosong).
- Solusi yang terbukti:
  1. `NODE_OPTIONS=--tls-max-v1.2` (env var per perintah, bukan perubahan sistem).
  2. `npm install --ignore-scripts` untuk menghindari postinstall yang gagal saat unduhan flaky.
  3. Tarball `@esbuild/win32-x64@0.25.12` (optional dep yang diam-diam dilewati npm saat flake)
     diunduh manual via PowerShell (retry 8x) lalu diekstrak ke `node_modules\@esbuild\win32-x64`.
- Konsekuensi: jika `npm install`/`npm ci` dijalankan ulang di mesin ini, esbuild binary bisa hilang
  lagi → ulangi langkah 2–3 di atas. `.npmrc` sementara (npmmirror) sudah dibuang.
- PowerShell/`.NET` HTTP juga sesekali flaky ("decryption operation failed") → gunakan retry kecil
  untuk unduhan manual.

## Ide lanjutan (jangan dikerjakan sebelum diminta)

- (kosong, dari context.md bagian 14)

## Hasil verifikasi Tahap 0 + 1
- `npm run check` (tsc strict + eslint) bersih; `npm run build` sukses.
- Ukuran bundle awal: JS 172.56 kB (gzip **55.88 kB**) — di bawah anggaran 120 kB gzip.
- Tes unit: **24 lulus** (undian berbobot, tanpa duplikat sampai koleksi lengkap, duplikat setelah
  lengkap, localStorage rusak/diblokir tidak crash, store: init/commit/openAll/reset).
- Uji fungsional Playwright (headless Chromium):
  - Tarik tuas → overlay hasil muncul → Esc dan klik latar menutup → fokus kembali.
  - 8 tarikan berturut-turut → koleksi 6/6 di localStorage `gacha-owned-v1` → semua kartu terbuka.
  - "Mulai ulang" mengosongkan koleksi.
  - Tanpa scroll horizontal di 1280/768/400 px; konsol tanpa error.
- Perbandingan visual 1280 px & 400 px, tema terang + gelap: identik dengan mockup, kecuali quirk
  `.ov` di atas (versi React lebih benar).
- Yang belum (untuk Tahap 2+): lapisan 3D, tombol "Lewati intro", deteksi fallback WebGL, tier
  kualitas, SEO lengkap (OG image, JSON-LD), preloader.

## Hasil verifikasi Tahap 2 (kerangka 3D)

- **Dependensi:** install npm via jaringan flaky gagal total (8+ percobaan `ERR_SSL_CIPHER_
  OPERATION_FAILED`). Pipa alternatif yang terbukti: `npm install --package-lock-only` (metadata
  masih lolos) → daftar tarball kurang dibaca dari lock + indeks `_cacache` → tarball diunduh via
  PowerShell (`Invoke-WebRequest` + retry) → `npm cache add <file>` → `npm install --offline`.
  Tercatat di bagian insiden TLS di atas.
- **Struktur baru:** `src/lib/env.ts` (deteksi WebGL, perangkat lemah, mode ringan, decideView),
  `src/lib/scroll.ts`, `src/store/ui.ts` (view 3d/fallback), `src/store/quality.ts` (tier + DPR),
  `src/scene/{Experience,CameraRig,Corridor,scenes}`, `src/ui/SkipIntro.tsx`.
- **Keputusan Tahap 2:**
  - Kamera: `CatmullRomCurve3` 7 titik + kurva lookAt terpisah, damp λ=4, parallax pointer ±0.25
    hanya `(pointer: fine)` dan tanpa reduced-motion.
  - `frameloop='never'` saat `document.hidden`; `webglcontextlost` → `preventDefault` + pindah
    fallback (belum ada pesan ramah — ditambahkan nanti bersama preloader).
  - Saat mode 3D: latar `body` transparan, konten HTML diberi `z-index:1`, teks hero/judul/footer
    dipaksa terang agar terbaca di atas lorong gelap. **Sementara** — penataan visual per adegan
    dilakukan di Tahap 5.
  - Tombol "Lewati intro" dipindah dari posisi fixed ke dalam blok copy hero: versi fixed
    menutupi nav "Kontak" pada 1280px. Tetap terlihat sejak detik pertama.
  - Hook debug `window.__cam()` hanya aktif saat `import.meta.env.DEV` — untuk verifikasi posisi
    kamera via Playwright; tidak ada di build produksi.
- **Bundle:** JS awal 174.87 kB (gzip **56.84 kB**, anggaran <120 ✓); chunk `Experience` lazy
  844 kB (gzip **227.15 kB**, anggaran <700 ✓, drei belum diimpor). Peringatan Vite "chunk >500 kB"
  diharapkan — akan dipecah (manualChunks) di Tahap 6 jika perlu.
- **Tes unit:** 24 lulus (tidak berubah). **Playwright 13/13 lulus:** view 3d default, canvas ada,
  chunk lazy termuat, kamera z 7→-36 via scroll (damp settle ±0.01), skip intro → fallback +
  persist di localStorage, reduced-motion → fallback, `--disable-webgl` → fallback dan halaman 2D
  tetap berfungsi, konsol tanpa error. Screenshot 1280px dan 400px: tanpa scroll horizontal
  (scrollWidth 400), teks terbaca di atas scene.
- **Yang belum (Tahap 3+):** mesin 3D prosedural, kapsul fisika Rapier, tuas interaktif, momen
  kapsul sinematik, rak/konter/slot koin 3D, pascaproses, tier otomatis, maskot, preloader, SEO.


## Tahap 3 - Mesin 3D, kapsul fisika, tuas (selesai)

- **Komponen baru:** `src/scene/{Machine,Lever,CapsulePile,PhysicsPile,DevHud}.tsx`,
  `src/scene/pileState.ts`, `src/store/machine3d.ts` (jembatan API mesin 3D untuk Hero),
  tombol "Buka mode 3D" di Footer (`#btn3d`).
- **Mesin prosedural** dari primitif: kaki navy, badan krem RoundedBox, pita kuning, papan
  merah (teks "GACHA PORTFOLIO" ditunda - butuh file font Dela Gothic One di /public,
  dikerjakan di Tahap 6), slot koin + koin, pipa keluar, kubah kaca.
- **Kubah kaca pakai opacity + clearcoat, BUKAN transmission.** Transmission (tier high)
  menyebabkan "GPU stall due to ReadPixels" dan fps anjlok di perangkat lunak render;
  dipilih opacity 0.25 untuk semua tier. Keputusan performa, visual masih kaca mainan.
- **Fisika:** rapier dipasang via pipa offline (rapier-compat 0.14.0, nested di
  @react-three/rapier; jangan import top-level 0.12). Kolider kubah = lantai kuboid +
  12 dinding kuboid membentuk silinder (tanpa trimesh cekung, sesuai context.md 7.6).
  Kapsul: body dinamis bola + 2 InstancedMesh hemisfer (warna pasangan dari WORKS,
  `work.c`). Jumlah per tier 60/36/20. Fisika `paused` saat kamera di luar zona mesin.
- **BUG kunci "unreachable" (wasm trap) saat unmount:** React menjalankan cleanup unmount
  pohon terhapus DARI PARENT DULU, jadi `Physics` membebaskan dunia wasm sebelum cleanup
  `CapsulePile` - semua `world.removeRigidBody` trap. Solusi: `pileState.ts` flag `dead`
  yang di-set di cleanup `PhysicsPile` (parent); `CapsulePile` melewati penghapusan bila
  dunia sudah mati (benda mati bersama dunia). Kasus re-run effect dengan dunia hidup
  (ganti tier) tetap menghapus normal.
- **Tuas:** drag melingkar memakai SUDUT LAYAR 2D sekitar pivot yang diproyeksikan
  (bukan `e.point` di permukaan bola - tidak stabil). Kumulatif >= 345 derajat memicu
  alur tarik (toleransi jari). Pointer capture r3f (e.target.setPointerCapture) dipakai
  agar drag tetap menerima event di luar kenop. Keyboard: tombol "Putar tuas" HTML.
- **Mode 3D: overlay HTML `pointer-events: none`** pada `main`, `.band`, `.foot` agar
  drag tuas sampai ke canvas; tombol/link di dalamnya tetap `pointer-events: auto`.
  Tanpa ini pointerdown tersedot elemen HTML transparan di atas canvas.
- **Uji drag:** lingkaran drag harus berpusat di PIVOT (bukan kenop - kenop offset 0.19
  dari pivot; pusat salah membuat sudut osilasi). Hook dev `window.__pivot()` ditambahkan
  di samping `window.__lever()`.
- **Chunk:** `PhysicsPile` dipisah lazy dari `Experience` - wasm rapier hanya dimuat saat
  mesin terlihat. Bundle: JS awal 175.83 kB (gzip 57.00), Experience gzip 230.40,
  PhysicsPile gzip 770.25. **Deviasi anggaran 3D: total ~1,000 kB gzip > 700 kB** -
  wasm rapier (~770 kB gzip) inheren besar; dimitigasi dengan chunk terpisah yang dimuat
  lazy setelah interaksi. Dicatat sebagai deviasi disengaja (context.md 8.1).
- **fps di headless (SwiftShader) ~4-5:** bukan ukuran GPU nyata; verify memperlakukan
  fps sebagai informatif (harus > 0). Validasi >= 30 fps tier medium menunggu cek di
  GPU nyata (browser pemilik). Tier tetap 'high' di dev headless.
- **Tes:** 24 unit lulus. **Playwright Tahap 3: 14/14 lulus** (view 3d, kamera dekat mesin
  z=-5.9, panel 3D, SVG disembunyikan, HUD, fps>0, tarik via panel, hook tuas, drag 360
  -> overlay hasil, skip -> fallback, SVG kembali, tombol buka 3D, balik 3D tanpa reload,
  konsol bersih). Regresi Tahap 2: 13/13 tetap lulus.
- **Visual (screenshot):** overlay hasil muncul di atas scene; sinar rarity R tampil;
  koleksi ter-update. Penataan akhir HTML di atas scene masih tumpang-tindih - itu tugas
  Tahap 5.
- **Yang belum (Tahap 4+):** momen kapsul sinematik penuh (kamera dolly-in, dutch angle,
  konfeti 3D, sinar per rarity di scene 3D - saat ini efek hasil masih 2D dari mode
  fallback), lorong/rak/konter/slot koin, pascaproses, tier otomatis, maskot, preloader,
  papan nama berteks, SEO.

## Tahap 4 - Momen kapsul sinematik (selesai)

- **Komponen baru:** `src/scene/DropSequence.tsx` (kapsul besar + token + sinar + konfeti),
  `src/store/cine.ts` (pose kamera sinematik + `CINE_DROP`). `machine3d.ts` diperluas:
  `reveal(RevealOpts) -> Promise` (resolve saat kapsul terbelah) + `resetReveal()`.
- **Urutan alur 3D (Hero.pull):** turning 900 ms (rattle + spinKnob + tumble) -> dropping 900 ms
  (kamera mulai dolly-in) -> thunk -> landed 350 ms -> reveal: grow 350 ms + sway 900 ms + split
  500 ms -> commitResult -> dialog hasil (pre-reveal 900 ms di ResultDialog). Total ~4.7 s;
  bagian "opening" sedikit lebih panjang dari spec 900 ms karena split 3D - disengaja.
- **Pose sinematik** (CINE_DROP): pos (-1.35, 0.95, -6.9), look (-1.3, 0.8, -7.7), roll 0.07 rad
  (dutch angle). CameraRig damp (lambda 4) ke pose selama cine aktif; setelah dialog ditutup,
  damp kembali ke jalur scroll (flag `released` sampai jarak < 0.05 lalu kontrol langsung).
- **BUG: cine dilepas terlalu dini.** Subscription awal melepas cine setiap kali state berubah
  selagi `result` masih null (sebelum commit). Perbaikan: lepas hanya pada TRANSISI
  result non-null -> null (dialog benar-benar ditutup).
- **Efek per rarity di 3D:** sinar PointLight warna rarity (N krem, R teal, SR ungu, SSR kuning)
  dengan lonjakan intensitas (1.4/2.2/3/4) lalu meredup 1.6 s. Konfeti InstancedMesh (box
  0.03) SR 32 / SSR 60 warna sesuai spec, skala per tier: high 100%, medium 60%, low 0.
  Umur partikel 3 s. Token kanji: silinder + CanvasTexture (Dela Gothic One/DotGothic16,
  digambar ulang setelah document.fonts.ready) - dekoratif; teks penting tetap di dialog HTML.
- **MachineApi (SVG) diberi stub no-op** `reveal/resetReveal` supaya alur pull satu file untuk
  kedua mode tanpa percabangan tipe.
- **Reduced-motion:** cine tidak diaktifkan, reveal dilewati (resetReveal), langsung commitResult
  -> dialog timeout 0. Playwright: context reduced_motion=reduce memang jatuh ke fallback 2D
  (tanpa canvas) - verify menguji fallback + dialog cepat, bukan kamera.
- **Catatan perilaku:** kalau pengguna menarik tuas saat scroll jauh dari mesin, kamera tetap
  dibawa ke mesin selama momen (sesuai adegan 3), lalu kembali ke jalur.
- **Hook debug dev:** `window.__reveal()` (phase/confetti/visible) di samping `__cam`/`__lever`/
  `__pivot`. Hanya aktif saat import.meta.env.DEV.
- **Hasil:** Playwright Tahap 4 **10/10** (dolly-in, reveal hold, kamera kembali, busy guard,
  konfeti SSR 60, dialog SSR, reduced-motion 3 cek, konsol bersih). Regresi: Tahap 3 14/14,
  Tahap 2 13/13. 24 tes unit lulus. check bersih. Bundle: awal 176.25 kB (gzip 57.17),
  Experience 860.43 kB (gzip 232.26, +2 kB dari DropSequence), PhysicsPile tetap 770.24 gzip.
- **Yang belum (Tahap 5+):** lorong/rak/konter/slot koin 3D, penataan overlay HTML per adegan
  (tumpang-tindih yang dilihat pemilik di 1.png/2.png), pascaproses (bloom untuk sinar), tier
  otomatis, maskot 3D, preloader, papan nama mesin berteks, SEO.

## Tahap 5 — Lorong, rak, konter, slot koin (selesai)

Komponen baru: `Corridor` (ditulis ulang: lantai 14×70, dinding, plafon, dinding ujung
z=-40.2, 2 LampTube, 4 MiniMachine di baris hero, MonumentCapsule melayang di z=-16),
`NeonSign` (papan "ガチャ PORTFOLIO" z=-5.2, opacity mengikuti scroll mentah 0.02-0.12 +
flicker), `Shelf` (rak 6 slot di kanan z=-24, terhubung store gacha via `__shelf`),
`Counter` (konter + papan keahlian di kiri z=-31), `CoinSlot` (kotak surat + koin z=-38.4),
`Mascot` (lonjak tiap 3.4 s, kedip 4.6 s), `props.tsx` (MiniMachine/WallLabel/LampTube,
geometri & material level modul, dibagikan), `textTex.ts` (`makeTextTexture` +
`tokenTexture`; DropSequence ikut memakainya).

- **Pemetaan anchor -> kamera (`scrollSceneT`):** pemetaan sepotong-sepotong
  scrollY -> t kurva CAM dengan jangkar offsetTop #karya/#profil/#kontak ->
  t 0.719 (z=-24.3) / 0.8835 (z=-31.4) / 1. Alasan: `getPointAt` berbasis arclength,
  z tidak linear terhadap t; tanpa ini anchor mendarat di z yang salah. Ditata ulang
  saat scrollHeight berubah.
- **Kurva LOOK pakai pemetaan t TERPISAH (`scrollLookT`):** arclength kurva LOOK
  (berkelok kiri-kanan) tidak sinkron dengan CAM; titik "menoleh ke rak" tercapai di
  t≈0.59 padahal kamera tiba di adegan 4 pada t=0.719, sehingga rak keluar frame.
  Solusi: fraksi jangkar LOOK dihitung runtime dari `LOOK.getLengths()` (kontrol ke-4
  dan ke-5) lalu diset ke `setLookAnchorTs`. LOOK kini: menatap mesin -> monumen ->
  RAK (kanan, 1.9,1.1,-23.8) -> KONTER (kiri, -1.9,1.1,-31.2) -> slot koin.
  Adegan 4-5 benar-benar "menyamping sepanjang rak" sesuai spec 7.2.
- **Anggaran lampu per tier (spec 8.2):** high = ambient + spot mesin + merah hero
  [0,3.4,-2] i12 d7 + teal rak [2.3,2.8,-23.5] i20 d9 + krem konter [0.5,3,-33.5] i22
  d11 (4 lampu); medium = 3 (tanpa krem); low = 2 (spot+merah). Tanpa lampu tambahan
  dari komponen adegan.
- **Overlay HTML per adegan:** Canvas dipindah ke `.canvas-shell` (fixed, z=0) tanpa
  style inline; panel bagian jadi kartu krem mengambang (max-width 520 px), #karya di
  kiri, #profil di kanan agar bersebelahan dengan rak/konter 3D-nya; `.reveal` (kartu
  hasil inline hero) disembunyikan via CSS khusus mode 3D (dialog hasil menggantikan);
  padding-bottom 96 px di `.wrap` supaya konten tak tertutup gpanel; gpanel mode 3D
  menempel kanan-bawah (≥1024 px, max-width 620 px) supaya tidak menutup panel hero.
  Fallback 2D tidak terpengaruh (semua aturan dikunci `[data-view='3d']`).
- **Artefak SwiftShader (bukan bug):** strip terang di tepi bawah tangkapan layar
  headless ternyata artefak compositor SwiftShader, dibuktikan lewat bisect seluruh
  child scene + raycast + eksperimen tint. Tangkapan GPU nyata (1.png/2.png pemilik)
  bersih. Jangan kejar lagi.
- **Hook debug dev baru:** `__shelf()` (status 6 slot), `__scene` (scene mentah THREE
  untuk probe/bisect).
- **Verifikasi:** `verify_tahap5.py` 12/12 (panel per adegan, anchor->kamera, shelf
  kosong/penuh, konsol). Bisect piksel membuktikan rak mendominasi frame adegan 4
  (244k px) dan konter adegan 5 (504k px), slot koin tidak bocor ke frame adegan 4.
  Regresi: Tahap 2 13/13, Tahap 3 14/14, Tahap 4 10/10, 24 tes unit. check bersih.
- **Bundle:** awal 176.26 kB (gzip 57.18), CSS 23.17 kB (gzip 5.94), Experience
  871.80 kB (gzip 235.15, +2.5 kB dari semua prop Tahap 5), PhysicsPile 770.25 gzip.
- **Skrip verifikasi lama disesuaikan (ekspektasi, bukan kode):** scroll adegan mesin
  kini `0.42 * offsetTop #karya` (dulu 0.3 * max saat pemetaan masih linear) karena
  anchor #karya sekarang tepat di adegan rak.
- **Yang belum (Tahap 6):** pascaproses (Bloom/Vignette), tier kualitas otomatis
  (PerformanceMonitor), preloader dengan persen, SEO/OG image, poles maskot, audit
  Lighthouse, tes memori 20 tarik.


## Tahap 6 — Poles dan performa (selesai)

Dependensi baru (eksak): `@react-three/postprocessing@2.19.1` + `postprocessing@6.37.8`
(peer: r3f ^8, three >=0.157 <0.181 — cocok dengan three 0.180). Terpasang lewat
workaround TLS (npmmirror + `npm cache add` + `--offline`); transitive `n8ao` ikut
terpasang (opsional, tak dipakai).

- **Pascaproses (`scene/Effects.tsx`):** high = Bloom + Vignette (multisampling 4),
  medium = Bloom saja (multisampling 0), low = tanpa pascaproses (spec 8.2).
- **Pelajaran Bloom:** threshold berbasis luminance bekerja di buffer HDR — nilai
  0.55/0.85 membuat badan mesin krem (luminance 4+ dekat spotlight) ikut meledak.
  Threshold akhir 1.1 + smoothing 0.3 + intensitas 0.45/0.3: hanya titik terpanas
  (neon, emissive) yang menyala. Verifikasi visual low vs high lewat probe
  (`__tierSet` hook dev) + diff piksel.
- **Perbaikan eksposur lama:** spotlight mesin 80/decay 1.6 membuat close-up mesin
  overexposed putih (sudah ada sejak Tahap 3, baru terlihat jelas). Sekarang 40/1.9 —
  badan krem terbaca di jarak dekat dan jauh.
- **Tier otomatis (`AutoTier`):** warm-up 2 dtk (kompilasi shader) lalu jendela 3 dtk;
  fps rata-rata < 40 (dan tab visible) -> `stepDown()` satu tingkat; sesi yang sama
  tidak pernah naik; jendela terlalu panjang (> 11 dtk, tab tidak aktif) dibuang tanpa
  hukuman. `store/quality.ts` dapat `stepDown()`. Hook dev baru: `__tier()`,
  `__tierSet(t)`.
- **Preloader (`ui/Preloader.tsx`):** adegan 0 — kapsul besar berputar (CSS, hormati
  reduced-motion), persen milstone nyata (8 = React siap, 70 = chunk Experience +
  Canvas created, 100 = dua frame pertama tergambar -> `sceneReady`), tombol
  "Lewati intro" selalu ada. Persen dianimasikan lewat rAF + ref (tanpa setState per
  frame). Fade-out 450 ms. Kembali dari fallback ke 3D mengulang status muat
  (`useUi.setView`).
- **SEO (`index.html`):** Open Graph + Twitter Card (og.jpg 1200x630 dari adegan
  mesin, diri-sendiri, crop 20 px artefak SwiftShader), JSON-LD `Person`, theme-color.
  URL domain masih placeholder `portfolio-gachapon.vercel.app` — TODO ganti setelah
  deploy. og.jpg 88 kB di `public/`.
- **Visibility:** sudah ada sejak sebelumnya (frameloop `never` saat tab hidden);
  AutoTier dilindungi dari jendela stale.
- **Verifikasi:** `verify_tahap6.py` (baru) 5/5 — 20 tarik beruntun: heap 52.2 MB ->
  52.2 MB (+0%), koleksi lengkap di tarik ke-6 dengan pesan duplikat, undian lanjut
  berjalan, konsol bersih. Regresi: Tahap 2 13/13, Tahap 3 14/14, Tahap 4 10/10
  (ekspektasi konfeti kini mengikuti `__tier()` karena tier otomatis di headless
  SwiftShader), Tahap 5 12/12, 24 tes unit, check bersih.
- **Bundle:** awal 177.91 kB (gzip 57.66), CSS 24.34 kB (gzip 6.16), Experience
  937.63 kB (gzip 251.10, +16 gzip dari postprocessing), PhysicsPile 770.25 gzip.
  Catatan: total chunk 3D (321 gzip + PhysicsPile 770) melampaui anggaran 700 gzip
  di context.md 8.1 — PhysicsPile = rapier-compat dengan wasm inline (~2 MB min);
  sudah lazy-loaded hanya saat tarik pertama. Keputusan: diterima untuk sekarang;
  alternatif (rapier wasm sebagai aset terpisah / engine lain) dicatat di ide lanjutan.
- **Lighthouse ≥ 85 (mobile)** belum diukur di lingkungan ini (butuh Chrome GPU
  nyata); ditandai manual di README nanti.
- **Yang belum (Tahap 7):** ganti data contoh dengan data asli (menunggu pemilik),
  README (cara jalan, ganti konten, deploy Vercel), daftar hal yang belum selesai.


## Mode "sembunyikan UI" (tambahan atas permintaan pemilik)

Permintaan: pemilik ingin melihat model 3D tanpa terhalang panel HTML. Dipilih opsi
mode sembunyikan UI (bukan kamera bebas). Implementasi:

- **`ui/SoloToggle.tsx`:** tombol kecil kanan-bawah (di atas area gpanel, z=45),
  hanya dirender di mode 3D. Label berganti "Sembunyikan UI" <-> "Tampilkan UI";
  `aria-pressed`.
- **State:** `useUi.hideUi` + `toggleHideUi`. Tidak disimpan (alat bantu sesaat);
  otomatis mati saat pindah ke fallback.
- **Atribut:** `App` menyetel `data-ui-hidden='1'` di `<html>`; CSS menembak
  `[data-view='3d'][data-ui-hidden='1'] :is(header.top, .ticker, main, .band,
  footer.foot, .gpanel, .skip-intro, .devhud)` dengan `visibility: hidden`
  (BUKAN display) — tinggi halaman tak berubah sehingga scroll tetap menggerakkan
  kamera sepanjang lorong untuk melihat semua adegan.
- **Esc** mengembalikan UI (listener hanya aktif saat hideUi). Dialog hasil tetap
  tampil bila tarik dipicu (tuas keyboard) saat UI tersembunyi.
- **Verifikasi:** `verify_solo.py` 19/19 — tombol ada, 7 elemen tersembunyi, canvas
  tetap, kamera bergerak saat tersembunyi (z=-24 di anchor #karya), Esc + tombol
  mengembalikan, fallback mereset, diff visual 532k px, konsol bersih. Regresi:
  Tahap 3 14/14, Tahap 5 12/12, 24 tes unit. Bundle: +0.8 kB awal (57.86 gzip),
  CSS +0.08 gzip.


## Pivot: mode 2D jadi satu-satunya mode (keputusan pemilik)

Pemilik memutuskan menghentikan konsep 3D sinematik (context.md bagian 7) dan
kembali ke versi mockup 2D biasa. Prioritas instruksi pemilik > dokumen.
Mockup 2D (Tahap 1) sudah teruji dan identik dengan mockup-reference.html,
sehingga pivot ini tidak membangun ulang apa pun. Tampilan berikutnya akan
mengikuti mockup baru yang akan dikirim pemilik.

Dihapus permanen (tanpa git, atas persetujuan eksplisit pemilik):
- `src/scene/` seluruhnya (Experience, CameraRig, Corridor, Machine, CapsulePile,
  PhysicsPile, Lever, DropSequence, Shelf, Counter, CoinSlot, Mascot, NeonSign,
  Effects, props, textTex, DevHud, pileState, scenes, dsb.)
- `src/store/quality.ts`, `cine.ts`, `machine3d.ts`, `src/lib/scroll.ts`
- `src/ui/Preloader.tsx`, `SoloToggle.tsx`, `SkipIntro.tsx`
- Dependensi: three, @types/three, @react-three/fiber, @react-three/drei,
  @react-three/rapier, @react-three/postprocessing, postprocessing.
- CSS: seluruh blok [data-view='3d'], .gpanel, .canvas-shell, .preloader*,
  .solo-toggle, .devhud, .skip-intro, .btn3d, aturan per-adegan Tahap 5.
- Meta OG/Twitter tidak lagi menyebut "3D".

Perubahan yang tersisa: `lib/env.ts` (decideView selalu 'fallback'), `store/ui.ts`
(tanpa sceneReady/loadProgress/hideUi), `Hero.tsx` (alur pull tanpa jalur 3D),
`App.tsx` (tanpa Suspense/Preloader/SoloToggle), `Footer.tsx` (tanpa "Buka mode 3D").

Verifikasi:
- Skrip baru `verify_2donly.py` 13/13 PASS: view fallback default, tanpa jejak 3D,
  mesin SVG + tombol putar, koleksi 6 kartu, alur pull menghasilkan kartu hasil,
  localStorage diblokir tetap jalan, tanpa scroll horizontal 400px, tema gelap,
  konsol bersih. (Dua FAIL awal hanya salah kriteria skrip: `main section` = 2
  karena hero bukan <section>, dan grid koleksi bernama .zcard.)
- 24 tes unit, `check`, `build` lulus. Bundle: 1 chunk 172,90 kB (gzip 55,95),
  CSS 19,79 kB (gzip 5,33). Chunk 3D (251,10 gzip) dan rapier (770,24 gzip)
  hilang dari build.
- og.jpg baru 1200x630 ditangkap dari tampilan 2D (159,6 kB).

Catatan teknis: memulai dev server dengan Start-Process + RedirectStandardOutput
membuat sesi PowerShell tidak selesai (tool terlihat "aborted") padahal server
hidup. Verifikasi berikut cukup mengasumsikan server dari sesi sebelumnya atau
memakai pola lepas handle (Start-Process -PassThru, log tanpa redirect).


## Fase B: adopsi penuh mockup baru (Mockup-new.html)

Pemilik mengirim `Mockup-new.html` (adegan jalanan pop siang hari: langit biru,
gingham lantai, vending machines, kucing, mesin gachapon kanan) dan memilih
adopsi penuh 1:1 dengan syarat "harus mirip". `Mockup-new.html` menjadi sumber
kebenaran tampilan baru; tidak dimodifikasi. Tema: terang saja (CSS mockup baru
tidak punya tema gelap; `[data-theme='dark']` port tetap ada di tokens.css
tetapi tidak diaktifkan di UI). Data asli dipakai langsung (email
anangismail57@gmail.com, GitHub/LinkedIn/Roblox, 6 proyek nyata dari mockup).

Port per bagian (fidelitas 1:1, id elemen mockup dipertahankan):
- `SharedDefs.tsx` — semua `<symbol>` (f1-f4, bt1-3, vm, cs, cl, pl, ac, bn)
  dirender sekali di App; dipakai lintas komponen via `<use>`.
- `Header` (5 nav --c), `Ticker` (Run ×2, item + ★ .s), `Hero` (scene jalanan:
  StreetDecor, MidDecor, RevealCard, sfxWord ガチャッ!/ゴロン), `ResultDialog`
  (SFX_WORD per rarity, fokus band SR/SSR, konfeti makeConfetti), `Collection`
  (2 shelf via SHELVES, sh-item is-open/new/sel), `WorkSheet` (説明書,
  spec 4 baris, Esc + backdrop), `Profile` (Meishi flip/swap salin email,
  ph-frame TODO ganti svg → img), `Skills` (bento 4 bc + 13 ikon inline),
  `Journey` (peta jejak: relayout, auto-ride IO 0.45, onPj → sheet bila owned
  else ping 'Putar tuas dulu'), `Contact` (tiket + salin email + fallback
  seleksi #mail), `Footer` (staff roll 4 dl, latar navy).
- Id/pemilih dipertahankan agar CSS mockup bisa dipakai apa adanya: #pull,
  #openAll, #snd, #reset, #mcFlip, #mcSwap, #ride, #mail, #machine, #knob,
  #drop, #pile, #reveal, #shop, #led, #rail, #kline, #train, #mc.

Perubahan store (`gacha.ts`):
- + `resetTick` (naik saat reset) — Hero subscribe untuk machine.resetDrop.
- + `lastWork`/`lastDup` (diisi commitResult) — kartu hasil hero tetap ada
  setelah overlay ditutup (bug ditemukan lewat probe: memakai `result` membuat
  kartu hilang; `result` dikosongkan saat dialog ditutup).
- Fix: `openAll()` dan `reset()` kini memanggil `saveOwned` (sebelumnya tidak
  persist). Fix `sheet.ts`: closeSheetAndRestoreFocus memakai
  `useSheet.getState()`.

Verifikasi Fase B:
- `npm run check`, 27/27 tes unit (4 tes baru: persist openAll/reset,
  lastWork/lastDup, resetTick), `npm run build` PASS — 1 chunk 212,06 kB
  (gzip 66,02) + CSS 57,69 kB (gzip 13,08), tanpa chunk 3D.
- `probe_faseb.py` 42/42 PASS: struktur, pull + overlay + Esc + fokus,
  buka semua + sheet, meishi flip + clipboard email, jejak ride (JL03 on +
  stamp + label + sheet proyek), kontak tersalin, footer roll, 400px tanpa
  scroll-x, reduced-motion ov langsung, konsol bersih.
- Screenshot berdampingan 1280px & 400px: mock vs app terlihat setara.
- `index.html`: theme-color #FFF6DC, description disesuaikan (front-end,
  Roblox Luau, data science). og.jpg diregen 1200x630 dari tampilan baru
  (dsf 1, quality 85, 186 kB).


## Polish animasi (permintaan pemilik: "biar interaktif dan bagus")

Tambahan animasi tanpa dependensi baru (CSS + hook kecil). Semua
transform/opacity agar 60fps; hormati `prefers-reduced-motion`.

- **Scroll-reveal** (`ui/useReveal.ts`, baru): elemen ber-atribut `data-rv`
  disembunyikan lalu dimunculkan (`.rin`) saat masuk viewport (IO
  `rootMargin -10%` bawah, sekali saja), stagger via `--i` (60ms per item),
  keyframe `rvin` spring `cubic-bezier(.2,1.6,.4,1)` 0.5s. Tanpa JS /
  reduced-motion: class tidak dipasang, elemen langsung terlihat. Setelah
  animasi selesai class dibersihkan (`.rved`) via `animationend` (filter
  `target===el && animationName==='rvin'` agar tidak bentrok dengan hover
  transform). Dipasang di: judul bagian, kartu koleksi (sh-item, stagger per
  rak), papan rak, bento skill, meishi + kolom profil, 4コマ, tiket kontak,
  deck + stasiun + banner next di 経歴.
- **Draw-on rel 経歴**: `.k-line` mendapat `.rv-line` (scaleX(0)/scaleY(0) di
  mobile) via JS hanya bila bukan reduced-motion; IO terpisah (threshold 0.12)
  menambah `.railin` → keyframe `railgrow`/`railgrowy` 1.1s. Terpisah dari IO
  auto-ride (0.45) supaya waktu jelas.
- **Scrollspy nav**: IO `rootMargin -40%/-55%` di Header; pill bagian aktif
  dapat `.on` (scale 1.1 + rotate -1°). Di atas hero (`scrollY < 50vh`) tidak
  ada yang aktif. State lokal Header (tanpa store baru).
- **Micro-interaction**: kartu koleksi terbuka lift saat hover/focus; kartu
  terkunci wiggle (reuse keyframe `wobble`); kartu `.new` kilau sweep sekali
  (`.win::after`, `overflow:hidden`); bento `.bc` lift + ikon `.ic` miring;
  tiket kontak melayang saat hover; tombol sosial lift; `.nav a:active`
  "ditekan"; ticker berhenti saat hover.
- **Count-up** `No.xxx` di kartu hasil hero (`useNoCountUp`, rAF 450ms,
  easing cubic-out; skip reduced-motion).
- **Guard reduced-motion** eksplisit di akhir blok baru (kill-switch global
  lama sudah ada; tambahan ini mengembalikan opacity/transform elemen reveal
  agar tidak ada yang tertinggal tak terlihat).

Verifikasi:
- `probe_anim.py` 15/15 PASS: .rv terpasang awal, reveal + cleanup (.rved),
  scrollspy `#skill`, `.railin` + rel computed scaleX(1), stasiun reveal,
  kereta terposisi, count-up `No.00X` lalu kartu tetap ada setelah Esc,
  struktur hover, 400px tanpa scroll-x, konsol bersih; konteks reduced-motion
  terpisah: kartu langsung terlihat, `rv-line` tak dipasang, scrollspy jalan.
- Screenshot karya & jejak setelah animasi: layout utuh.
- `check` + 27 tes + `build` PASS. Bundle: 214,67 kB (gzip 67,01, +0,99) +
  CSS 60,06 kB (gzip 13,59, +0,51).


## Polish animasi 2: entrance hero + re-pop kartu hasil

Lanjutan permintaan pemilik ("hero tidak ada animasi sama sekali"). Memakai
infrastruktur reveal yang sama; tanpa dependensi baru.

- **Varian arah reveal**: nilai `data-rv` memilih keyframe — `""` naik
  (`rvin`), `"l"` dari kiri (`rvinl`), `"d"` turun (`rvind`), `"u"` naik
  jauh (`rvinu`), `"stamp"` cap hanko (`rvinstamp`, akhir rotate 12deg sesuai
  base burst). `useReveal` membersihkan class untuk nama animasi apa pun yang
  berawalan `rvin`.
- **Entrance hero** (stagger `--i`, 60ms/item): nobori turun (0) → pelat
  作品集 dari kiri (1) → papan judul (2) + panel mesin pop dari bawah (2) →
  lede (3) → vending machines (4) → burst hanko dicap (4) → tiga rambu chip
  dari kiri (5,6,7) → kartu hasil (8). Reveal IO memicu seketika saat load
  karena hero sudah di viewport; base state terlihat, jadi tanpa JS /
  reduced-motion semuanya langsung tampil.
- **Fix yang ditemukan probe**: `.status` (layar LED) awalnya diberi data-rv
  tetapi posisinya di 10% terbawah viewport sehingga IO (`rootMargin -10%`)
  tidak pernah terpicu → LED tak terlihat sampai di-scroll. Status keluar dari
  sistem reveal (muncul bersama panel mesin).
- **Re-pop kartu hasil**: `RevealCard` diberi `key={work?.id ?? 'hello'}`
  sehingga dimount ulang tiap tarikan; `.scene .rcard` pakai keyframe `pop`
  yang sudah ada → kapsul hasil "loncat" tiap hasil baru.
- **Hover hero**: rambu chip geser kanan 5px; stiker ガチャ/無料 miring-naik;
  kapsul di kartu hasil naik saat kartu di-hover.
- **Ambient**: kucing di vending machines bob bergantian (3.4s, delay 1.7s,
  hanya ≥1180px); sinar matahari "bernapas" (opacity 0.55↔1, 7s). Keduanya
  hanya opacity/translate sehingga 60fps.

Verifikasi:
- `probe_hero.py` 8/8 PASS: 11/11 elemen hero ter-reveal & dibersihkan saat
  load, burst kembali ke rotate base, rcard dimount ulang + animationName
  `pop`, regresi koleksi reveal, 400px tanpa scroll-x, konsol bersih,
  reduced-motion: semua hero langsung terlihat tanpa class .rv.
- `probe_anim.py` 15/15 tetap PASS (regresi).
- Screenshot hero tengah-entrance & setelah selesai: layout utuh, LED status
  terlihat.
- `check` + 27 tes + `build` PASS. Bundle: 215,04 kB (gzip 67,12, +0,11) +
  CSS 61,39 kB (gzip 13,82, +0,23).





## Fitur & interaktivitas baru (paket 1+2+6+8+9, 2026-10-28)

Lima fitur yang diminta pemilik dari daftar opsi. Semua dibangun di atas
mekanisme yang sudah ada (store zustand, CSS confeti, class pop).

- **1. Drag tuas** (`MachineSvg.tsx`): knob sekarang menerima pointer events.
  Sudut dihitung `atan2` dari pusat bbox knob; delta antar-frame dinormalisasi
  ke rentang -180..180 supaya aman melewati patahan sudut. Akumulasi total
  diputar via inline `style.transform` pada `.spin`; setiap kelipatan 360deg
  memicu `onPull` (bisa berulang bila drag terus). Klik biasa ditekan bila
  pointer benar-benar memutar (>15deg, flag `moved`) supaya tidak dobel
  tarikan. `touch-action: none; cursor: grab/grabbing` untuk sentuhan.
  Keyboard (Enter/Space) dan tombol "Putar tuas" tetap bekerja.
- **2. Perayaan koleksi lengkap**: store diberi `completeTick` (naik saat
  commitResult membuat koleksi penuh, atau saat openAll mengubah belum-lengkap
  jadi lengkap; init/openAll berulang tidak memicu ulang). Collection
  berlangganan: `audio.fanfare()` (arpeggio triangle C5-C6 + bass sine C4),
  papan rak bounce (`.shop.party .shelf-sign`, animasi pop 2x), dan konfeti
  70 potongan warna kapsul campuran via `lib/confetti.ts` baru
  (`burstConfetti` menaruh container fixed `.confetti[data-party]` di body,
  dibuang setelah 3.4s). Reduced-motion: tanpa konfeti; fanfare mengikuti
  tombol suara. `makeConfetti` dipindah dari ResultDialog ke lib/confetti.ts
  (dipakai ulang), `confettiStyle` dipakai kedua tempat.
- **6. Tombol mailto** (Contact): anchor `mailto:MAIL?subject=...&body=...`
  (dari `content/profile.ts`) di baris sosial, label "Kirim email".
- **8. Parallax pointer** (Hero): pointermove di hero-band menulis
  `--mx/--my` (rentang -1..1); CSS menggeser `.scene .sc-layer` 8px dan
  `.scene .mid` 14px (hanya >=1180px). Hanya aktif untuk `(pointer: fine)`
  dan bukan reduced-motion; listener pasif, tanpa setState.
- **9. Kembali ke atas** (`ui/BackTop.tsx` baru, dirender di App): tombol
  kapsul kuning-merah SVG fixed kanan-bawah dengan label kanji "上へ".
  Muncul saat scrollY > 80vh, scrollTo smooth (auto saat reduced-motion),
  `tabIndex` -1 saat tersembunyi, `env(safe-area-inset-*)`.

Verifikasi:
- `probe_feat.py` 14/14 PASS: drag 360deg memicu tepat 1 tarikan (2x
  berturut-turut, layar hasil ditutup dulu), parallax --mx ter-set, konfeti
  perayaan muncul lalu dibuang, status "Koleksi lengkap...", mailto ada,
  totop tersembunyi/muncul/mengembalikan ke atas, 400px tanpa scroll-x,
  konsol bersih, reduced-motion: drag tetap bekerja, parallax tidak.
- Regresi: `probe_anim.py` 15/15, `probe_hero.py` 8/8 tetap PASS.
- `check` + 27 tes + `build` PASS. Bundle: 219,40 kB (gzip 68,34, +1,22) +
  CSS 62,82 kB (gzip 14,10, +0,28).


## Revert parallax hero (2026-10-28)

Pemilik merasa parallax pointer terasa "mengikuti kursor" dan kurang cocok.
Dihapus penuh, halaman kembali ke tampilan sebelum fitur 8:

- `Hero.tsx`: useEffect pointermove (--mx/--my) dihapus.
- `sections.css`: blok `.scene .sc-layer`, `.scene .mid` (media 1180px), dan
  baris terkait di media reduced-motion dihapus.
- Empat fitur lain (drag tuas, perayaan koleksi, mailto, kembali ke atas)
  tetap. Studi kasus per proyek ditunda menunggu data asli dari pemilik.

Verifikasi: `probe_feat.py` 14/14 (cek parallax dibalik: --mx kosong, termasuk
reduced-motion), regresi `probe_anim.py` 15/15 + `probe_hero.py` 8/8,
`check` + 27 tes + `build` PASS. Bundle: 218,94 kB (gzip 68,15) + CSS
62,56 kB (gzip 14,06).

## Loader palang kereta + halaman Semua Proyek: perbaikan CSS collision, scroll restore, dan pool tarikan

Tanggal: 2026-10-28

### Keputusan

1. **loader.css di-scope ke `#loader` (fix tampilan rusak).** `loader.css` sebelumnya
   memakai class global (`.track`, `.train`, `.car`, `.led`, `.pole`, `.lamp`, `.arm`,
   `.kan`, `.pave`, `.bar`, `.sfx-train`) yang menabrak class halaman utama di
   `sections.css`: `.track` menimpa ticker (sections.css:116), `.train`/`.car`/`.led`
   menimpa bagian Jejak (papan tujuan, sections.css:1509/1551). Gejala yang dilaporkan:
   ticker hero menyatu dengan hero, dan papan tujuan kereta kebesaran + pindah posisi.
   Semua selector loader kini diawali `#loader `; keyframes (`lampA`, `kon`, `sfx`)
   dibiarkan global karena namanya unik. `.ld-edge` tetap global (elemen itu berada di
   luar `#loader`, nama unik, tidak menabrak apa pun).
2. **`Loader.tsx`: `className="bar"` diganti `loader-bar`** agar tidak menabrak
   `.bar` di `sections.css` (:59) dan tetap konsisten dengan nama di loader.css.
3. **Posisi scroll saat masuk route katalog disimpan di listener `hashchange`, bukan
   di effect (fix scroll restore 769/802 -> 256).** Akar masalah: saat route
   `#/proyek` aktif, `<main>` unmount sehingga halaman menyusut dan browser mem-clamp
   `window.scrollY` (802 -> 256, maksimum halaman katalog) TANPA event scroll; effect
   yang membaca `window.scrollY` setelah commit React mendapat nilai yang sudah
   ter-clamp. Kini `App.tsx` menyimpan `scrollRef.current = window.scrollY` di dalam
   listener `hashchange` (sinkron, sebelum layout berubah), dan effect hanya
   memulihkan posisinya saat kembali.
4. **Navigasi ke `#/proyek` tanpa aksi native.** Helper `navHash(ev, hash)` ditambahkan
   di `lib/route.ts` (`preventDefault` + `history.pushState` + dispatch
   `HashChangeEvent`), dipakai dua anchor "Lihat semua proyek" di `Collection.tsx`.
   Alasannya sama seperti `navToPortfolio`: fragment `#/proyek` tidak ada di DOM, dan
   lompatan native beranimasi `scroll-behavior: smooth` merusak posisi scroll.
5. **Pool tarikan via kartu hasil hero ikut featured-only (bug tertinggal).**
   `Hero.tsx:184` masih memanggil `selectWork(WORKS, ...)` sehingga tarikan lewat
   tombol putar bisa mengeluarkan proyek non-unggulan (No.006 Test Typing) padahal
   pool gacha sudah diputuskan hanya proyek unggulan (ids 1, 3, 5) — tes unit
   `gacha.test.ts` sudah mengunci itu. Diganti `selectWork(FEATURED_WORKS, ...)`.

### Perubahan probe

- `probe_loader.py`: selector `#loader .bar` -> `#loader .loader-bar` (3 tempat).
- `probe_feat.py`: seed perayaan koleksi `[1,2]` -> `[1,5]` (satu tarikan yang
  tersisa, id 3, melengkapi pool unggulan; seed lama era pool 6 proyek).
- `probe_hero.py`: cek regresi koleksi `== 6` -> `== total && total >= 3`
  (rak kini hanya proyek unggulan) + ditambah skip loader.

### Hasil verifikasi

- `probe_allworks.py` **17/17** (termasuk scroll tersimpan & dipulihkan 802 -> 802).
- `probe_loader.py` **15/15**, `probe_feat.py` **14/14**, `probe_anim.py` **15/15**,
  `probe_hero.py` **8/8**.
- `check` + 30 tes + `build` PASS. Bundle: 230,58 kB (gzip 70,88) + CSS 68,75 kB
  (gzip 15,36).
- Screenshot hero dan Jejak dikonfirmasi: ticker kembali jadi pita kuning terpisah,
  papan tujuan dan stasiun kembali ke ukuran/posisi semula.

### Ide lanjutan

- Kalau loader.css makin banyak, pertimbangkan CSS Modules atau menambah prefix
  `ld-` pada nama class di JSX sejak awal, supaya scope tidak bergantung pada
  disiplin penulisan selector.

## Loader: fix kebocoran CSS Journey ke dalam loader (arah sebaliknya)

Tanggal: 2026-10-28

Scoping `#loader` kemarin menghentikan bocor keluar, tetapi bocor arah sebaliknya
tetap ada: class loader `led`, `train`, `track` juga dipakai bagian Jejak
(sections.css:1509/1551/116), dan properti yang TIDAK dideklarasikan loader.css
mengikuti rule global Journey. Terukur (1280x800, app vs mockup):

- `.train`: `top:0; width:132px; height:34px` dari Jejak ikut berlaku -> kereta
  loader jadi kotak 132x34 di pojok kanan-atas (mockup: 1276x200 di jalur bawah).
- `.track`: `animation: slide 34s infinite` (ticker) + `padding-block:9px` ->
  jalur ikut geser dan tinggi 18px (mockup: 10px, diam).
- `.led`: `display:grid; gap:4px` -> teks "Memuat..." turun 8px.
- `.vh` ("Halaman sedang dimuat.") tidak punya rule sama sekali saat porting ->
  teks screen-reader TAMPIL di kiri atas.
- Tombol Lewati putih: `.btn` app tidak punya background (kuning lewat
  `.btn-main`), beda dari mockup yang `.btn` = kuning.

### Perbaikan (rename di sisi loader, bukan scope sections.css)

- `Loader.tsx`: `led` -> `ld-led`, `train` -> `ld-train`, `track` -> `ld-track`;
  tombol Lewati diberi `btn-main`.
- `loader.css`: selector mengikuti rename; ditambah rule `#loader .vh`.
- `probe_loader.py`: selector `.digits` -> `.ld-led .digits`.
- Journey aman: animasi keretanya lewat ref (Journey.tsx), bukan querySelector
  global, jadi rename class loader tidak memengaruhinya.

### Hasil verifikasi

- Computed style app kini identik mockup: train 1276x200 bottom:120px, track
  1280x10 di x=0/y=678, led 260x106, meta y=135, Lewati `rgb(255,212,38)`,
  `.vh` 1x1 clip rect(0,0,0,0).
- `probe_loader.py` 15/15 (satu FAIL RM sebelumnya flake font-timing; rerun lulus),
  `probe_allworks` 17/17, `probe_feat` 14/14, `probe_anim` 15/15, `probe_hero` 8/8.
- `check` + 30 tes + `build` PASS. Bundle: 230,60 kB (gzip 70,88) + CSS 68,87 kB
  (gzip 15,39).

### Ide lanjutan

- Pertimbangkan CSS Modules untuk loader.css supaya nama class bebas tanpa disiplin
  prefix manual.

## Gate loader -> hero: animasi masuk hero mulai setelah loader beres

Tanggal: 2026-10-28

Masalah: reveal `data-rv` (useReveal) dan `pop` `.scene .rcard` jalan saat mount —
saat itu loader masih menutup layar (reveal cuma 0,5 dtk vs loader 3,5+ dtk), jadi
setelah kereta menyapu, hero tampak statis.

### Perbaikan

- `store/ui.ts`: flag `loaderDone` + `setLoaderDone()` di zustand `useUi`.
- `Loader.tsx`: satu effect `[done]` — saat loader selesai (jalur mana pun:
  selesai kereta, Lewati setelah fade, reduced-motion, skip sesi) pasang
  `documentElement.dataset.loaderDone='1'` + `setLoaderDone()`.
- `useReveal.ts`: class `.rv` tetap dipasang saat mount (tanpa kedipan), tapi
  IntersectionObserver baru dibuat setelah flag aktif — reveal berjalan dengan
  stagger tepat setelah loader hilang.
- `sections.css`: `animation: pop` `.scene .rcard` dipindah ke rule
  `html[data-loader-done] .scene .rcard`.

Probe baru `probe_gate.py` (13/13): saat loader -> flag kosong, .rv terpasang,
0 reveal, rcard `animation: none`; setelah loader -> 11/11 rved, rcard `pop`,
flag dipasang saat loader sudah hilang; Lewati & sesi-skip & reduced-motion lulus.
Probe lama (hero 8/8, anim 15/15, loader 15/15, allworks 17/17, feat 14/14) tidak
berubah karena semua probe me-set `loader-done-v1` sehingga gate langsung terbuka.
Satu FAIL "konsol bersih" ERR_SSL_PROTOCOL_ERROR pada probe_loader adalah flake
jaringan (font eksternal); rerun 15/15. `check` + 30 tes + build PASS.

## Scrollbar jalur kapsul (Scrollbar jalur kapsul.html -> React)

Tanggal: 2026-10-28

Porting scrollbar custom dari `Scrollbar jalur kapsul.html` (sumber spesifikasi,
tidak diedit). Keputusan user: dipakai juga di rute `#/proyek`, dan band Kontak
(連絡) yang tidak ada di mockup diberi pasangan merah -> kuning.

### Yang dibangun

- `src/ui/Scrollbar.tsx` (komponen baru, port 1:1 skrip mockup ke TS):
  - Band halaman utama lewat selector: `#atas` 先頭 kuning→merah, `#karya` 図鑑
    pink→ungu, `#profil` 紹介 kuning→oranye, `#skill` 技能 sky→teal, `#jejak`
    経歴 mint→hijau, `#kontak` 連絡 merah→kuning, `#akhir` 終 navy→merah.
    Fallback `#/proyek`: pink→ungu 図鑑, tanpa tick.
  - `measure()` (tick per band, `usable`, max cache, ResizeObserver body +
    resize + fonts.ready) dan `update()` rAF-ticked (posisi thumb, tinggi fill,
    band aktif `top <= 45vh`, set `--sb-c1/--sb-c2`, tooltip, tilt maks ±16 deg
    sesuai kecepatan). Tanpa setState per frame; state React hanya `usable` +
    `ticks` (dipicu resize, bukan scroll).
  - Interaksi: seret thumb (pointer capture), klik trek = lompat (smooth, `auto`
    saat reduced-motion), tip muncul saat scroll + hilang 900 ms.
  - Band aktif mentok dasar halaman = band terakhir (mockup pakai 45vh saja,
    footer tak terjangkau -> diperbaiki di sini).
- `src/styles/sections.css` (blok di akhir): `html.has-sb` menyembunyikan
  scrollbar bawaan; `#csb` rel tetap kanan 16px + safe-area (z-index 50, di
  bawah `.ov`/`.sheet` z60 dan loader z80); `.sb-track/.sb-fill/.sb-tick/
  .sb-thumb/.sb-cap/.sb-tip`; versi mobile <=560px (rel 12px, thumb 24x46,
  tanpa tip); media reduced-motion (transisi off).
  - Scrollbar CSS biasa (12px, thumb kapsul kuning-merah) untuk panel kecil
    `.ov` (layar hasil) dan `.sheet` (説明書), seperti mockup.
  - `html.has-sb .totop` digeser `right: 36px + safe-area` supaya BackTop tidak
    menutup rel.
- `src/ui/Footer.tsx`: footer utama diberi `id="akhir"` (selector band Akhir
  `footer.foot` ikut menangkap footer `#/proyek`, jadi perlu id khusus).
- `src/ui/App.tsx`: `<Scrollbar/>` render sejajar `<ResultDialog/>` (dipakai di
  kedua rute).
- `src/styles/tokens.css`: token baru `--orange: #ff9f3d` (band Profil; sisanya
  sudah ada).
- Sinkron loader: `has-sb` dipasang sejak mount (tak ada kilat scrollbar bawaan
  saat loader), `#csb` baru tampil setelah flag `loaderDone` aktif.

### Verifikasi

- Probe baru `probe_scrollbar.py` 23/23: has-sb + scrollbar-width none, csb
  tampil setelah loader, 6 tick, warna+kanji berganti per band (先頭..終),
  persen 100%, fill tumbuh, drag thumb menggulir (658px), klik trek lompat pas
  (2259 ~ 2259), tip hilang idle/tampil saat scroll, BackTop right 36px,
  `#/proyek` fallback 図鑑 pink tanpa tick, 400px tanpa scroll-x, thumb 24px +
  tip none di mobile, RM tanpa tilt, konsol bersih.
- Regresi: probe_gate 12/13 + rerun lulus (flake), probe_hero 8/8, probe_allworks
  17/17, probe_anim 15/15, vitest 30/30. Flake diketahui: ERR_SSL_PROTOCOL_ERROR
  (font eksternal) dan hitungan reveal sesi-skip saat timing lambat.
- `check` PASS; build PASS. Bundle: JS 235,21 kB (gzip 72,31) + CSS 71,94 kB
  (gzip 15,97) - naik ~1,4 kB gzip dari komponen + CSS scrollbar.

## Tiket kontak baru (Portofolio_Gachapon_kontak_tiket.html -> React, 2026-10-28)

Permintaan pemilik: ganti form kontak dengan konsep tiket (bus/train ticket)
dari `mockup/Portofolio_Gachapon_kontak_tiket.html`. Cakupan dibatasi: HANYA
bagian tiket di band Kontak; kolom copy kiri (jp, h2, p, burst), band, dan
bagian lain halaman tidak disentuh.

- `src/ui/Contact.tsx` ditulis ulang bagian tiketnya:
  - Struktur per mockup: `.tkx` berisi `.tk` (flex, rotate -1.2deg) = `.tk-main`
    (strip 3 warna, notch `.nq`, tk-top ご利用券, tk-route 発 ANDA -> KE ANANG,
    3 chip kelas/balasan/tanggal, email, Salin/Kirim, tk-tags panah GitHub/
    LinkedIn/Roblox dari LINKS) + `.tk-stub` sobekan kuning (ADMIT ONE,
    barcode seeded, NO. 000024). SVG filter `#tkRough` untuk tepi cap.
    Bubble maskot kini `role="status" aria-live="polite"` (a11y naik).
  - Salin: clipboard + fallback pilih teks (dipertahankan dari versi lama),
    cap コピー/TERSALIN (restamp: reflow lalu class .on) + thud + label
    "Tersalin ✓", reset 2,6 dtk. Clipboard tanpa izin -> label
    "Terpilih, salin manual".
  - Kirim: guard busyRef (tombol disabled), cap 送信済/TERKIRIM, lalu sobekan
    dirobek dengan WAAPI (goyang -> konfeti 14 .tk-bit -> terbang -> hidden),
    buka mailto subject "Proyek baru dari portofolio" + body template mockup,
    setelah 4,6 dtk tiket baru "dicetak" (stub kembali + animasi masuk).
    Reduced-motion: tanpa sobekan (stub langsung hidden), timing 300/1500 ms.
  - Barcode prosedural port penuh: LCG seed 24 (seed*9301+49297 % 233280),
    strip 1-3px + gap sampai 96px, diset sebagai --bc-v/--bc-h via inline
    style (useMemo, deterministik). Literal #1B2559 dipertahankan seperti
    mockup (hanya di gradient string; warna UI lain tetap token).
  - Tanggal hari ini (YYYY.MM.DD) untuk chip dan cap TERKIRIM.
  - Semua timer dibersihkan saat unmount (aliveRef + clearTimeout); setState
    setelah await dijaga aliveRef. say/bubble via state (event-driven, bukan
    per frame); restamp/thud/konfeti/tear via ref DOM (pola mockup).
- `src/styles/sections.css`: blok `.ticket`/`.tk-top`/`.perf`/`.ticket code`/
  `.ticket .btn`/`.socials` (semuanya hanya dipakai Contact) diganti blok
  `.tk*`/`.nq` lengkap dari mockup line 370-434 + blok mobile <=560px (stub
  pindah ke bawah, barcode 96x38 horizontal, posisi notch rotasi). `.lbl` dan
  `.mrow2` dipertahankan. Kolom kontak 480px -> 580px (lebar mockup, tiket
  baru lebih lebar). Polish hover: `.tk:hover` lift ringan; RM transition none
  (.tk, .tk-tag). Token --dot sudah ada di tokens.css.
- Verifikasi: probe baru `probe_ticket.py` 37/37 (struktur, barcode vars,
  tanggal hari ini, salin: clipboard+cap+thud+label+bubble+reset, kirim: busy
  -> cap -> stub hidden -> Terkirim -> tiket baru, fallback salin tanpa izin,
  RM lewati sobekan + reset cepat, mobile 400px column + 96x38 + tanpa
  scroll-x, konsol bersih). Regresi: probe_scrollbar 23/23, probe_gate 13/13,
  probe_hero 8/8, probe_anim 15/15, probe_allworks 17/17, vitest 30/30.
  `check` PASS; build PASS. Bundle: JS 241,37 kB (gzip 74,08) + CSS 76,09 kB
  (gzip 16,84) - naik ~1,8 kB gzip.
- Screenshot desktop 1280px dan mobile 400px dibandingkan dengan mockup:
  sesuai (strip 3 warna, route DARI/KE, chip, cap, sobekan, barcode, tag
  panah, maskot+bubble). Catatan: tombol "Kembali ke atas" mengambang bisa
  menutupi ujung kanan stub di 400px - perilaku floating bawaan, bukan bug
  tiket.

### Ide lanjutan
- Barcode bisa pakai nomor seri dinamis per pengunjung (mis. hash sesi).
- Cap tanggal di stub kanan tiket baru.

### Perbaikan: Kirim email tak membuka aplikasi email (2026-10-28)

Gejala: klik "Kirim email" tidak membuka aplikasi email sama sekali.
Penyebab: tombol `<button>` membuat elemen `<a href=mailto:>` lewat JS lalu
`a.click()` SETELAH jeda 800 ms + animasi sobek (~2 dtk). Klik sintetis tidak
menghasilkan transient user activation baru dan beberapa browser menolak
meluncurkan protokol eksternal setelahnya (Playwright headless mengabaikan
mailto, makanya probe tidak menangkapnya). Kemungkinan kedua: tidak ada
handler mailto di PC pengguna (fallback: Salin alamat).

- Solusi: "Kirim email" kini `<a className="btn btn-sub" href={MAILTO}>` -
  tautan mailto sungguhan yang dibuka browser saat klik (andal, jalur default).
  `onClick` tetap menjalankan alur: cap TERKIRIM + thud -> sobekan dirobek ->
  label "Terkirim ✓" -> tiket baru tercetak (navigasi mailto tidak memuat-ulang
  halaman). Saat busy: `e.preventDefault()` + `aria-disabled` + gaya CSS
  `.tk-act .btn[aria-disabled='true']` (opacity .65, cursor wait); helper
  `openMail()` dihapus. `.tk-act .btn` diberi text-decoration none (anchor).
  Trade-off disetujui pemilik: aplikasi email terbuka saat diklik (bukan
  setelah sobekan) demi keandalan.
- `probe_ticket.py` diperbarui: cek href mailto+subject, aria-disabled saat
  busy, alur cap/sobek/tiket baru, bubble baru "Email dibuka!..." - hasil
  38/38 PASS. Build PASS (JS 241,30 kB / gzip 74,07 + CSS 76,18 kB / gzip
  16,87); vitest 30/30; probe_gate 13/13.
- Catatan: jika PC tidak punya aplikasi email terasosiasi, tidak ada browser
  yang bisa membukanya - "Salin alamat" tetap jalannya sebagai fallback.

### Opsi Gmail web (permintaan pemilik, 2026-10-28)

Tombol ketiga "Buka Gmail" (.btn-ghost) di .tk-act: buka compose Gmail web
(https://mail.google.com/mail/?view=cm&fs=1&to=&su=&body=) di tab baru,
subject/body dipakai bersama dengan mailto (const SUBJECT/BODY). Klik juga
menjalankan alur cap/sobek/tiket baru yang sama (send()); saat busy kedua
anchor dikunci aria-disabled. probe_ticket 39/39; check + build PASS
(JS 241,58 kB / gzip 74,14).

### Tiket transit 乗換: tujuan lain ikut alur cap-sobek (permintaan pemilik, 2026-10-28)

Klik tag GitHub/LinkedIn/Roblox tidak lagi membuka link langsung. Handler
`send` digeneralisasi jadi `transit(e, kind, key?)` dengan state
`trip` (mail | gmail | tag). Tag selalu preventDefault saat klik, tiket
berubah jadi tiket transit: top 乗換券·TIKET TRANSIT, route 着 KE = tujuan,
chip KELAS = KODE/PROFIL/GAME, chip BALASAN diganti 運賃 FARE = 1 KOIN, cap
menjadi 乗換済/BERANGKAT. Setelah sobekan selesai link dibuka tab baru
(window.open '_blank' 'noopener'; fallback location.assign kalau popup
diblokir). Alur mail/gmail tidak berubah (送信済/TERKIRIM, route ANANG).
Tag terkunci (aria-disabled + CSS opacity .55) selama alur berjalan; reset
kembali ke TIKET KONTAK setelah ±4,6 dtk.

- probe_ticket diperbarui: 53/53 PASS (transit tag: teks berubah, cap 乗換済,
  link hanya terbuka SETELAH tiket dirobek - window.open distub dan dialamat,
  alur RM tag cepat, mobile LINKEDIN tidak overflow).
- Bug yang tertangkap probe: tanpa preventDefault tag, browser membuka link
  saat klik (default action) dobel dengan bukaan setelah sobekan.
- check + build PASS (JS 242,07 kB / gzip 74,52); vitest 30/30; probe_gate
  13/13.

### Tiket transit 乗換 jadi dua langkah (koreksi pemilik, 2026-10-28)

Versi pertama (klik tag langsung dicap & berangkat) salah nuansa: pemilik
ingin tiket diperbarui dulu, lalu berangkat manual. Alur baru: klik tag ->
tiket berubah jadi tiket transit (乗換券, 着 KE = tujuan, KELAS/FARE) TANPA
membuka apa pun; tag lain bisa diklik untuk ganti tujuan sebelum berangkat;
baris tombol diganti "Berangkat ke {tujuan}" (kuning) + "Batal"; kode email
disembunyikan selama mode transit. Pencet Berangkat -> cap 乗換済/BERANGKAT
+ thud -> sobekan dirobek + konfeti -> window.open tab baru (fallback
location.assign) -> reset tiket kontak ±4,6 dtk. Batal = reset instan tanpa
bukaan. Flow email tidak berubah (cap TERKIRIM langsung).

- Bug dobel-open yang dilaporkan pemilik: akarnya navigasi default anchor
  tag + bukaan programatis; sekarang tag preventDefault selalu dan Berangkat
  pakai tombol asli (type=button), jadi tidak ada jalur navigasi default.
- Catatan operasional: sekali pakai Get-Content|Set-Content untuk
  replace-all merusak encoding kanji di Contact.tsx; seluruh file ditulis
  ulang dengan tool write (aman UTF-8). Jangan pakai Set-Content untuk file
  berkanji.
- probe_ticket: 60/60 PASS (belum berangkat saat pilih, ganti tujuan,
  cap-sobek-buka tepat 1x, reset, Batal, RM cepat, mobile 400px tanpa
  scroll-x dua mode). check + build + vitest 30/30 + probe_gate 13/13 PASS.

### Fix dobel buka + tombol "Balik ke email" (koreksi pemilik, 2026-10-28)

- Dobel buka akarnya spesifikasi browser: window.open DENGAN feature
  "noopener" SELALU mengembalikan null (bahkan saat tab sukses terbuka),
  sehingga fallback location.assign ikut jalan: tab baru + halaman portfolio
  ikut navigasi. Fix: window.open(url, "_blank") tanpa noopener, lalu
  w.opener = null (keamanan setara noopener); location.assign hanya jalan
  kalau popup benar-benar diblokir.
- Tombol "Batal" di mode transit diganti label "Balik ke email" supaya
  handler jalur kembali ke tujuan utama terbaca.
- probe_ticket: stub window.open kini meniru semantik asli (noopener -> null)
  sehingga regresi dobel tertangkap; plus cek URL halaman tetap localhost
  setelah berangkat. 62/62 PASS dua kali.
- probe_gate sempat flake 12/13 pada cek timing reveal sesi skip (10 vs >=11,
  jeda 1200ms); jeda diperpanjang ke 2000ms -> 13/13 dua kali. Bukan regresi.
- check + build + vitest 30/30 PASS.

## 2026-10-28 — Semua tombol tiket menunggu cap+sobek (permintaan pemilik)
- Temuan pemilik: "Buka Gmail" membuka tab langsung saat klik, tanpa
  menunggu animasi cap+sobek. Penyebab: masih anchor target=_blank dengan
  default action.
- Perbaikan: Kirim email & Buka Gmail jadi tombol asli (type=button,
  disabled saat busy, data-mailto utk probe). sendMail(kind) kini menunggu
  cap -> sobekan, lalu: mail -> location.assign(MAILTO); gmail ->
  window.open + w.opener=null, fallback location.assign jika popup
  diblokir (pilihan pemilik).
- Kirim email (mailto) ikut ditunda (pilihan pemilik, sadar risiko).
  Rasional aman: ini location.assign setelah klik user asli (transient
  activation berlaku 5 dtk; alur selesai 2,2 dtk), bukan a.click()
  sintetis yang tak pernah membawa activation (bug lama). Jika aplikasi
  email tidak terbuka di tes manual, kembalikan mailto ke bukaan
  langsung; jalan kembali: salin alamat.
- Pola kini seragam: semua tombol tiket (Salin/Kirim/Gmail/Berangkat)
  menunggu cap+sobek sebelum membuka apa pun.
- Transisi mode tiket (kontak <-> transit) ditambah: class .tk-swap +
  keyframes tkswap 260ms, dipanggil di pickTrip/cancelTrip/resetTicket.
  Class-imperatif, sengaja bukan key remount (refs di dalam .tk-main).
- probe_ticket diperbarui: cek "belum membuka" di 250-300ms utk kirim &
  gmail (regresi utama), compose URL via stub, teks tombol pengganti
  hitungan anchor, cek tkswap. 68/68 PASS dua kali.
- check + build + vitest 30/30 + probe_gate 13/13 PASS.

## 2026-10-28 — Tujuan tiket kontak jadi murni data (refactor)
- Kebutuhan pemilik: menambah tujuan baru (乘換) tanpa menyentuh kode.
- Sebelumnya: 5 titik edit (TagKey union, DESTS, daftar map, ternary
  warna di Contact.tsx + entri LINKS di profile.ts).
- Sekarang: field tiket (to/kelas/fare/c) pindah ke entri LINKS di
  content/profile.ts; Contact.tsx mewarisi TagKey = keyof typeof LINKS,
  menghapus DESTS, tag dirender dari Object.keys(LINKS), warna tag dari
  LINKS[k].c. Nambah tujuan = cukup 1 blok data di profile.ts (Profil
  tetap kurasi manual, tidak diubah).
- Guard baru: src/content/profile.test.ts (6 tes) memvalidasi tiap
  entri LINKS (label/href https/text/to uppercase/kelas/fare/c) dan MAIL.
- vitest 36/36, check + build PASS, probe_ticket 68/68, probe_gate 13/13.


---

## Ronde konten asli A — works.ts ke 9 proyek (Tahap 7, bertahap)

Tanggal: 2026-11-08

- **Keputusan:** hanya `works.ts` diisi konten asli dulu (per penjadwalan user: bertahap mulai works); profile/skills/journey menyusul dari `src/data/data.ts` repo lama (https://github.com/AkzAkr/Anang-Ismail-portfolio).
- **Sumber data:** proyek 7-9 (FSA Atom Notation Simulator, The Flowers, KKN Rancamanyar) diekstrak verbatim dari `src/data/data.ts` repo lama; id 1-6 sudah asli sebelumnya.
- **Rarity user-disetujui (9 kapsul):** SSR Terminal Hacker; SR FloraID + FSA; R Sunflower, Perelek, TwoMate, The Flowers; N Test Typing, KKN. Bobot 50/30/15/5 TIDAK berubah.
- "Tampilkan semua" (user)> 6: semua 9 jadi featured/unggulan, kapsul pool gacha = 9; rak menampilkan semua; footer kredit `WORKS.filter(featured).length` (9).
- Ilustrasi proyek: `img: ''`, jalankan mock ilustrasi (system/cards/landing) dulu dari MOCKS; screenshot asli tercatat sebagai komentar URLs di works.ts (rbxcdn + personal-portofolio-tan-ten.vercel.app — jangan di-hotlink).
- `epOf` di work спрашивает KJ[w.id - 1] → aman直到 9 (sat 九).
- **Tegak tes:** 4 tes unit gagal setelah pool jadi 9 (hardcode ekspektasi 6 kapsul); dilakukan data-derived: milik semua kecuali satu dan extrapolate; vitest 37/37 ✓, tsc+eslint ✓, build ✓.
- **Responsif:** audit 5 ukuran x 2 tema (probe_resp.py): semua PASS — tanpa scroll horizontal (`scrollWidth ≤ clientWidth`), tanpa pageerror; ticker/marquee span yang keluar viewport ter-clip oleh ancestor `overflow:hidden` (memaklumi clipped). Temuan nyata: lubang sobekan tiket `.nq` menyerempet 2 px keluar viewport pada 360/400 (~26-560px, .tk kolom + notches menokkan jenis keluar) → fix lewati padding-inline 10px di .tkx pada @media 560px; re-probe semua PASS.
- Probe bola lama (probe_hero/probe_gate/probe_ticket) hilang bersih-bersih tmp; probe_resp.py itu baru jadi gate-lite (overflow+console+tema) di 5 lebar; cek dialog/fokus gacha-lanes DISKIP re-verifikasi (komponen gacha tidak tersentuh, hanya data pool — lihat unit test).

## Ronde konten asli B — profil, view-box, journey & skills

**Status:** tuntas. check / vitest 37/37 / build: PASS. Verifikasi probe responsif 10/10 PASS (5 lebar x 2 tema, nol overflow & pageerror).

**Apa yang dilakukan**
- `src/content/journey.ts` dan `src/content/skills.ts` ternyata SUDAH asli verbatim dari repo lama (stasiun 2024 IoT / 2025 AI+web / 2026 Roblox; kategori Skill & level bintang dengan referensi proyek riil) — dibiarkan tanpa edit.
- `index.html` SEO juga sudah asli; `og:url`/`og:image` berisi TODO domain, diisi saat deploy.
- Foto profil asli: unduh dari repo lama (raw.githubusercontent.com/AkzAkr/Anang-Ismail-portfolio/.../profile.jpeg, 3024x4032) -> center-crop persegi 640x640 (PIL, quality 84, 73 KB) -> `public/profile.jpeg`. Tidak hotlink.
- `src/ui/Profile.tsx`: placeholder SVG diganti `<img src="/profile.jpeg" alt="Foto Anang Ismail" width={640} height={640} loading="lazy">`; frame CSS `.ph-frame img` sudah menangani rasio 4/5 + object-fit cover.
- `profile.ts` SAY diganti tagline asli verbatim + ekor tema gachapon; LINKS/MAIL/OPEN_FOR sudah asli-telah-refactor (email disetujui publik oleh pemilik).
- Footer sudah data-driven ("9 kapsul proyek di koleksi" dari featured).
- Verifikasi visual baru (probe_board.py): foto profil tampil, rail journey & bento skills tampil normal.
- `public/og.jpg` (1200x630, 186 KB) sudah ada & tampak benar; CATATANCATATAN: copy di dalamnya masih "Enam proyek umum..." (stale, zaman 6 kapsul). Aset statis -> ikut pembaruan penyetelan akhir Tahap 7.

**Perangkat probe**
- Probe hero/anim/gate/ticket lama hilang dari temp (clean-up). Gate-lite kini `probe_resp.py` (overlay+pageerror+overflow+screenshot; detektor overflow melewatkan elemen dalam ancestor overflow-x hidden/clip milik marquee ticker). Cek dialog/fokus gacha diskip (store gacha tak tersentuh Ronde ini, di-cover unit test).
- Tool baru `probe_board.py`: snap elemen via selector; WAJIB tunggu `[data-loader-done]` (loader unmount tanpa atribut hidden; auto-finish ~6,5 s; tombol Lewati tetap di DOM). Rute papan via hash `#/proyek`. Jangan python inline di PowerShell -> selalu tulis file .py.

**Belum / ide lanjutan**
- og.jpg copy "Enam proyek" menyusul di penyetelan Tahap 7.
- (Ronde A, sebelumnya) Stacer + ForaID + Holate waiting domain deploy karena butuh halaman SSG.

## Ronde B tambahan — copy perkenalan formal

**Status:** tuntas atas permintaan pemilik ("deskripsi kenalan lebih profesional, jangan pakai kata-kata portofolio lama"). check / vitest 37/37 / build PASS; snap visual 360px & 1280px baik.

**Apa yang diganti**
- `src/content/profile.ts` SAY -> copy formal baru (3 kalimat, hook gachapon tetap di akhir): "Mahasiswa Teknik Informatika yang mengembangkan keterampilannya lewat proyek nyata: pengembangan web front-end, sistem game Roblox (Luau), dan analisis data. Fokusnya konsisten - kode yang rapi, keputusan yang berbasis data, dan hasil yang benar-benar dipakai pengguna. Di situs ini, setiap proyek dikemas sebagai kapsul: buka satu, dan temukan cara kerjanya."
- `src/ui/Hero.tsx` kartu HELLO `.desc` -> versi ringkas suara sama (2 kalimat): "Mahasiswa Teknik Informatika yang membangun web front-end, game Roblox (Luau), dan analisis data lewat proyek nyata. Mesin di seberang berisi karya saya - putar satu untuk melihatnya."
- Pemilik memilih opsi formal-profesional dari 3 draft; kartu HELLO ikut diganti (dikonfirmasi lewat pertanyaan).
- TIDAK diubah: meta description/og/twitter di index.html (gaya slogan, bukan kata lama), KOMA, meishi, OPEN_FOR.

## Pemisahan input works per kategori (2026-12-20)

Keputusan pemilik: input dipisah per kategori, tetapi **katalog dan pool gacha tetap satu**.
Layout, warna, animasi, dan alur tarik tidak diubah. Ini menyimpang dari
`context.md` bagian 6 yang menyebut semua konten di satu `works.ts`; prioritas
instruksi pemilik tetap dipakai.

- Struktur: `src/content/works.ts` dihapus, diganti folder
  `src/content/works/{types,umum,game,index}.ts`. Semua import lama
  `../content/works` tetap resolve ke `index.ts`, jadi tidak ada perubahan
  di konsumen selain yang disebut below.
- `defineWorks(group, items)` mengisi `group` dan `no` otomatis. `no` diulang
  per kategori (Umum `001`–`007`, Game `001`–`002`); `id` global `1…9`
  dipertahankan karena dipakai `localStorage` `gacha-owned-v1` dan `journey.ts`.
- `epOf` mengikuti `no`, sehingga Terminal Hacker jadi `第一話` dan FSA `第五話`.
  Dampak yang terlihat hanya nomor/episode sesuai keputusan pemilik; tampilan
  lain tidak berubah.
- `WORK_GROUPS`/`WORK_META` jadi sumber tunggal label rak dan sheet.
  `Collection`, `AllWorks`, dan `WorkSheet` tidak lagi menghardcode pasangan
  kategori.
- `Collection` menambah atribut `data-work-id`; `Journey` memakai atribut itu
  saat mencari kapsul terkunci karena `No.001` sekarang ada di dua kategori.
  Sebelumnya pencarian mengandalkan `aria-label` nomor dan bisa salah menyorot
  kapsul Umum.
- Verifikasi: `npm run check`, vitest **42/42**, `npm run build` PASS.
  Probe browser `probe_works_split.py` PASS: 9 kapsul, `No.001` di id 1 dan 5,
  tautan Jejak id 5 menyorot kapsul Game, sheet menampilkan `Game dev`,
  400 px tanpa scroll horizontal, konsol bersih.
- Catatan operasional: dev server lama masih memegang module graph `works.ts`
  sehingga HMR meminta file yang sudah dihapus (404). Setelah rename perlu
  hentikan server, hapus `node_modules/.vite`, lalu jalankan `npm run dev -- --force`.

## Locales Pro masuk katalog (2026-12-20)

- Sumber: repo `AkzAkr/LocalesPro-`, demo `https://locales-pro.vercel.app` (200).
  Proyek ini juga tercantum di `Personal-Portofolio/app/lib/projects.js`, tetapi
  belum ada di portofolio gachapon.
- Keputusan pemilik: **katalog saja**, bukan kapsul gacha. Entri ditambahkan di
  `works/umum.ts` dengan `id: 10`, `featured: false`; `no` otomatis `008`
  (`第八話`). `WORKS` jadi 10 proyek, `FEATURED_WORKS`/rak/gacha tetap 9.
- `id` 10 dipilih supaya `localStorage gacha-owned-v1` dan `journey.ts` tidak
  bergeser. Tidak ada perubahan CSS, layout, animasi, atau komponen UI.
- Tautan Roblox Test Typing diisi dari `Personal-Portofolio/app/lib/robloxGames.js`;
  sebelumnya `link: ''`.
- Tidak dimasukkan: `Diary-Sakura` (demo 404), `Kebun-Warna`, `anang` (prototipe
  awal Locales), "Next Roblox Build" (belum jadi), serta repo portofolio/template.
- Verifikasi: `npm run check`, vitest **43/43**, `npm run build` PASS. Probe
  browser `probe_locales.py` PASS: katalog 10 kartu dengan Locales Pro `No.008`
  di rak Umum tanpa badge ★, filter Unggulan tetap 9, sheet bisa dibuka,
  portofolio utama tetap 9 kapsul tanpa Locales Pro, 400 px tanpa scroll
  horizontal, konsol bersih.
