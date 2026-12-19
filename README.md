# Portofolio Gachapon — Anang Ismail

Website portofolio bertema gachapon (mesin kapsul mainan Jepang). Putar tuasnya,
dapat kapsul berisi karya, lengkapi koleksimu.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
```

## Perintah lain

```bash
npm run check    # tsc --noEmit + eslint
npm test         # tes unit (vitest)
npm run build    # build produksi ke dist/
npm run preview  # pratinjau build produksi
```

## Cara ganti konten

Semua konten ada di `src/content/`:

| File | Isi |
|---|---|
| `works.ts` | 6 proyek (judul, rarity, kanji, warna kapsul, tahun, deskripsi, tag, tautan) |
| `profile.ts` | nama, bio, email, tautan sosial |
| `skills.ts` | daftar keahlian |
| `journey.ts` | poin perjalanan di bagian 経歴 |

- Rarity: `N` (Biasa), `R` (Langka), `SR` (Super langka), `SSR` (Legenda).
  Bobot undian: `N:50, R:30, SR:15, SSR:5`.
- Field `img` di `works.ts`: isi path tangkapan layar (mis. `/shots/proyek.png`,
  taruh di `public/`). Kosong = pratinjau ilustrasi SVG.
- Foto profil: ganti isi blok TODO di `src/ui/Profile.tsx` (ph-frame) dengan
  `<img src="/foto.jpg" alt="Foto Anang" />`.
- Ganti email hanya di `src/content/profile.ts` — semua tombol salin membaca
  dari sana.

## Koleksi gacha

Koleksi tersimpan di `localStorage` kunci `gacha-owned-v1` (array id).
"Tidak ada duplikat sampai koleksi lengkap"; setelah lengkap, undian bebas
dengan catatan. "Buka semua" membuka seluruh koleksi; "Mulai ulang" mengosongkan.

## Deploy ke Vercel

1. Push repo ke GitHub.
2. Di [vercel.com](https://vercel.com): New Project → import repo.
3. Framework: **Vite** (terdeteksi otomatis). Build: `npm run build`,
   Output: `dist`. Tidak perlu env var.
4. Setelah deploy, ganti URL `portfolio-gachapon.vercel.app` di `index.html`
   (og:url, og:image, twitter:image, JSON-LD) dengan domain asli.

Deploy lewat CLI juga bisa: `npm i -g vercel && vercel`.

## Struktur singkat

```
src/
├─ content/    data konten (ganti di sini)
├─ store/      zustand: gacha, sheet, ui
├─ lib/        audio, sfx, rarity, storage, sheet
├─ ui/         komponen halaman (Hero, Collection, Profile, ...)
└─ styles/     tokens.css, base.css, sections.css
```

`Mockup-new.html` dan `mockup-reference.html` adalah referensi desain —
tidak dipakai saat runtime.

## Yang belum selesai

- Gambar tangkapan layar asli untuk tiap proyek (field `img` masih kosong;
  kartu memakai pratinjau ilustrasi).
- Foto profil asli di bagian Profil (masih placeholder SVG).
- Domain asli di meta OG setelah deploy.
