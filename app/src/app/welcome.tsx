import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, T } from '../ui/components';
import { Icon, type IconName } from '../ui/icons';
import { colors, radius, space } from '../ui/theme';

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'target', title: 'Под характер, а не только возраст', text: 'Тест на 2 минуты — и советы именно для вашего ребёнка.' },
  { icon: 'plans', title: 'Проба на 2–3 недели', text: 'Пошаговый план, готовые фразы и понятно, чего ждать и когда.' },
  { icon: 'shield', title: 'Честные оценки', text: 'Только от родителей, которые попробовали схему. Никаких купленных отзывов.' },
];

export default function Welcome() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flex: 1, paddingHorizontal: space.xxl, paddingTop: 40, paddingBottom: space.xxl, gap: 28 }}>
        <View style={{ gap: space.lg }}>
          <View style={styles.logo}>
            <Icon name="key" size={34} color={colors.primaryText} />
          </View>
          <T v="h1" style={{ fontSize: 34, lineHeight: 40 }}>
            Ключик
          </T>
          <T v="bodyBold" style={{ fontSize: 19, lineHeight: 27 }}>
            Рабочие схемы воспитания под характер вашего ребёнка
          </T>
        </View>
        <View style={{ gap: space.xl }}>
          {FEATURES.map((f) => (
            <View key={f.title} style={{ flexDirection: 'row', gap: 14 }}>
              <View style={styles.icon}>
                <Icon name={f.icon} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="bodyBold" style={{ fontSize: 16 }}>
                  {f.title}
                </T>
                <T v="small" style={{ fontSize: 14, lineHeight: 20 }}>
                  {f.text}
                </T>
              </View>
            </View>
          ))}
        </View>
        <View style={{ flex: 1 }} />
        <View style={{ gap: 14 }}>
          <Button title="Добавить ребёнка" onPress={() => router.push('/child/new')} />
          <T v="small" style={{ textAlign: 'center' }}>
            Без регистрации. Данные хранятся только на вашем телефоне. Это не медицинский совет.
          </T>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
