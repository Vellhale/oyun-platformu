import { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');
const COLORS = ['#7C4DFF', '#FFB627', '#2ECC71', '#FF5DA2', '#2EC4F1', '#FF7A1A'];

function Piece({ i }: { i: number }) {
  const t = useSharedValue(0);
  const startX = Math.random() * width;
  const drift = (Math.random() - 0.5) * 160;
  const spin = (Math.random() - 0.5) * 1080;
  useEffect(() => {
    t.value = withDelay(i * 25, withTiming(1, { duration: 2200 + Math.random() * 800, easing: Easing.out(Easing.quad) }));
  }, []);
  const anim = useAnimatedStyle(() => ({
    opacity: 1 - t.value * 0.6,
    transform: [
      { translateX: startX + drift * t.value },
      { translateY: -40 + t.value * (height + 80) },
      { rotate: `${spin * t.value}deg` },
    ],
  }));
  return <Animated.View style={[styles.piece, { backgroundColor: COLORS[i % COLORS.length] }, anim]} />;
}

export function Confetti({ count = 60 }: { count?: number }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: count }, (_, i) => (
        <Piece key={i} i={i} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: { position: 'absolute', width: 10, height: 16, borderRadius: 3 },
});
