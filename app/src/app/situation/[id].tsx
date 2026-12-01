import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

import { getSituation, playbooksForSituation } from '../../content';
import { ratingsFor } from '../../domain/ratings';
import { fitsAge } from '../../domain/recommend';
import { ageFromBirthYear } from '../../domain/temperament';
import { useAppStore } from '../../store/AppStore';
import { Body, Card, Muted, RatingLine, Screen } from '../../ui/components';
import { colors, font, space } from '../../ui/theme';

export default function SituationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activeChild, reviews } = useAppStore();
  const situation = getSituation(id);

  if (!situation) {
    return (
      <Screen>
        <Muted>Ситуация не найдена.</Muted>
      </Screen>
    );
  }

  const age = activeChild ? ageFromBirthYear(activeChild.birthYear) : null;
  const playbooks = playbooksForSituation(situation.id);

  return (
    <Screen>
      <Stack.Screen options={{ title: situation.title }} />
      <Text style={{ fontSize: 40 }}>{situation.emoji}</Text>
      <Body style={{ color: colors.textMuted, marginBottom: space.lg }}>{situation.description}</Body>
      {playbooks.map((p) => {
        const stats = ratingsFor(p.id, reviews).all;
        const ageMismatch = age != null && !fitsAge(p, age);
        return (
          <Card key={p.id} onPress={() => router.push(`/playbook/${p.id}`)}>
            <Text style={[font.h3, { marginBottom: space.xs }]}>{p.title}</Text>
            <Body style={{ marginBottom: space.sm }}>{p.summary}</Body>
            <RatingLine stats={stats} />
            <Muted>
              {p.ageMin}–{p.ageMax} лет · пробовать {p.trialDays} дней
              {ageMismatch ? ' · не по возрасту вашего ребёнка' : ''}
            </Muted>
          </Card>
        );
      })}
    </Screen>
  );
}
