import { COUNTRIES, Country, flagEmoji } from '../data/countries';

export type Question = {
  prompt: string; // soru metni
  big?: string; // büyük gösterilecek içerik (bayrak emojisi vb.)
  options: string[];
  answer: number;
};

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

function build(count: number, make: (c: Country, wrong: Country[]) => Question) {
  return shuffle(COUNTRIES)
    .slice(0, count)
    .map((c) => make(c, shuffle(COUNTRIES.filter((x) => x.code !== c.code)).slice(0, 3)));
}

function withOptions(right: string, wrong: string[]) {
  const options = shuffle([right, ...wrong]);
  return { options, answer: options.indexOf(right) };
}

/** Her oyunun soru üreticisi. Yeni quiz tipi oyun buraya eklenir. */
export const QUESTION_MAKERS: Record<string, (n: number) => Question[]> = {
  bayrak: (n) =>
    build(n, (c, w) => ({ prompt: 'Bu hangi ülkenin bayrağı?', big: flagEmoji(c.code), ...withOptions(c.name, w.map((x) => x.name)) })),
  baskent: (n) =>
    build(n, (c, w) => ({
      prompt: `${c.name} ülkesinin başkenti neresi?`,
      big: flagEmoji(c.code),
      ...withOptions(c.capital, w.map((x) => x.capital)),
    })),
};
