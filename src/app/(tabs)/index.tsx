import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChunkyButton, ProgressBar, StatPill } from '../../components/ui';
import { GAMES } from '../../games/registry';
import { LEAGUES } from '../../lib/league';
import { levelFromXp } from '../../lib/xp';
import { useProgress } from '../../store/progress';
import { colors, radius, shadow } from '../../theme';

export default function Home() {
  const { totalXp, streak, todayXp, dailyGoal, tier, games, playerName } = useProgress();
  const lvl = levelFromXp(totalXp);
  const league = LEAGUES[tier];

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <View style={styles.topBar}>
        <StatPill emoji={league.emoji} value={league.name} color={league.color} />
        <StatPill emoji="🔥" value={streak} color={colors.streak} />
        <StatPill emoji="⚡" value={totalXp} color={colors.xpDark} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}>
        <Animated.View entering={FadeInDown.springify()} style={[styles.card, { gap: 10 }]}>
          <Text style={styles.hello}>Selam {playerName}! 👋</Text>
          <Text style={styles.soft}>Günlük hedef: {Math.min(todayXp, dailyGoal)} / {dailyGoal} XP</Text>
          <ProgressBar value={todayXp / dailyGoal} color={colors.xp} />
          <Text style={styles.soft}>Seviye {lvl.level} · {lvl.current}/{lvl.need} XP</Text>
          <ProgressBar value={lvl.current / lvl.need} color={colors.primary} height={10} />
        </Animated.View>

        <Text style={styles.section}>Oyunlar</Text>
        {GAMES.map((g, i) => (
          <Animated.View key={g.id} entering={FadeInDown.delay(100 + i * 80).springify()}>
            <ChunkyButton
              color={g.ready ? g.color : '#C9C3D6'}
              colorDark={g.ready ? g.colorDark : '#A9A3B6'}
              disabled={!g.ready}
              onPress={() => router.push(`/oyun/${g.id}`)}
            >
              <View style={styles.gameRow}>
                <Text style={{ fontSize: 40 }}>{g.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.gameTitle}>{g.title}</Text>
                  <Text style={styles.gameSub}>{g.subtitle}</Text>
                </View>
                {g.ready && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>🏅 {games[g.id]?.best ?? 0}</Text>
                  </View>
                )}
              </View>
            </ChunkyButton>
          </Animated.View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, ...shadow },
  hello: { fontSize: 24, fontWeight: '900', color: colors.text },
  soft: { color: colors.textSoft, fontWeight: '700' },
  section: { fontSize: 20, fontWeight: '900', color: colors.text, marginTop: 4 },
  gameRow: { flexDirection: 'row', alignItems: 'center', gap: 14, width: '100%' },
  gameTitle: { color: '#fff', fontSize: 20, fontWeight: '900' },
  gameSub: { color: 'rgba(255,255,255,0.85)', fontWeight: '700' },
  badge: { backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { color: '#fff', fontWeight: '900' },
});
