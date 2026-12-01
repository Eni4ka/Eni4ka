import { Stack, router } from 'expo-router';
import { Text, View } from 'react-native';

import { getPlaybook } from '../content';
import { OUTCOME_LABELS } from '../domain/ratings';
import type { Checkin, Trial } from '../domain/types';
import { todayISO, trialDay, useAppStore } from '../store/AppStore';
import { Body, Button, Card, Chip, Muted, Screen, SectionTitle } from '../ui/components';
import { colors, font, space } from '../ui/theme';

const MOODS: { value: Checkin['mood']; label: string }[] = [
  { value: 'good', label: '😊 Получилось' },
  { value: 'ok', label: '😐 Так себе' },
  { value: 'bad', label: '😣 Не вышло' },
];

function TrialCard({ trial }: { trial: Trial }) {
  const { children, checkin, abandonTrial, reviews } = useAppStore();
  const playbook = getPlaybook(trial.playbookId);
  const child = children.find((c) => c.id === trial.childId);
  if (!playbook || !child) return null;

  const day = trialDay(trial);
  const done = day >= playbook.trialDays;
  const today = trial.checkins.find((c) => c.date === todayISO());
  const review = trial.reviewId ? reviews.find((r) => r.id === trial.reviewId) : undefined;

  if (trial.finishedAt) {
    return (
      <Card onPress={() => router.push(`/playbook/${playbook.id}`)}>
        <Muted>{child.name}</Muted>
        <Text style={font.h3}>{playbook.title}</Text>
        <Muted>{review ? `Итог: ${OUTCOME_LABELS[review.outcome]} · ${'★'.repeat(review.stars)}` : 'Завершено'}</Muted>
      </Card>
    );
  }

  return (
    <Card>
      <Muted>{child.name}</Muted>
      <Text style={[font.h3, { marginBottom: space.xs }]} onPress={() => router.push(`/playbook/${playbook.id}`)}>
        {playbook.title}
      </Text>
      <Muted>
        День {Math.min(day, playbook.trialDays)} из {playbook.trialDays} · отметок: {trial.checkins.length}
      </Muted>
      <View style={{ height: 6, backgroundColor: colors.surfaceMuted, borderRadius: 3, marginVertical: space.sm }}>
        <View
          style={{
            height: 6,
            borderRadius: 3,
            width: `${Math.min(100, (day / playbook.trialDays) * 100)}%`,
            backgroundColor: colors.primary,
          }}
        />
      </View>

      <Text style={[font.body, { fontWeight: '600', marginBottom: space.sm }]}>Как прошло сегодня?</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {MOODS.map((m) => (
          <Chip key={m.value} label={m.label} selected={today?.mood === m.value} onPress={() => checkin(trial.id, m.value)} />
        ))}
      </View>

      {done ? (
        <>
          <Body style={{ marginVertical: space.sm }}>Срок эксперимента прошёл. Помогла ли схема?</Body>
          <Button
            title="Подвести итог"
            onPress={() => router.push({ pathname: '/review/[trialId]', params: { trialId: trial.id } })}
          />
        </>
      ) : (
        <Button
          title="Подвести итог досрочно"
          variant="ghost"
          onPress={() => router.push({ pathname: '/review/[trialId]', params: { trialId: trial.id } })}
        />
      )}
      <Button title="Прекратить без оценки" variant="ghost" onPress={() => abandonTrial(trial.id)} />
    </Card>
  );
}

export default function Plans() {
  const { trials } = useAppStore();
  const active = trials.filter((t) => !t.finishedAt);
  const finished = trials.filter((t) => t.finishedAt);

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Мои планы' }} />
      {trials.length === 0 && (
        <>
          <Body style={{ marginBottom: space.lg }}>
            Здесь будут схемы, которые вы пробуете. Выберите схему и нажмите «Попробовать» — мы поможем отмечать
            каждый день и в конце спросим, помогло ли.
          </Body>
          <Button title="Выбрать схему" onPress={() => router.replace('/')} />
        </>
      )}
      {active.length > 0 && <SectionTitle>Сейчас пробуете</SectionTitle>}
      {active.map((t) => (
        <TrialCard key={t.id} trial={t} />
      ))}
      {finished.length > 0 && <SectionTitle>Завершённые</SectionTitle>}
      {finished.map((t) => (
        <TrialCard key={t.id} trial={t} />
      ))}
    </Screen>
  );
}
