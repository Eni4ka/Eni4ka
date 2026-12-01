import { Manrope_400Regular } from '@expo-google-fonts/manrope/400Regular';
import { Manrope_600SemiBold } from '@expo-google-fonts/manrope/600SemiBold';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppStoreProvider, useAppStore } from '../store/AppStore';
import { syncDailyReminder } from '../store/reminders';
import { colors, ff } from '../ui/theme';

/** Re-schedules the evening reminder whenever settings or active trials change. */
function ReminderSync() {
  const { hydrated, settings, trials } = useAppStore();
  const hasActive = trials.some((t) => !t.finishedAt);
  const { enabled, hour, minute } = settings.reminder;
  useEffect(() => {
    if (!hydrated) return;
    void syncDailyReminder({ enabled, hour, minute }, hasActive);
  }, [hydrated, enabled, hour, minute, hasActive]);
  return null;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Manrope_400Regular,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });

  if (!fontsLoaded && !fontError) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <ReminderSync />
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg },
            headerShadowVisible: false,
            headerTintColor: colors.text,
            headerTitleStyle: { color: colors.text, fontFamily: ff.extrabold, fontSize: 17 },
            headerBackButtonDisplayMode: 'minimal',
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
          <Stack.Screen name="child/new" options={{ title: '' }} />
          <Stack.Screen name="child/[id]/index" options={{ title: '' }} />
          <Stack.Screen name="child/[id]/edit" options={{ title: 'Профиль ребёнка' }} />
          <Stack.Screen name="child/[id]/quiz" options={{ title: '' }} />
          <Stack.Screen name="situation/[id]" options={{ title: '' }} />
          <Stack.Screen name="playbook/[id]/index" options={{ title: '' }} />
          <Stack.Screen
            name="playbook/[id]/cheatsheet"
            options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'fade' }}
          />
          <Stack.Screen
            name="playbook/[id]/start"
            options={{
              headerShown: false,
              presentation: 'transparentModal',
              animation: 'fade',
              contentStyle: { backgroundColor: 'transparent' },
            }}
          />
          <Stack.Screen name="checkin/[trialId]" options={{ title: '' }} />
          <Stack.Screen name="review/[trialId]" options={{ title: '' }} />
        </Stack>
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}
