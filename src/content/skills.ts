export interface SkillCategory {
  id: string
  jp: string
  label: string
  c: string
}

export const SKILL_CATS: SkillCategory[] = [
  { id: 'web', jp: '主食', label: 'Web', c: 'var(--yellow)' },
  { id: 'game', jp: '主菜', label: 'Game', c: 'var(--red)' },
  { id: 'data', jp: '副菜', label: 'Data', c: 'var(--green)' },
  { id: 'node', jp: '漬物', label: 'Backend', c: 'var(--pink)' },
]

export interface Skill {
  cat: string
  name: string
  /** label kecil di jendela ikon; kosong = tanpa label */
  fl?: string
  lv?: number // 1..5
  icon?: string // kunci ikon bento
  hero?: boolean // hidangan besar (tidak dirender sebagai baris)
  slot?: boolean // tempat kosong untuk skill yang sedang dipelajari
  note: string
  /** proyek tempat skill dipakai; kosong = belum ada proyek publik */
  used?: string[]
}

export const SKILLS: Skill[] = [
  { cat: 'web', name: 'HTML dan CSS', fl: 'HTML', lv: 3, icon: 'onigiri', note: 'Tata letak responsif.', used: ['Sunflower Balance'] },
  { cat: 'web', name: 'Tailwind CSS', fl: 'TW', lv: 3, icon: 'kamaboko', note: 'Gaya utilitas untuk antarmuka.', used: ['Sunflower Balance', 'Perelek RW', 'TwoMate Studio'] },
  { cat: 'web', name: 'JavaScript', fl: 'JS', lv: 3, icon: 'tamago', note: 'Interaksi dan logika antarmuka.', used: ['Sunflower Balance'] },
  { cat: 'web', name: 'React dan Next.js', fl: 'React', lv: 3, icon: 'naruto', note: 'Aplikasi web dengan komponen dan routing.', used: ['FloraID', 'Perelek RW', 'TwoMate Studio'] },
  { cat: 'game', name: 'Luau dan Roblox', fl: 'Lu', lv: 4, icon: 'tako', hero: true, note: 'ModuleScript, RemoteEvents, dan OOP.', used: ['Terminal Hacker', 'Test Typing'] },
  { cat: 'game', name: 'Roblox Studio', fl: 'RS', lv: 4, icon: 'karaage', note: 'Membangun dan menguji game.', used: ['Terminal Hacker', 'Test Typing'] },
  { cat: 'game', name: 'DataStore', fl: 'DS', lv: 4, icon: 'gyoza', note: 'Menyimpan progres pemain.', used: ['Terminal Hacker'] },
  { cat: 'data', name: 'Python', fl: 'Py', lv: 3, icon: 'brocc', note: 'Dasar analisis dan skrip.', used: ['FloraID', 'Analisis lari atlet'] },
  { cat: 'data', name: 'Pandas dan NumPy', fl: 'Pd', lv: 3, icon: 'edamame', note: 'Mengolah data.', used: ['Analisis lari atlet'] },
  { cat: 'data', name: 'Machine learning', fl: 'ML', lv: 3, icon: 'dango', note: 'Model dari data.', used: ['FloraID'] },
  { cat: 'node', name: 'Node.js', fl: 'Node', lv: 2, icon: 'ume', note: 'Backend dasar.' },
  { cat: 'node', name: 'Express', fl: 'Ex', lv: 2, icon: 'pickle', note: 'Rute dan API sederhana.' },
  { cat: 'node', slot: true, name: 'Slot kosong', note: 'Skill berikutnya masuk di sini.' },
]
