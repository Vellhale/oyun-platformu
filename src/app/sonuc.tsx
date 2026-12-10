import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { BounceIn, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Confetti } from '../components/Confetti';
import { Bouncy, ChunkyButton } from '../components/ui';
import { gameById } from '../games/registry';
import { useProgress } from '../store/progress';
import { colors, radius, shadow } from '../theme';

export default function Result() {
  const p = useLocalSearchParams<{ id: string; xp: string; correct: string; total: string; combo: string; failed: string }>();
  const game = gameById(p.id);
  const xp = Number(p.xp);
  const correct = Number(p.correct);
  const total = Number(p.total);
  const failed = p.failed === '1';
  const finishGame = useProgress((s) => s.finishGame);
  const streak = useProgress((s) => s.streak);
  const [info, setInfo] = useState<{ newBest: boolean; streakUp: boolean } | null>(null);
  const saved = useRef(false);

  useEffect(() => {
    if (saved.current) return; // XP'yi bir kez yaz
    saved.current = true;
    setInfo(finishGame(p.id, xp, correct));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, []);

  const great = !failed && correct / total >= 0.7;

  return (
    <SafeAreaView style={styles.wrap}>
      {great && <Confetti />}
      <Bouncy size={96}>{failed ? '💔' : correct === total ? '🏆' : great ? '🎉' : '💪'}</Bouncy>
      <Animated.Text entering={FadeInUp.delay(150)} style={styles.title}>
        {failed ? 'Canların bitti!' : correct === total ? 'Kusursuz!' : great ? 'Ders tamam!' : 'İyi deneme!'}
      </Animated.Text>
      <Text style={styles.sub}>{game?.title}</Text>

      <View style={styles.row}>
        <Box delay={300} color={colors.xp} label="Kazanılan XP" value={`⚡ ${xp}`} />
        <Box delay={450} color={colors.success} label="Doğru" value={`🎯 ${correct}/${total}`} />
        <Box delay={600} color={colors.streak} label="En iyi seri" value={`🔥 ${p.combo}`} />
      </View>

      {info?.newBest && (
        <Animated.Text entering={BounceIn.delay(800)} style={styles.banner}>🏅 Yeni rekor!</Animated.Text>
      )}
      {info?.streakUp && (
        <Animated.Text entering={BounceIn.delay(1000)} style={[styles.banner, { color: colors.streak }]}>
          🔥 Gün serin {streak} oldu!
        </Animated.Text>
      )}

      <View style={{ marginTop: 'auto', alignSelf: 'stretch', gap: 12 }}>
        <ChunkyButton title="Tekrar oyna" color={game?.color} colorDark={game?.colorDark} onPress={() => router.replace(`/oyun/${p.id}`)} />
        <ChunkyButton title="Ana menü" color="#fff" colorDark={colors.border} textColor={colors.text} onPress={() => router.dismissTo('/')} />
      </View>
    </SafeAreaView>
  );
}

function Box({ label, value, color, delay }: { label: string; value: string; color: string; delay: number }) {
  return (
    <Animated.View entering={ZoomIn.delay(delay).springify()} style={[styles.box, { borderColor: color }]}>
      <Text style={[styles.boxLabel, { backgroundColor: color }]}>{label}</Text>
      <Text style={[styles.boxValue, { color }]}>{value}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', padding: 24, backgroundColor: colors.bg },
  title: { fontSize: 32, fontWeight: '900', color: colors.text, marginTop: 8 },
  sub: { color: colors.textSoft, fontWeight: '800', fontSize: 16 },
  row: { flexDirection: 'row', gap: 10, marginTop: 28 },
  box: { flex: 1, borderWidth: 3, borderRadius: radius.md, backgroundColor: '#fff', overflow: 'hidden', alignItems: 'center', ...shadow },
  boxLabel: { alignSelf: 'stretch', textAlign: 'center', color: '#fff', fontWeight: '900', fontSize: 12, paddingVertical: 4 },
  boxValue: { fontSize: 20, fontWeight: '900', paddingVertical: 12 },
  banner: { marginTop: 20, fontSize: 20, fontWeight: '900', color: colors.primary },
});
