import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInRight, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChunkyButton } from '../../components/ui';
import { GAMES } from '../../games/registry';
import { DEMOTE_COUNT, LEAGUES, PROMOTE_COUNT, standings, weeklyRivals } from '../../lib/league';
import { useProgress } from '../../store/progress';
import { colors, radius, shadow } from '../../theme';

type Tab = 'lig' | 'genel' | string;

export default function LeagueScreen() {
  const s = useProgress();
  const [tab, setTab] = useState<Tab>('lig');
  const league = LEAGUES[s.tier];

  // Yerel taslak: rakipler sahte. Supabase'e geçince gerçek oyuncular gelecek.
  const rows = useMemo(() => {
    const rivals = weeklyRivals(s.weekKey, s.tier);
    if (tab === 'lig') return standings(rivals, s.playerName, s.weeklyXp);
    if (tab === 'genel') return standings(rivals.map((r) => ({ ...r, xp: r.xp * 4 })), s.playerName, s.totalXp);
    const mine = s.games[tab]?.best ?? 0;
    return standings(rivals.map((r) => ({ ...r, xp: Math.round((r.xp / 60) % 11) })), s.playerName, mine);
  }, [tab, s.weekKey, s.tier, s.weeklyXp, s.totalXp, s.games, s.playerName]);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'lig', label: `${league.emoji} Haftalık` },
    { id: 'genel', label: '🌍 Genel' },
    ...GAMES.filter((g) => g.ready).map((g) => ({ id: g.id, label: `${g.emoji} ${g.title}` })),
  ];

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      {s.lastLeagueResult && (
        <Animated.View entering={ZoomIn.springify()} style={[styles.result, shadow]}>
          <Text style={{ fontSize: 48 }}>
            {s.lastLeagueResult.to > s.lastLeagueResult.from ? '🎉' : s.lastLeagueResult.to < s.lastLeagueResult.from ? '😢' : '💪'}
          </Text>
          <Text style={styles.resultText}>
            Geçen hafta {s.lastLeagueResult.rank}. oldun.{'\n'}
            {s.lastLeagueResult.to > s.lastLeagueResult.from
              ? `${LEAGUES[s.lastLeagueResult.to].name} ligine yükseldin!`
              : s.lastLeagueResult.to < s.lastLeagueResult.from
                ? `${LEAGUES[s.lastLeagueResult.to].name} ligine düştün.`
                : 'Liginde kaldın.'}
          </Text>
          <ChunkyButton title="Harika!" onPress={s.clearLeagueResult} style={{ alignSelf: 'stretch' }} />
        </Animated.View>
      )}

      <View style={[styles.header, { backgroundColor: league.color }]}>
        <Text style={{ fontSize: 44 }}>{league.emoji}</Text>
        <Text style={styles.headerTitle}>{league.name} Ligi</Text>
        <Text style={styles.headerSub}>İlk {PROMOTE_COUNT} üst lige çıkar, son {DEMOTE_COUNT} düşer</Text>
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={tabs}
        keyExtractor={(t) => t.id}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ padding: 12, gap: 8 }}
        renderItem={({ item }) => (
          <Pressable onPress={() => setTab(item.id)} style={[styles.chip, tab === item.id && styles.chipOn]}>
            <Text style={[styles.chipText, tab === item.id && { color: '#fff' }]}>{item.label}</Text>
          </Pressable>
        )}
      />

      <FlatList
        data={rows}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 30, gap: 6 }}
        renderItem={({ item, index }) => {
          const zone = tab === 'lig' ? (index < PROMOTE_COUNT ? 'up' : index >= rows.length - DEMOTE_COUNT ? 'down' : null) : null;
          return (
            <Animated.View
              entering={FadeInRight.delay(index * 30)}
              style={[styles.row, item.isMe && styles.rowMe, zone === 'up' && styles.up, zone === 'down' && styles.down]}
            >
              <Text style={styles.rank}>{index < 3 ? ['🥇', '🥈', '🥉'][index] : index + 1}</Text>
              <Text style={[styles.name, item.isMe && { color: colors.primary }]}>
                {item.name}{item.isMe ? ' (sen)' : ''}
              </Text>
              <Text style={styles.xp}>{item.xp} {tab === 'lig' || tab === 'genel' ? 'XP' : 'puan'}</Text>
            </Animated.View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { margin: 16, marginBottom: 0, borderRadius: radius.lg, padding: 16, alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 24, fontWeight: '900' },
  headerSub: { color: '#fff', fontWeight: '700', opacity: 0.9 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 2, borderColor: colors.border },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primaryDark },
  chipText: { fontWeight: '800', color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: radius.sm, padding: 12, gap: 10, borderWidth: 2, borderColor: 'transparent' },
  rowMe: { borderColor: colors.primary },
  up: { backgroundColor: '#E8F9EF' },
  down: { backgroundColor: '#FFECEC' },
  rank: { width: 32, fontSize: 18, fontWeight: '900', textAlign: 'center', color: colors.textSoft },
  name: { flex: 1, fontWeight: '800', fontSize: 16, color: colors.text },
  xp: { fontWeight: '900', color: colors.xpDark },
  result: { position: 'absolute', zIndex: 10, top: 120, left: 24, right: 24, backgroundColor: '#fff', borderRadius: radius.lg, padding: 20, alignItems: 'center', gap: 12 },
  resultText: { fontSize: 18, fontWeight: '800', textAlign: 'center', color: colors.text },
});
