import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Alert, Platform, Text } from 'react-native';

import { PLAYBOOKS } from '../../../content';
import { recommend } from '../../../domain/recommend';
import { TRAIT_KEYS, ageFromBirthYear, portrait } from '../../../domain/temperament';
import { useAppStore } from '../../../store/AppStore';
import { Body, Button, Card, Muted, Screen, SectionTitle, TraitBar, plural } from '../../../ui/components';
import { font, space } from '../../../ui/theme';

export default function ChildProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { children, removeChild } = useAppStore();
  const child = children.find((c) => c.id === id);

  if (!child) {
    return (
      <Screen>
        <Muted>Ребёнок не найден.</Muted>
      </Screen>
    );
  }

  const age = ageFromBirthYear(child.birthYear);

  const confirmRemove = () => {
    const doRemove = () => {
      removeChild(child.id);
      router.replace('/');
    };
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(`Удалить профиль «${child.name}»?`)) doRemove();
      return;
    }
    Alert.alert('Удалить профиль?', `Профиль «${child.name}» и все планы ребёнка будут удалены.`, [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: doRemove },
    ]);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: child.name }} />
      <Text style={font.h1}>
        {child.name}, {age} {plural(age, 'год', 'года', 'лет')}
      </Text>

      {child.traits ? (
        <>
          <Body style={{ marginTop: space.sm }}>
            {child.gender === 'girl' ? 'Она' : 'Он'}: <Text style={{ fontWeight: '700' }}>{portrait(child.traits, child.gender)}</Text>
          </Body>
          <SectionTitle>Профиль темперамента</SectionTitle>
          <Card>
            {TRAIT_KEYS.map((key) => (
              <TraitBar key={key} trait={key} value={child.traits![key]} />
            ))}
          </Card>
          <Muted>
            Темперамент — врождённые особенности, а не «хорошо» или «плохо». Схемы в приложении подстраиваются под
            эти шкалы.
          </Muted>

          <SectionTitle>Подходит в первую очередь</SectionTitle>
          {recommend(PLAYBOOKS, age, child.traits, 3).map((p) => (
            <Card key={p.id} onPress={() => router.push(`/playbook/${p.id}`)}>
              <Text style={font.h3}>{p.title}</Text>
              <Muted>{p.summary}</Muted>
            </Card>
          ))}
          <Button title="Пройти тест заново" variant="secondary" onPress={() => router.push(`/child/${child.id}/quiz`)} />
        </>
      ) : (
        <>
          <Body style={{ marginVertical: space.lg }}>
            Тест из 12 вопросов покажет, какой у ребёнка темперамент, и советы станут точнее.
          </Body>
          <Button title="Пройти тест" onPress={() => router.push(`/child/${child.id}/quiz`)} />
        </>
      )}
      <Button title="Удалить профиль" variant="ghost" onPress={confirmRemove} />
    </Screen>
  );
}
