import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useProgress } from '../store/progress';
import { colors } from '../theme';

export default function RootLayout() {
  const rollover = useProgress((s) => s.rollover);
  useEffect(() => {
    // Kayıtlı veri yüklendikten sonra gün/hafta değişimini işle.
    if (useProgress.persist.hasHydrated()) rollover();
    return useProgress.persist.onFinishHydration(() => rollover());
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="oyun/[id]" options={{ gestureEnabled: false, animation: 'slide_from_bottom' }} />
        <Stack.Screen name="sonuc" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack>
    </>
  );
}
