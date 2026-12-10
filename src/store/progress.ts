import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEMOTE_COUNT, LEAGUES, PROMOTE_COUNT, standings, weeklyRivals } from '../lib/league';
import { todayKey, weekKey } from '../lib/xp';

export type GameStats = { xp: number; best: number; plays: number };

export type LeagueResult = { from: number; to: number; rank: number } | null;

type State = {
  playerName: string;
  totalXp: number;
  games: Record<string, GameStats>;

  streak: number;
  lastPlayedDay: string | null;
  dailyGoal: number;
  todayXp: number;
  todayKey: string;

  tier: number;
  weekKey: string;
  weeklyXp: number;
  lastLeagueResult: LeagueResult;

  setName: (name: string) => void;
  setDailyGoal: (goal: number) => void;
  /** Uygulama açılışında gün/hafta değişimini işler. */
  rollover: () => void;
  finishGame: (gameId: string, xp: number, score: number) => { newBest: boolean; streakUp: boolean };
  clearLeagueResult: () => void;
};

function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
}

export const useProgress = create<State>()(
  persist(
    (set, get) => ({
      playerName: 'Misafir',
      totalXp: 0,
      games: {},
      streak: 0,
      lastPlayedDay: null,
      dailyGoal: 50,
      todayXp: 0,
      todayKey: todayKey(),
      tier: 0,
      weekKey: weekKey(),
      weeklyXp: 0,
      lastLeagueResult: null,

      setName: (playerName) => set({ playerName: playerName.trim() || 'Misafir' }),
      setDailyGoal: (dailyGoal) => set({ dailyGoal }),

      rollover: () => {
        const s = get();
        const today = todayKey();
        const patch: Partial<State> = {};

        if (s.todayKey !== today) {
          patch.todayKey = today;
          patch.todayXp = 0;
        }
        // Dün oynanmadıysa seri kırılır.
        if (s.lastPlayedDay && daysBetween(s.lastPlayedDay, today) > 1 && s.streak > 0) {
          patch.streak = 0;
        }

        const week = weekKey();
        if (s.weekKey !== week) {
          const table = standings(weeklyRivals(s.weekKey, s.tier, new Date(), true), s.playerName, s.weeklyXp);
          const rank = table.findIndex((r) => r.isMe) + 1;
          let to = s.tier;
          if (s.weeklyXp > 0 && rank <= PROMOTE_COUNT) to = Math.min(LEAGUES.length - 1, s.tier + 1);
          else if (rank > table.length - DEMOTE_COUNT) to = Math.max(0, s.tier - 1);
          patch.lastLeagueResult = { from: s.tier, to, rank };
          patch.tier = to;
          patch.weekKey = week;
          patch.weeklyXp = 0;
        }
        if (Object.keys(patch).length) set(patch);
      },

      finishGame: (gameId, xp, score) => {
        get().rollover();
        const s = get();
        const today = todayKey();
        const prev = s.games[gameId] ?? { xp: 0, best: 0, plays: 0 };
        const newBest = score > prev.best;
        const streakUp = s.lastPlayedDay !== today;

        set({
          totalXp: s.totalXp + xp,
          weeklyXp: s.weeklyXp + xp,
          todayXp: s.todayXp + xp,
          games: {
            ...s.games,
            [gameId]: { xp: prev.xp + xp, best: Math.max(prev.best, score), plays: prev.plays + 1 },
          },
          streak: streakUp ? s.streak + 1 : s.streak,
          lastPlayedDay: today,
        });
        return { newBest, streakUp };
      },

      clearLeagueResult: () => set({ lastLeagueResult: null }),
    }),
    {
      name: 'oyun-platformu-progress',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
