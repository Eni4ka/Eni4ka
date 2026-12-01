import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { TRAIT_KEYS, ageFromBirthYear, portrait, portraitDescription } from '../../../domain/temperament';
import { useAppStore } from '../../../store/AppStore';
import { Button, Screen, T, TraitScale, ageLabel } from '../../../ui/components';
import { colors, radius, space } from '../../../ui/theme';

export default function ChildPortrait() {
  const { id, fresh } = useLocalSearchParams<{ id: string; fresh?: string }>();
  const { children, setActiveChild } = useAppStore();
  const child = children.find((c) => c.id === id);

  if (!child) {
    return (
      <Screen>
        <T v="small">Ребёнок не найден.</T>
      </Screen>
    );
  }

  const age = ageFromBirthYear(child.birthYear);
  const goHome = () => {
    setActiveChild(child.id);
    router.replace('/');
  };

  if (!child.traits) {
    return (
      <Screen footer={<Button title="Пройти тест (2 минуты)" onPress={() => router.push(`/child/${child.id}/quiz`)} />}>
        <T v="h1">{`${child.name}, ${ageLabel(age)}`}</T>
        <T>Тест ещё не пройден. Пока советы подбираются только по возрасту. Ответьте на 12 вопросов — и схемы подстроятся под характер.</T>
      </Screen>
    );
  }

  const title = portrait(child.traits, child.gender);
  return (
    <Screen
      footer={
        <Button
          title={fresh ? 'Смотреть подобранные схемы' : 'К подборке'}
          onPress={goHome}
        />
      }
    >
      <View style={{ backgroundColor: colors.primary, borderRadius: radius.xxl, padding: space.xl, gap: 8 }}>
        <T v="smallBold" style={{ color: colors.primarySoft }}>
          {`${fresh ? 'Портрет готов · ' : ''}${child.name}, ${ageLabel(age)}`}
        </T>
        <T v="h1" style={{ color: colors.primaryText }}>
          {title.charAt(0).toUpperCase() + title.slice(1)}
        </T>
        <T style={{ color: colors.primaryText }}>{portraitDescription(child.traits, child.name)}</T>
      </View>

      <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: space.lg, gap: 14 }}>
        {TRAIT_KEYS.map((k) => (
          <TraitScale key={k} trait={k} value={child.traits![k]} />
        ))}
      </View>

      <T v="small">
        Это подсказка, а не диагноз. Характер не хороший и не плохой — под него просто подбираются разные подходы.
      </T>
      <Button title="Перепройти тест" variant="ghost" onPress={() => router.push(`/child/${child.id}/quiz`)} />
    </Screen>
  );
}
