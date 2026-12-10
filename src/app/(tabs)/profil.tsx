import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bouncy, ChunkyButton } from '../../components/ui';
import { GAMES } from '../../games/registry';
import { LEAGUES } from '../../lib/league';
import { levelFromXp } from '../../lib/xp';
import { useProgress } from '../../store/progress';
import { colors, radius, shadow } from '../../theme';

const GOALS = [20, 50, 100, 200];

export default function Profile() {
  const s = useProgress();
  const [name, setName] = useState(s.playerName);
  const lvl = levelFromXp(s.totalXp);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <View style={[styles.card, { alignItems: 'center' }]}>
          <Bouncy>😎</Bouncy>
          <Text style={styles.title}>{s.playerName}</Text>
          <Text style={styles.soft}>Misafir oyuncu · Seviye {lvl.level}</Text>
        </View>

        <View style={styles.grid}>
          <Stat emoji="⚡" label="Toplam XP" value={s.totalXp} />
          <Stat emoji="🔥" label="Gün serisi" value={s.streak} />
          <Stat emoji={LEAGUES[s.tier].emoji} label="Lig" value={LEAGUES[s.tier].name} />
          <Stat emoji="📅" label="Bu hafta" value={`${s.weeklyXp} XP`} />
        </View>

        <View style={[styles.card, { gap: 10 }]}>
          <Text style={styles.h}>Kullanıcı adı</Text>
          <TextInput value={name} onChangeText={setName} maxLength={16} style={styles.input} placeholder="Adın" />
          <ChunkyButton title="Kaydet" onPress={() => s.setName(name)} />
        </View>

        <View style={[styles.card, { gap: 10 }]}>
          <Text style={styles.h}>Günlük hedef</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {GOALS.map((g) => (
              <Pressable key={g} onPress={() => s.setDailyGoal(g)} style={[styles.goal, s.dailyGoal === g && styles.goalOn]}>
                <Text style={[styles.goalText, s.dailyGoal === g && { color: '#fff' }]}>{g} XP</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={[styles.card, { gap: 8 }]}>
          <Text style={styles.h}>Oyun istatistikleri</Text>
          {GAMES.filter((g) => g.ready).map((g) => {
            const st = s.games[g.id];
            return (
              <Text key={g.id} style={styles.soft}>
                {g.emoji} {g.title}: {st?.plays ?? 0} oyun · {st?.xp ?? 0} XP · rekor {st?.best ?? 0}
              </Text>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ emoji, label, value }: { emoji: string; label: string; value: string | number }) {
  return (
    <View style={[styles.card, styles.stat]}>
      <Text style={{ fontSize: 28 }}>{emoji}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.soft}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, ...shadow },
  title: { fontSize: 26, fontWeight: '900', color: colors.text },
  soft: { color: colors.textSoft, fontWeight: '700' },
  h: { fontSize: 18, fontWeight: '900', color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: { width: '47%', flexGrow: 1, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '900', color: colors.text },
  input: { borderWidth: 2, borderColor: colors.border, borderRadius: radius.sm, padding: 12, fontSize: 16, fontWeight: '700' },
  goal: { flex: 1, paddingVertical: 10, borderRadius: radius.sm, borderWidth: 2, borderColor: colors.border, alignItems: 'center' },
  goalOn: { backgroundColor: colors.xp, borderColor: colors.xpDark },
  goalText: { fontWeight: '900', color: colors.text },
});
