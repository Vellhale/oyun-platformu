// Platformdaki oyunlar. Yeni oyun: src/app/oyun/<id>.tsx ekranı yaz, buraya bir satır ekle.
export type GameInfo = {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  colorDark: string;
  ready: boolean;
};

export const GAMES: GameInfo[] = [
  { id: 'bayrak', title: 'Bayrak Bilmece', subtitle: 'Bayrağı gör, ülkeyi bul', emoji: '🚩', color: '#7C4DFF', colorDark: '#5B2FD6', ready: true },
  { id: 'baskent', title: 'Başkenti Bul', subtitle: 'Ülkenin başkenti neresi?', emoji: '🏛️', color: '#2EC4F1', colorDark: '#139CC8', ready: true },
  { id: 'genel-kultur', title: 'Genel Kültür', subtitle: 'Yakında', emoji: '🧠', color: '#FF5DA2', colorDark: '#D93F82', ready: false },
  { id: 'kelime', title: 'Kelime Avı', subtitle: 'Yakında', emoji: '🔤', color: '#2ECC71', colorDark: '#20A85A', ready: false },
];

export const gameById = (id: string) => GAMES.find((g) => g.id === id);
