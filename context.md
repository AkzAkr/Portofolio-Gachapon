# context.md — Portofolio Gachapon 3D (Cinematic)

Dokumen ini adalah sumber kebenaran untuk agen kode. Baca seluruhnya sebelum menulis kode. Kalau ada konflik antara dokumen ini dan asumsimu, ikuti dokumen ini. Kalau ada hal yang tidak dijelaskan di sini, pilih opsi paling sederhana, catat keputusannya di `DECISIONS.md`, dan lanjut. Jangan berhenti untuk bertanya soal hal kecil.

---

## 1. Ringkasan proyek

- **Apa:** website portofolio pribadi bertema **gachapon** (mesin kapsul mainan Jepang) dengan gaya visual **web Jepang pop / retro-pop**, yang diubah menjadi pengalaman **3D sinematik** berbasis scroll dan interaksi.
- **Pemilik:** Anang Ismail (Indonesia, zona waktu WIB). Mahasiswa Teknik Informatika, creative developer dan game programmer (Roblox/Luau), front-end, dan data science.
- **Bahasa konten:** Indonesia (default). Struktur harus siap untuk Inggris dan Jepang nanti, tapi jangan dibangun sekarang.
- **Tujuan halaman:** membuat calon klien atau perekrut mengingat pemiliknya dan tetap bisa menemukan karya dengan cepat. Keren, tapi tidak menghalangi.
- **Sumber desain awal:** file `mockup-reference.html` (satu file HTML statis yang sudah jalan penuh). Ini adalah **spesifikasi hidup** untuk tampilan, teks, dan perilaku gacha. Buka dulu di browser sebelum mulai.

### Prinsip utama (urutan prioritas)

1. **Konten selalu terbaca dan bisa diakses.** Semua teks penting ada di DOM sebagai HTML nyata, bukan di dalam canvas.
2. **Cepat dibuka.** Halaman terlihat dan bisa dipakai sebelum aset 3D selesai dimuat.
3. **Konsisten dengan mockup.** Palet, huruf, dan nuansa tidak boleh bergeser.
4. **Satu momen "wow" besar**, yaitu saat kapsul keluar dan terbuka. Jangan sebar efek ke mana-mana.
5. **Selalu ada jalan keluar.** Ada tombol "Lewati intro", versi ringan tanpa 3D, dan dukungan `prefers-reduced-motion`.

---

## 2. Yang TIDAK boleh dilakukan

- Jangan menyalin atau menggambar ulang karya orang lain. Foto referensi (kotak permainan papan "Gachapon Trick") hanya sumber **palet dan suasana**. Jangan memakai nama, logo, karakter, atau ilustrasinya.
- Jangan memakai karakter, maskot, atau merek yang sudah ada. Maskot yang dipakai harus orisinal (lihat bagian 4.5).
- Jangan mengarang data pemilik (proyek, email, tautan, angka). Pakai data contoh dari bagian 6 dan beri penanda `// TODO: ganti dengan data asli`. Data asli akan diberikan pemilik nanti.
- Jangan memasukkan alamat email atau nomor telepon pemilik ke kode sebelum diberikan sendiri oleh pemilik.
- Jangan mengubah palet warna, pasangan huruf, atau tata nama bagian (Karya, Profil, Kontak) tanpa instruksi.
- Jangan menaruh teks konten hanya di dalam tekstur 3D atau canvas.
- Jangan memulai audio sebelum ada interaksi pengguna (klik atau ketuk).
- Jangan memakai emoji sebagai ikon atau penanda bagian.
- Jangan memakai `alert`, `confirm`, atau `prompt`.
- Jangan menambah dependensi besar tanpa alasan tertulis di `DECISIONS.md`.

---

## 3. Stack yang direkomendasikan

Pemilik sudah biasa dengan Next.js, tetapi situs ini satu halaman statis, jadi pilihan default adalah yang paling ringan. Boleh diganti ke Next.js kalau ada alasan kuat dan dicatat.

| Kebutuhan | Pilihan |
|---|---|
| Build | **Vite + React 18 + TypeScript** (strict) |
| 3D | **three** + **@react-three/fiber** + **@react-three/drei** |
| Fisika kapsul | **@react-three/rapier** |
| Efek pascaproses | **@react-three/postprocessing** (Bloom, Vignette, sedikit Noise; opsional Outline) |
| Animasi dan scroll | **gsap** (ScrollTrigger) atau `ScrollControls` dari drei. Pilih satu, jangan dua-duanya |
| Scroll halus | **lenis** (opsional; matikan saat `prefers-reduced-motion`) |
| Gaya UI HTML | CSS biasa dengan CSS variables (token dari bagian 4). Tailwind boleh, tapi token tetap harus sama |
| State | **zustand** (kecil, cocok untuk state gacha dan kamera) |
| Suara | **Web Audio API** sintetis (tanpa file audio dulu) |
| Deploy | **Vercel** (atau GitHub Pages / Netlify) |
| Kualitas | ESLint, Prettier, `tsc --noEmit` di script `check` |

Pin versi eksak di `package.json` untuk three, r3f, drei, rapier, dan postprocessing (tiga paket itu sensitif terhadap versi satu sama lain). Cek tabel kompatibilitas sebelum install.

---

## 4. Bahasa desain (wajib sama dengan mockup)

### 4.1 Token warna

```css
:root{
  --paper:#F7ECD2;  --card:#FFF9EA;  --ink:#1B2559;  --ink-soft:#4B5585;
  --line:#1B2559;   --shade:#1B2559; --red-text:#C0281D; --focus:#2B5BE0;
  --red:#E5382C;    --yellow:#FFD426; --teal:#2BB3AE;  --purple:#6D4FB3; --green:#35A05F;
  --navy:#1B2559;   --cream:#FFF8E6;  --glass:#CDEBF3; --band:#1B2559;
}
/* Gelap: --paper:#0E1435; --card:#18204B; --ink:#F7ECD2; --ink-soft:#B4BBDD;
   --line:#F7ECD2; --shade:#04061A; --red-text:#FF8F84; --focus:#8DB4FF; */
```

- Merah, krem, navy, dan kuning adalah inti. Teal, ungu, dan hijau hanya untuk variasi kapsul.
- Tema terang dan gelap dua-duanya wajib bekerja di lapisan HTML (pola `prefers-color-scheme` + `data-theme`, seperti di mockup). Setiap warna lewat token.
- **Scene 3D default-nya malam** (lorong gachapon malam dengan lampu neon). Warna 3D diturunkan dari token yang sama. Bagian HTML tetap mengikuti tema pengguna.

### 4.2 Huruf

- **Display:** `Dela Gothic One` (judul, angka besar, label rarity)
- **Body:** `Zen Maru Gothic` (400, 500, 700, 900)
- **Label dan data:** `DotGothic16` (nomor seri, penanda kecil, ticker)
- Muat dari Google Fonts dengan `display=swap` dan fallback stack seperti di mockup. Untuk teks 3D di dalam scene, pakai `Text` dari drei (troika) dengan file font yang sama, tapi teks penting tetap ada di DOM.

### 4.3 Ciri visual (harus terasa di 3D juga)

- Garis tepi tebal navy dan bayangan keras bergeser (`box-shadow: 6px 6px 0`), bukan bayangan lembut.
- Latar titik-titik halftone (`radial-gradient` 16px).
- Bentuk membulat, permukaan mengilap seperti vinyl atau plastik mainan.
- Label kanji kecil (作品, 紹介, 連絡, 図鑑, 結果) dipakai sebagai penanda bagian, bukan dekorasi acak.
- Teks vertikal (`writing-mode: vertical-rl`) sekali di hero.
- Stiker kuning miring, stempel merah bulat (hanko), ticker berjalan di bawah header.
- Pola ombak (seigaiha) di pita kontak.
- Gaya 3D: **stylized toy**, bukan realistis. Pakai `MeshPhysicalMaterial` (clearcoat) atau `MeshToonMaterial` dengan outline. Warna jenuh, kontras tinggi. Cahaya neon (merah, teal, kuning) dari samping, bukan pencahayaan studio netral.

### 4.4 Nada tulisan

Santai, jelas, aktif, kalimat pendek. Tombol menyebut aksinya ("Putar tuas", "Salin alamat"). Hindari kalimat bertingkat dan kiasan berlebihan. Teks di mockup adalah patokan.

### 4.5 Maskot

Satu maskot kapsul orisinal (bulatan kuning-merah dengan mata dan pipi merah muda, lihat SVG `.mascot` di mockup). Boleh dibuat versi 3D sederhana (dua hemisfer + mata). Jangan meniru karakter yang sudah ada.

---

## 5. Perilaku yang harus dipertahankan dari mockup

Kode referensinya ada di tag `<script>` pada `mockup-reference.html`. Porting ke TypeScript, jangan mengubah aturannya.

### 5.1 Data dan kelangkaan

- 6 proyek, tiap proyek punya `rarity`: `N` (Biasa), `R` (Langka), `SR` (Super langka), `SSR` (Legenda).
- Bobot undian: `N:50, R:30, SR:15, SSR:5`.
- **Tidak ada duplikat sampai koleksi lengkap.** Undian hanya dari kapsul yang belum dimiliki. Setelah lengkap, undian dari semua dan tampilkan catatan "Kapsul ini sudah ada di koleksimu".
- Koleksi disimpan di `localStorage` kunci `gacha-owned-v1` berisi array id. Semua akses dibungkus `try/catch`. Halaman harus tetap benar kalau storage gagal.
- Tombol **"Buka semua"** membuka seluruh koleksi tanpa gacha. **"Mulai ulang"** mengosongkan.

### 5.2 Mesin state alur tarik tuas

```
idle → turning (±900ms: tuas berputar, kapsul di kubah berguncang, bunyi rattle)
     → dropping (±900ms: kapsul jatuh, bunyi thunk)
     → landed (±350ms jeda)
     → opening (kapsul besar bergoyang ±900ms, lalu terbelah)
     → revealed (kartu hasil + rarity + denting)
     → idle
```

- Selama alur berjalan, tombol putar dan "Buka semua" dinonaktifkan (`busy`).
- `prefers-reduced-motion`: lewati semua animasi, langsung ke `revealed`.
- Panggilan "Putar lagi" di layar hasil harus menutup layar hasil lalu langsung memutar.
- Esc dan klik latar menutup layar hasil. Fokus keyboard dikembalikan ke tombol putar. Ada `role="dialog"`, `aria-modal`, dan `aria-labelledby`.

### 5.3 Efek per kelangkaan

| Rarity | Warna sinar | Konfeti | Denting |
|---|---|---|---|
| N | krem lembut | tidak | 2 nada |
| R | teal | tidak | 3 nada |
| SR | ungu | ya (±32) | 4 nada |
| SSR | kuning emas | ya (±60, warna hangat) | 6 nada naik |

### 5.4 Suara (sintetis, tanpa file)

- `rattle`: 10 ketukan `square`, 170/210 Hz, tiap 85 ms, volume kecil.
- `thunk`: `sine` 140 → 45 Hz, 220 ms.
- `chime`: `triangle`, deret nada (C5 523, E5 659, G5 784, C6 1047, E6 1319, G6 1568), selang 90 ms.
- Ada tombol "Suara: nyala/mati" (`aria-pressed`). `AudioContext` dibuat baru saat gestur pertama.

### 5.5 Kartu koleksi

- Terkunci: kapsul tertutup bertanda "?", judul "???", teks "Belum terbuka".
- Terbuka: jendela pratinjau (tangkapan layar atau gambar ilustrasi), stiker kanji, nomor `No.001`, badge rarity, judul, kategori dan tahun, deskripsi, tag.
- Field `img` di data: kalau terisi, tampilkan tangkapan layar asli; kalau kosong, pakai pratinjau ilustrasi.

---

## 6. Skema data konten

Semua konten ada di satu file (`src/content/works.ts`, `profile.ts`, `skills.ts`) supaya pemilik mudah mengganti. Contoh di bawah adalah **data contoh dari mockup**. Ganti dengan data asli setelah diberikan.

```ts
export type Rarity = 'N' | 'R' | 'SR' | 'SSR';

export interface Work {
  id: number;
  no: string;              // '001'
  rarity: Rarity;
  kanji: string;           // satu karakter untuk stiker
  colors: [string, string];// pasangan warna kapsul
  year: number;
  title: string;
  category: string;
  description: string;
  tags: string[];
  img?: string;            // path gambar tangkapan layar
  href?: string;           // tautan demo
  repo?: string;           // tautan kode
  zone?: 'game' | 'web';   // opsional, untuk pengelompokan
}
```

Data contoh (6 entri) ada di `mockup-reference.html` pada konstanta `WORKS`. Pindahkan apa adanya sebagai placeholder awal.

Profil dan keahlian: ambil dari bagian "Profil" dan "Keahlian" di mockup sebagai placeholder. Email: `nama@email.com` (placeholder; ganti hanya setelah pemilik memberi alamat sebenarnya).

> Catatan: pemilik sudah punya portofolio lama (pixel sky world) dengan proyek nyata. Data nyata akan diberikan terpisah. Jangan mengambilnya sendiri dari sana.

---

## 7. Konsep 3D sinematik

### 7.1 Gagasan

Pengunjung masuk ke **lorong toko gachapon di Jepang pada malam hari**. Kamera bergerak sepanjang jalur saat scroll. Pusat cerita adalah satu mesin gachapon besar tempat pengunjung menarik tuas. Bagian lain (koleksi, profil, kontak) adalah titik-titik lain di lorong yang sama.

### 7.2 Kerangka halaman

Satu `<Canvas>` tetap di belakang (`position: fixed; inset: 0`). Di atasnya ada lapisan HTML nyata per bagian (`<section>` dengan `<h2>`, teks, tautan) yang menggulir. Posisi scroll menentukan posisi kamera. Bagian HTML tetap terbaca kalau canvas gagal.

### 7.3 Adegan (urutan scroll)

| # | Adegan | Isi 3D | Isi HTML (overlay) | Kamera |
|---|---|---|---|---|
| 0 | **Loading** | Kapsul kecil berputar atau mengisi dari bawah | Persen muat, tombol "Lewati intro" | Diam |
| 1 | **Pembuka / hero** | Lorong gelap, deretan mesin, papan neon "ガチャ" menyala bertahap | Judul "Putar tuasnya, temukan karyaku", chip peran, ajakan scroll | Dolly maju pelan dari jauh |
| 2 | **Mesin utama** | Satu mesin besar (kubah kaca, kapsul bergulir dengan fisika, tuas, saluran keluar) | Tombol "Putar tuas", status, tombol suara, "Buka semua" | Berhenti di depan mesin, sedikit orbit mengikuti kursor atau gyro |
| 3 | **Momen kapsul** | Kapsul jatuh slow-motion, kamera zoom ke saluran, kapsul membesar dan terbelah, proyek melayang dengan sinar | Layar hasil (dialog, lihat 5.2) | Dolly-in + sedikit dutch angle, kembali setelah ditutup |
| 4 | **Koleksi (図鑑)** | Rak atau etalase 6 slot. Slot terbuka menampilkan kapsul terbuka dan panel pratinjau | Grid kartu koleksi HTML (sama seperti mockup) | Menyamping sepanjang rak |
| 5 | **Profil (紹介)** | Konter kecil dengan maskot, papan harga yang jadi daftar keahlian | Kartu profil dan daftar keahlian | Berhenti di konter |
| 6 | **Kontak (連絡)** | Slot koin besar atau kotak surat bergaya mesin | "Punya proyek? Masukkan koin.", alamat email, tombol salin | Dolly-in ke slot koin |

Setelah adegan 6: footer HTML biasa dan tautan "Kembali ke atas".

### 7.4 Kamera

- Jalur: `CatmullRomCurve3` dengan 6 sampai 8 titik kontrol (satu per adegan), plus kurva `lookAt` terpisah.
- `progress` (0 sampai 1) dari scroll dihaluskan dengan damping (`MathUtils.damp`, lambda ±4) supaya tidak patah.
- Adegan 3 memakai timeline GSAP tersendiri yang **menimpa** jalur sementara, lalu mengembalikan kamera ke posisi scroll sebelumnya.
- Parallax kecil mengikuti pointer (maks ±0.25 unit) hanya di perangkat dengan pointer halus. Matikan saat `prefers-reduced-motion`.
- Sediakan tautan anchor (`#karya`, `#profil`, `#kontak`) yang memindahkan scroll ke adegan terkait.

### 7.5 Mesin gachapon (aset utama)

Bangun **prosedural** dari primitif dulu (tanpa model eksternal), supaya ringan dan konsisten dengan mockup:

- Badan krem (rounded box), pita kuning, papan nama merah bertuliskan "ガチャ PORTFOLIO", kaki navy.
- Kubah kaca (setengah bola + silinder) dengan material `transmission` murah atau `opacity` + `clearcoat`. Hindari `transmission` penuh di ponsel.
- Lubang koin dan pipa keluar seperti di mockup (lihat SVG `#machine`).
- Tuas bundar: bisa diputar dengan drag melingkar (hitung sudut dari pointer terhadap pusat) **dan** dengan tombol HTML "Putar tuas". Sudut ≥ 360° memicu alur tarik. Dukungan keyboard: `Enter`/`Space` pada elemen fokus.

### 7.6 Kapsul dan fisika

- Kapsul dua warna (hemisfer atas dan bawah). Pakai dua `InstancedMesh` hemisfer dengan `instanceColor` berbeda, atau satu bola dengan shader pembelah di sumbu Y.
- Fisika Rapier: kubah dibuat dari kolider sederhana (lantai + dinding silinder dari beberapa kuboid atau kolider bola). **Jangan** memakai trimesh cekung.
- Saat tuas berputar, beri impuls acak kecil ke kapsul supaya bergulir.
- Kapsul "terpilih" dibuat terpisah dari pile (bukan bagian instance), jatuh lewat animasi skrip (bukan fisika) supaya hasil bisa dijamin dan waktunya pas.
- Setelah kapsul masuk saluran, ganti dengan kapsul besar (prop untuk layar hasil) yang membelah menjadi dua hemisfer dan memperlihatkan "token" proyek (kanji) yang melayang dan berputar.

### 7.7 Cahaya dan pascaproses

- Cahaya: `AmbientLight` rendah + 2 sampai 3 `PointLight` atau `RectAreaLight` neon (merah, teal, kuning) + satu `SpotLight` ke mesin utama. Maksimum 4 lampu aktif. Bake atau pakai emissive untuk papan neon.
- Bayangan: hanya satu bayangan lembut untuk mesin utama (`ContactShadows` dari drei). Matikan bayangan real-time lain.
- Environment: `Environment` kecil (preset atau HDR 256px) untuk pantulan kaca. Hindari HDR besar.
- Pascaproses: `Bloom` (intensitas rendah, hanya untuk emissive), `Vignette`. Opsional `Noise` sangat tipis. Matikan semuanya pada tier kualitas rendah.
- Kabut gelap navy (`scene.fog`) untuk kedalaman lorong.

### 7.8 Maskot 3D

Dua hemisfer kuning/merah + mata hitam yang berkedip + pipi. Idle: melompat kecil tiap beberapa detik. Muncul di adegan 5 dan 6. Opsional, kerjakan terakhir.

---

## 8. Performa dan tingkat kualitas

### 8.1 Anggaran

- **Tahap awal (tanpa 3D):** halaman HTML bisa dipakai dan terbaca. Target LCP < 2,5 detik pada 4G.
- JS awal (di luar chunk 3D): < 120 KB gzip.
- Chunk 3D dimuat **lazy** (`React.lazy` + `Suspense`) setelah halaman interaktif. Total chunk 3D < 700 KB gzip. Tanpa model eksternal besar.
- Jika memakai model `.glb`: Draco/Meshopt, tekstur ≤ 1024px (KTX2 jika mungkin), total aset < 3 MB.
- Target 60 fps di laptop biasa, ≥ 30 fps stabil di ponsel kelas menengah.

### 8.2 Tier kualitas otomatis

Pakai `PerformanceMonitor` dari drei (atau pengukur FPS sendiri) dan simpan tier di store.

| Tier | DPR maks | Kapsul di kubah | Pascaproses | Bayangan | Lampu |
|---|---|---|---|---|---|
| high | 2 | 60 | Bloom + Vignette | ya | 4 |
| medium | 1.5 | 36 | Bloom | tidak | 3 |
| low | 1 | 20 | tidak | tidak | 2 |
| fallback | — | — | tanpa WebGL | — | — |

Turunkan tier otomatis jika FPS rata-rata < 40 selama 3 detik. Jangan naikkan lagi dalam sesi yang sama (hindari bolak-balik).

### 8.3 Kebiasaan wajib

- `frameloop="demand"` saat canvas tidak terlihat atau tab tidak aktif; jeda fisika saat adegan tidak butuh.
- Pakai `InstancedMesh` untuk semua objek berulang. Bagikan geometri dan material.
- Jangan membuat objek baru di dalam `useFrame`. Hindari `setState` per frame; pakai `ref` dan `store.getState()`.
- `dispose` geometri dan material saat unmount.
- Tangani `webglcontextlost` dengan pesan ramah dan pindah ke mode fallback.

---

## 9. Aksesibilitas dan cadangan

- **Mode fallback (tanpa 3D)** adalah versi mockup yang dipindah ke React: sama persis tata letak dan perilakunya. Aktif jika: WebGL tidak ada, `prefers-reduced-motion`, tier `fallback`, pengguna menekan "Lewati intro / Mode ringan", atau perangkat sangat lemah (`navigator.deviceMemory ≤ 2` atau `hardwareConcurrency ≤ 2`).
- Tombol **"Lewati intro"** terlihat sejak detik pertama dan bisa dijangkau keyboard. Pilihan "Mode ringan" tersimpan di `localStorage` (dengan `try/catch`).
- Semua teks konten ada di DOM. Canvas diberi `aria-hidden="true"` dan `role="presentation"`, kecuali kontrol tuas yang punya padanan HTML yang dapat difokus.
- Kontras teks ≥ 4.5:1 di kedua tema. Fokus keyboard terlihat jelas (`outline: 3px solid var(--focus)`).
- Urutan tab logis: lewati intro → menu → tombol putar → kartu → kontak.
- Gerak: hormati `prefers-reduced-motion` untuk kamera scroll, konfeti, ticker, dan goyangan. Dalam mode itu, pindah antar bagian dengan lompat langsung.
- Gambar tangkapan layar wajib punya `alt`.
- Tidak boleh ada scroll horizontal di lebar 400px. Gutter samping minimal 16px dengan `env(safe-area-inset-*)`.

---

## 10. SEO dan berbagi

- `<title>` berupa nama: "Anang Ismail — Portofolio" (sesuaikan dengan pemilik). Tambah `meta description`.
- Open Graph dan Twitter Card dengan gambar pratinjau 1200×630 (ambil tangkapan layar adegan mesin; buat sendiri, jangan pakai gambar referensi).
- Data terstruktur `Person` (JSON-LD) sederhana.
- `lang="id"`, favicon kapsul (SVG).

---

## 11. Struktur folder yang disarankan

```
/
├─ context.md                 (dokumen ini)
├─ DECISIONS.md               (catatan keputusan agen)
├─ mockup-reference.html      (referensi, jangan diubah)
├─ index.html
├─ public/                    (favicon, og-image, aset statis)
└─ src/
   ├─ main.tsx
   ├─ App.tsx
   ├─ styles/                 (tokens.css, base.css, sections.css)
   ├─ content/                (works.ts, profile.ts, skills.ts)
   ├─ store/                  (gacha.ts, quality.ts, ui.ts)  ← zustand
   ├─ lib/                    (audio.ts, rarity.ts, storage.ts, scroll.ts)
   ├─ ui/                     (Header, Ticker, Hero, Collection, Profile, Contact,
   │                           ResultDialog, SoundToggle, SkipIntro)
   ├─ fallback/               (versi 2D port dari mockup)
   └─ scene/
      ├─ Experience.tsx       (Canvas, kamera rig, tier kualitas)
      ├─ CameraRig.tsx
      ├─ Corridor.tsx
      ├─ Machine.tsx
      ├─ CapsulePile.tsx      (instanced + rapier)
      ├─ Lever.tsx
      ├─ DropSequence.tsx     (timeline GSAP untuk adegan 3)
      ├─ Shelf.tsx
      ├─ Counter.tsx
      ├─ CoinSlot.tsx
      ├─ Mascot.tsx
      ├─ Lights.tsx
      └─ Effects.tsx
```

Logika gacha (`rarity.ts`, `gacha.ts`) harus **murni dan bisa diuji** tanpa 3D. UI HTML dan scene 3D sama-sama membaca store yang sama.

---

## 12. Tahapan kerja dan kriteria selesai

Kerjakan berurutan. Setelah tiap tahap: jalankan `npm run check` dan `npm run build`, buka di browser, dan catat hasilnya di `DECISIONS.md`. Jangan lompat ke tahap berikutnya sebelum kriteria terpenuhi.

**Tahap 0 — Fondasi**
- Inisialisasi Vite + React + TS strict, ESLint, Prettier, token CSS, tema terang/gelap, huruf.
- Selesai bila: halaman kosong memakai token dan huruf yang benar di kedua tema, tanpa error konsol.

**Tahap 1 — Porting mockup ke React (mode fallback)**
- Pindahkan seluruh mockup (header, ticker, hero, mesin SVG, layar hasil, koleksi, profil, kontak, maskot) ke komponen. Pindahkan logika ke `lib` dan `store`. Tambahkan tes unit untuk undian (tanpa duplikat, bobot, penyimpanan gagal).
- Selesai bila: tampilan dan perilakunya identik dengan `mockup-reference.html` (bandingkan berdampingan di 400px dan 1280px, kedua tema).

**Tahap 2 — Kerangka 3D**
- `Experience` lazy-loaded, Canvas tetap, kamera rig mengikuti scroll di sepanjang jalur placeholder (kotak berwarna per adegan). Tombol "Lewati intro" dan deteksi fallback bekerja.
- Selesai bila: scroll menggerakkan kamera mulus, HTML overlay sinkron, dan fallback tampil bila WebGL dimatikan.

**Tahap 3 — Mesin dan kapsul**
- Mesin prosedural, kubah, kapsul berfisika (instanced), tuas yang bisa diputar (drag dan tombol).
- Selesai bila: kapsul bergulir wajar, tuas bisa diputar dengan pointer, sentuhan, dan keyboard, ≥ 30 fps di tier medium.

**Tahap 4 — Momen kapsul (hasil utama)**
- Urutan lengkap 5.2: berputar → jatuh → terbuka → layar hasil, dengan sinar, konfeti SR/SSR, suara, dan kamera sinematik. Tersambung ke store gacha.
- Selesai bila: tiap rarity punya efek berbeda, alur tidak bisa dipicu dua kali, `Esc` dan fokus bekerja, `prefers-reduced-motion` melewati animasi.

**Tahap 5 — Lorong, rak, konter, slot koin**
- Lorong, papan neon, rak koleksi yang terhubung ke status kepemilikan, konter profil, slot koin kontak, kabut, lampu.
- Selesai bila: seluruh jalur scroll dari adegan 1 sampai 6 terasa utuh dan anchor navigasi bekerja.

**Tahap 6 — Poles dan performa**
- Pascaproses, tier kualitas otomatis, maskot 3D, preloader, optimasi (lihat bagian 8), SEO, gambar OG.
- Selesai bila: Lighthouse performa ≥ 85 (mobile, mode throttled) pada halaman awal, tidak ada kebocoran memori setelah 20 kali tarik, tidak ada scroll horizontal di 400px.

**Tahap 7 — Penyerahan**
- Ganti data contoh dengan data asli (setelah diberikan), tulis `README.md` singkat (cara jalan, cara ganti konten, cara deploy ke Vercel), dan daftar hal yang belum selesai.

---

## 13. Daftar periksa pengujian

- [ ] Chrome desktop, Safari iOS, Chrome Android (nyata atau emulasi).
- [ ] Lebar 360, 400, 768, 1280, 1920. Tidak ada scroll horizontal.
- [ ] Tema terang dan gelap; ganti `data-theme` manual.
- [ ] WebGL dimatikan: fallback muncul dan bisa dipakai penuh.
- [ ] `prefers-reduced-motion: reduce`: tanpa gerak kamera, tanpa konfeti, tanpa ticker bergerak.
- [ ] Keyboard saja: bisa putar tuas, tutup layar hasil, salin email, pindah bagian.
- [ ] Pembaca layar: judul bagian, status gacha (`aria-live`), dialog hasil terbaca.
- [ ] `localStorage` diblokir: halaman tetap berfungsi.
- [ ] Suara tidak bunyi sebelum interaksi; tombol mati/nyala bekerja.
- [ ] Tarik tuas 20 kali berturut-turut: memori stabil, tidak ada error.
- [ ] Koleksi lengkap: pesan akhir muncul; undian lanjut tanpa error.
- [ ] Tab berpindah ke latar: animasi dan fisika berhenti, lalu lanjut saat kembali.

---

## 14. Cara bekerja untuk agen

1. Baca seluruh dokumen ini dan buka `mockup-reference.html`.
2. Buat `DECISIONS.md` dan isi dengan keputusan stack dan versi paket.
3. Kerjakan per tahap (bagian 12). Setelah tiap tahap, ringkas apa yang selesai dan apa yang belum.
4. Commit kecil dan sering, pesan commit jelas.
5. Jika dua instruksi bertentangan, urutan prioritas: instruksi langsung pemilik → dokumen ini → mockup → preferensi agen.
6. Jangan menambahkan fitur di luar dokumen ini. Tulis ide tambahan di bagian "Ide lanjutan" pada `DECISIONS.md`.

### Ide lanjutan (jangan dikerjakan sebelum diminta)

- Halaman studi kasus per proyek, tombol unduh CV, formulir kontak sungguhan, mode bahasa Inggris dan Jepang, kapsul rahasia setelah koleksi lengkap, statistik pengunjung.

---

## 15. Prompt pembuka yang disarankan untuk agen

> Baca `context.md` dan buka `mockup-reference.html`. Mulai dari Tahap 0 dan 1. Buat `DECISIONS.md`. Setelah Tahap 1 selesai, berhenti dan ringkas hasilnya, termasuk daftar perbedaan visual antara hasil React dan mockup (kalau ada), sebelum lanjut ke Tahap 2.
