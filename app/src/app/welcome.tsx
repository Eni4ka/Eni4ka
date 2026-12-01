import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Body, Bullet, Button } from '../ui/components';
import { colors, font, space } from '../ui/theme';

export default function Welcome() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flex: 1, padding: space.xl, justifyContent: 'center' }}>
        <Text style={{ fontSize: 56, marginBottom: space.lg }}>🗝️</Text>
        <Text style={[font.h1, { marginBottom: space.md }]}>Ключик к вашему ребёнку</Text>
        <Body style={{ marginBottom: space.xl, color: colors.textMuted }}>
          Рабочие схемы воспитания под характер именно вашего ребёнка — с планом, примерами и честными оценками
          других родителей.
        </Body>
        <Bullet>Короткий тест на темперамент — 2 минуты</Bullet>
        <Bullet>Пошаговые планы для истерик, ссор, сборов, сна и уроков</Bullet>
        <Bullet>Объяснение, почему это работает и чего ждать</Bullet>
        <Bullet>Попробуйте схему 2–3 недели и отметьте: помогло или нет</Bullet>
        <View style={{ height: space.xl }} />
        <Button title="Добавить ребёнка" onPress={() => router.replace('/child/new')} />
      </View>
    </SafeAreaView>
  );
}
