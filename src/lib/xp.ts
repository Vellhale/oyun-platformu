// XP hesapları. İleride aynı mantık Supabase Edge Function'a taşınacak (hile önlemi).

export const XP_PER_CORRECT = 10;
export const SPEED_BONUS_MAX = 5; // hızlı cevap bonusu
export const COMBO_BONUS = 5; // her 3'lü seride

export function answerXp(correct: boolean, msTaken: number, combo: number): number {
  if (!correct) return 0;
  const speed = Math.max(0, Math.round(SPEED_BONUS_MAX * (1 - msTaken / 10000)));
  const comboBonus = combo > 0 && combo % 3 === 0 ? COMBO_BONUS : 0;
  return XP_PER_CORRECT + speed + comboBonus;
}

/** Tüm sorular doğruysa bitirme bonusu. */
export function perfectBonus(correct: number, total: number) {
  return correct === total ? 20 : 0;
}

/** Seviye: her seviye bir öncekinden biraz daha fazla XP ister. */
export function levelFromXp(xp: number) {
  let level = 1;
  let need = 100;
  let rest = xp;
  while (rest >= need) {
    rest -= need;
    level++;
    need = Math.round(need * 1.2);
  }
  return { level, current: rest, need };
}

export function todayKey(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

/** ISO hafta anahtarı, örn. "2026-W50". Haftalık lig için. */
export function weekKey(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${week}`;
}
