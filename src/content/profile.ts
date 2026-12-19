export const MAIL = 'anangismail57@gmail.com'

/* Tujuan tiket kontak. Menambah tujuan baru = cukup tambah entri di sini:
   label/href/text dipakai Profil & tiket; to/kelas/fare mengisi tiket
   transit (乗換); c = kunci warna token tag (sky/pink/mint/yellow/green). */
export const LINKS = {
  github: {
    label: 'GitHub',
    href: 'https://github.com/AkzAkr',
    text: 'AkzAkr',
    to: 'GITHUB',
    kelas: 'KODE',
    fare: '1 KOIN',
    c: 'sky',
  },
  linkedin: {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/anang-ismail-2b326a409',
    text: 'anang-ismail-2b326a409',
    to: 'LINKEDIN',
    kelas: 'PROFIL',
    fare: '1 KOIN',
    c: 'pink',
  },
  roblox: {
    label: 'Roblox',
    href: 'https://www.roblox.com/users/9690392018/profile',
    text: 'users/9690392018',
    to: 'ROBLOX',
    kelas: 'GAME',
    fare: '1 KOIN',
    c: 'mint',
  },
  instagram: {
    label: 'Instagram', // nama tombol & bubble
    href: 'https://instagram.com/ivchzzz_', // tujuan Berangkat
    text: 'username', // (dipakai Profil, opsional di sini)
    to: 'INSTAGRAM', // chip KE di tiket
    kelas: 'SOSIAL', // chip KELAS
    fare: '1 KOIN', // chip FARE
    c: 'yellow', // warna tag: sky/pink/mint/yellow/green
  },
} as const

export const SAY =
  'Mahasiswa Teknik Informatika yang mengembangkan keterampilannya lewat proyek nyata: pengembangan web front-end, sistem game Roblox (Luau), dan analisis data. Fokusnya konsisten — kode yang rapi, keputusan yang berbasis data, dan hasil yang benar-benar dipakai pengguna. Di situs ini, setiap proyek dikemas sebagai kapsul: buka satu, dan temukan cara kerjanya.'

export const OPEN_FOR = [
  { label: 'Magang', c: 'var(--sky)', r: '-2deg' },
  { label: 'Kolaborasi front-end', c: 'var(--pink)', r: '1.5deg' },
  { label: 'Game development', c: 'var(--mint)', r: '-1deg' },
  { label: 'Data science', c: 'var(--cream)', r: '2deg' },
]

/** 4-koma: cara kerja dalam empat panel. face = kunci ikon wajah (f1..f4). */
export const KOMA = [
  {
    kk: '起',
    face: 'f1',
    title: 'Ngobrol',
    text: 'Ceritakan kebutuhanmu. Kita tentukan target dan jadwal.',
  },
  {
    kk: '承',
    face: 'f2',
    title: 'Rancang',
    text: 'Saya membuat desain dan prototipe, kamu memberi masukan.',
  },
  {
    kk: '転',
    face: 'f3',
    title: 'Uji',
    text: 'Kode dirapikan dan dicoba sampai bug-nya habis.',
  },
  {
    kk: '結',
    face: 'f4',
    title: 'Rilis',
    text: 'Diluncurkan, dan kamu bisa langsung memakainya.',
  },
]
