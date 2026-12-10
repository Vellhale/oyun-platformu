import * as Haptics from 'expo-haptics';
import { ReactNode, useEffect } from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, radius } from '../theme';

/** Kalın alt gölgeli, basınca çöken "tok" buton. */
export function ChunkyButton({
  title,
  onPress,
  color = colors.primary,
  colorDark = colors.primaryDark,
  textColor = '#fff',
  disabled,
  style,
  children,
}: {
  title?: string;
  onPress?: () => void;
  color?: string;
  colorDark?: string;
  textColor?: string;
  disabled?: boolean;
  style?: ViewStyle;
  children?: ReactNode;
}) {
  const down = useSharedValue(0);
  const anim = useAnimatedStyle(() => ({
    transform: [{ translateY: down.value * 4 }, { scale: 1 - down.value * 0.02 }],
  }));
  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => {
        down.value = withTiming(1, { duration: 60 });
        Haptics.selectionAsync().catch(() => {});
      }}
      onPressOut={() => (down.value = withSpring(0))}
      onPress={onPress}
      style={[{ opacity: disabled ? 0.5 : 1 }, style]}
    >
      <View style={[styles.btnShadow, { backgroundColor: colorDark }]} />
      <Animated.View style={[styles.btn, { backgroundColor: color }, anim]}>
        {children ?? <Text style={[styles.btnText, { color: textColor }]}>{title}</Text>}
      </Animated.View>
    </Pressable>
  );
}

/** Dolumu yaylanarak değişen ilerleme çubuğu. */
export function ProgressBar({ value, color = colors.success, height = 16 }: { value: number; color?: string; height?: number }) {
  const w = useSharedValue(0);
  useEffect(() => {
    w.value = withSpring(Math.max(0, Math.min(1, value)), { damping: 14 });
  }, [value]);
  const anim = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]}>
      <Animated.View style={[{ height: '100%', backgroundColor: color, borderRadius: height / 2 }, anim]}>
        <View style={styles.shine} />
      </Animated.View>
    </View>
  );
}

/** Üst bardaki küçük istatistik rozeti; değer değişince zıplar. */
export function StatPill({ emoji, value, color }: { emoji: string; value: number | string; color: string }) {
  const s = useSharedValue(1);
  useEffect(() => {
    s.value = withSequence(withSpring(1.3), withSpring(1));
  }, [value]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <Animated.View style={[styles.pill, anim]}>
      <Text style={{ fontSize: 18 }}>{emoji}</Text>
      <Text style={[styles.pillText, { color }]}>{value}</Text>
    </Animated.View>
  );
}

/** Sürekli hafifçe sallanan/zıplayan emoji (maskot hissi). */
export function Bouncy({ children, size = 64 }: { children: string; size?: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(withSequence(withTiming(-8, { duration: 600 }), withTiming(0, { duration: 600 })), -1);
  }, []);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.Text style={[{ fontSize: size, textAlign: 'center' }, anim]}>{children}</Animated.Text>;
}

const styles = StyleSheet.create({
  btnShadow: { position: 'absolute', left: 0, right: 0, top: 4, bottom: -4, borderRadius: radius.md },
  btn: { borderRadius: radius.md, paddingVertical: 16, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 18, fontWeight: '800', letterSpacing: 0.5 },
  track: { width: '100%', backgroundColor: colors.border, overflow: 'hidden' },
  shine: { position: 'absolute', top: 3, left: 8, right: 8, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#fff', borderRadius: 20 },
  pillText: { fontSize: 16, fontWeight: '800' },
});
