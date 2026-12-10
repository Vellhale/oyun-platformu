import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors } from '../../theme';

const icon = (e: string) => ({ focused }: { focused: boolean }) => (
  <Text style={{ fontSize: focused ? 26 : 22, opacity: focused ? 1 : 0.6 }}>{e}</Text>
);

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarLabelStyle: { fontWeight: '800' },
        tabBarStyle: { height: 70, paddingTop: 6, borderTopWidth: 2, borderTopColor: colors.border },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Oyunlar', tabBarIcon: icon('🎮') }} />
      <Tabs.Screen name="lig" options={{ title: 'Lig', tabBarIcon: icon('🏆') }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: icon('😎') }} />
    </Tabs>
  );
}
