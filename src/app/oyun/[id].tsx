import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  BounceIn,
  FadeIn,
  SlideInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChunkyButton, ProgressBar } from '../../components/ui';
import { QUESTION_MAKERS } from '../../games/questions';
import { gameById } from '../../games/registry';
import { answerXp, perfectBonus } from '../../lib/xp';
import { colors, radius } from '../../theme';

const QUESTION_COUNT = 10;
const LIVES = 3;
const PRAISE = ['Harika! 🎉', 'Süpersin! ⭐', 'Muhteşem! 🚀', 'Bravo! 👏', 'Tam isabet! 🎯'];

export default function GameScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const game = gameById(id);
  const questions = useMemo(() => QUESTION_MAKERS[id]?.(QUESTION_COUNT) ?? [], [id]);

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [lives, setLives] = useState(LIVES);
  const [combo, setCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [xp, setXp] = useState(0);
  const [gainedNow, setGainedNow] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const startedAt = useRef(Date.now());

  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  useEffect(() => {
    startedAt.current = Date.now();
  }, [index]);

  if (!game || !questions.length) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Oyun bulunamadı.</Text>
      </SafeAreaView>
    );
  }

  const q = questions[index];
  const answered = picked !== null;
  const isRight = picked === q.answer;

  function pick(i: number) {
    if (answered) return;
    setPicked(i);
    if (i === q.answer) {
      const newCombo = combo + 1;
      const gain = answerXp(true, Date.now() - startedAt.current, newCombo);
      setCombo(newCombo);
      setBestCombo((b) => Math.max(b, newCombo));
      setCorrect((c) => c + 1);
      setXp((x) => x + gain);
      setGainedNow(gain);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      setCombo(0);
      setLives((l) => l - 1);
      setGainedNow(0);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      shake.value = withSequence(
        withTiming(-12, { duration: 50 }),
        withTiming(12, { duration: 50 }),
        withTiming(-8, { duration: 50 }),
        withTiming(8, { duration: 50 }),
        withTiming(0, { duration: 50 }),
      );
    }
  }

  function next() {
    const outOfLives = lives <= 0;
    const done = index + 1 >= questions.length || outOfLives;
    if (done) {
      const total = xp + perfectBonus(correct, questions.length);
      router.replace({
        pathname: '/sonuc',
        params: { id, xp: String(total), correct: String(correct), total: String(questions.length), combo: String(bestCombo), failed: outOfLives ? '1' : '0' },
      });
      return;
    }
    setIndex(index + 1);
    setPicked(null);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <ProgressBar value={(index + (answered ? 1 : 0)) / questions.length} color={game.color} />
        </View>
        <Text style={styles.lives}>{'❤️'.repeat(Math.max(0, lives))}{'🤍'.repeat(LIVES - Math.max(0, lives))}</Text>
      </View>

      <View style={styles.stats}>
        <Text style={styles.xpText}>⚡ {xp} XP</Text>
        {combo >= 2 && (
          <Animated.Text key={combo} entering={BounceIn} style={styles.combo}>
            🔥 {combo} seri!
          </Animated.Text>
        )}
      </View>

      <Animated.View key={index} entering={FadeIn.duration(250)} style={{ flex: 1, padding: 20 }}>
        <Text style={styles.prompt}>{q.prompt}</Text>
        {q.big && (
          <Animated.Text entering={ZoomIn.springify()} style={styles.big}>
            {q.big}
          </Animated.Text>
        )}

        <Animated.View style={[{ gap: 12, marginTop: 'auto' }, shakeStyle]}>
          {q.options.map((opt, i) => {
            let bg = '#fff';
            let border = colors.border;
            let text = colors.text;
            if (answered && i === q.answer) [bg, border, text] = ['#D7F7E3', colors.success, colors.successDark];
            else if (answered && i === picked) [bg, border, text] = ['#FFE1E2', colors.danger, colors.dangerDark];
            return (
              <ChunkyButton key={i} color={bg} colorDark={border} textColor={text} onPress={() => pick(i)} style={{ borderRadius: radius.md }}>
                <Text style={[styles.option, { color: text }]}>{opt}</Text>
              </ChunkyButton>
            );
          })}
        </Animated.View>
      </Animated.View>

      {answered && (
        <Animated.View entering={SlideInDown.springify().damping(15)} style={[styles.sheet, { backgroundColor: isRight ? '#D7F7E3' : '#FFE1E2' }]}>
          <Text style={[styles.sheetTitle, { color: isRight ? colors.successDark : colors.dangerDark }]}>
            {isRight ? PRAISE[index % PRAISE.length] : 'Olmadı! 😅'}
          </Text>
          <Text style={[styles.sheetSub, { color: isRight ? colors.successDark : colors.dangerDark }]}>
            {isRight ? `+${gainedNow} XP` : `Doğru cevap: ${q.options[q.answer]}`}
          </Text>
          <ChunkyButton
            title={lives <= 0 ? 'Bitir' : 'Devam'}
            color={isRight ? colors.success : colors.danger}
            colorDark={isRight ? colors.successDark : colors.dangerDark}
            onPress={next}
          />
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8 },
  close: { fontSize: 24, color: colors.textSoft, fontWeight: '900' },
  lives: { fontSize: 16 },
  stats: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, minHeight: 36 },
  xpText: { fontWeight: '900', color: colors.xpDark, fontSize: 16 },
  combo: { fontWeight: '900', color: colors.streak, fontSize: 18 },
  prompt: { fontSize: 22, fontWeight: '900', color: colors.text, textAlign: 'center' },
  big: { fontSize: 140, textAlign: 'center', marginVertical: 12 },
  option: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 36, gap: 8, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  sheetTitle: { fontSize: 24, fontWeight: '900' },
  sheetSub: { fontSize: 16, fontWeight: '800', marginBottom: 6 },
});
