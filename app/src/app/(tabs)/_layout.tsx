import { Tabs } from 'expo-router';

import { Icon } from '../../ui/icons';
import { colors, ff } from '../../ui/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: ff.bold, fontSize: 12 },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Главная', tabBarIcon: ({ color }) => <Icon name="home" color={color} /> }}
      />
      <Tabs.Screen
        name="plans"
        options={{ title: 'Мои планы', tabBarIcon: ({ color }) => <Icon name="plans" color={color} /> }}
      />
      <Tabs.Screen
        name="kids"
        options={{ title: 'Дети', tabBarIcon: ({ color }) => <Icon name="kids" color={color} /> }}
      />
    </Tabs>
  );
}
