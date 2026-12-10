// Lig sistemi. Şimdilik yerel: rakipler hafta anahtarından türetilen sahte oyunculardır.
// Supabase bağlanınca rakipler gerçek oyuncular olacak.

export const LEAGUES = [
  { name: 'Çaylak', emoji: '🌱', color: '#8BC34A' },
  { name: 'Bronz', emoji: '🥉', color: '#CD7F32' },
  { name: 'Gümüş', emoji: '🥈', color: '#9EA7B3' },
  { name: 'Altın', emoji: '🥇', color: '#FFB627' },
  { name: 'Elmas', emoji: '💎', color: '#2EC4F1' },
  { name: 'Efsane', emoji: '👑', color: '#7C4DFF' },
] as const;

export const GROUP_SIZE = 20;
export const PROMOTE_COUNT = 5; // ilk 5 üst lige çıkar
export const DEMOTE_COUNT = 5; // son 5 düşer

const NAMES = [
  'Zeynep', 'Mert', 'Elif', 'Can', 'Ayşe', 'Emir', 'Defne', 'Kerem', 'Ece', 'Yusuf',
  'Nehir', 'Arda', 'Duru', 'Ali', 'Selin', 'Burak', 'Asya', 'Eren', 'Lina', 'Kaan',
  'Mira', 'Deniz', 'Ada', 'Ömer', 'Ela', 'Baran', 'Su', 'Efe', 'İpek', 'Tuna',
];

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export type Rival = { id: string; name: string; xp: number; isMe?: boolean };

/** Haftanın rakipleri; XP'leri hafta ilerledikçe artar. */
export function weeklyRivals(week: string, tier: number, now = new Date(), final = false): Rival[] {
  const r = rng(hash(week + tier));
  const day = (now.getDay() + 6) % 7; // pazartesi = 0
  const progress = final ? 1 : Math.min(1, (day + now.getHours() / 24 + 0.3) / 7);
  const scale = 1 + tier * 0.5;
  return Array.from({ length: GROUP_SIZE - 1 }, (_, i) => ({
    id: `bot-${i}`,
    name: NAMES[Math.floor(r() * NAMES.length)],
    xp: Math.round(r() * 600 * scale * progress),
  }));
}

export function standings(rivals: Rival[], meName: string, meXp: number) {
  return [...rivals, { id: 'me', name: meName, xp: meXp, isMe: true }].sort((a, b) => b.xp - a.xp);
}
