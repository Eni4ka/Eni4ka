import { router } from 'expo-router';
import { Alert, Pressable, Text, View } from 'react-native';

import { getPlaybook } from '../../content';
import { OUTCOME_LABELS } from '../../domain/ratings';
import { trialStatus } from '../../domain/trials';
import type { Trial } from '../../domain/types';
import { useAppStore } from '../../store/AppStore';
import { Button, Card, DayLegend, DayStrip, Screen, T, Tag, daysLabel, plural } from '../../ui/components';
import { colors, ff, space } from '../../ui/theme';

export default function Plans() {
  const { trials, children, reviews, abandonTrial } = useAppStore();
  const childName = (id: string) => children.find((c) => c.id === id)?.name ?? 'Ребёнок';

  const open = trials.filter((t) => !t.finishedAt);
  const finished = trials.filter((t) => t.finishedAt);

  const stop = (t: Trial) => {
    Alert.alert('Прекратить пробу?', 'Если схема не подошла, оцените её — это поможет другим родителям.', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить без оценки', style: 'destructive', onPress: () => abandonTrial(t.id) },
      { text: 'Оценить и завершить', onPress: () => router.push(`/review/${t.id}?early=1`) },
    ]);
  };

  return (
    <Screen edges={['top', 'left', 'right']}>
      <T v="h1">Мои планы</T>
      {open.length > 0 && <DayLegend />}

      {open.length === 0 && finished.length === 0 && (
        <Card>
          <T v="h3">Пока нет проб</T>
          <T>Выберите схему на главной и нажмите «Попробовать». Каждый вечер отмечайте, как прошёл день.</T>
          <Button title="К подборке" onPress={() => router.navigate('/')} />
        </Card>
      )}

      {open.map((t) => {
        const p = getPlaybook(t.playbookId);
        if (!p) return null;
        const st = trialStatus(t, p.trialDays);
        const name = childName(t.childId);
        const earlyBad = st.counts.bad > 0 && st.day <= 4;
        const goodStreak = countTrailingGood(st.cells.filter((c) => c !== 'future' && c !== 'today'));
        return (
          <Card key={t.id} style={st.due ? { borderColor: colors.accent, borderWidth: 2 } : undefined}>
            <T v="label" style={st.due ? { color: colors.warnText } : undefined}>
              {st.due
                ? `${name.toUpperCase()} · ${st.total} ИЗ ${st.total} ДНЕЙ · ПОРА ПОДВЕСТИ ИТОГ`
                : `${name.toUpperCase()} · ДЕНЬ ${st.day} ИЗ ${st.total}${st.checkedToday ? ' · ОТМЕЧЕНО' : ''}`}
            </T>
            <Pressable onPress={() => router.push(`/playbook/${p.id}`)} accessibilityRole="link">
              <T v="h3">{p.title}</T>
            </Pressable>
            {!st.due && <DayStrip cells={st.cells} />}
            {!st.due && earlyBad && (
              <T style={{ fontSize: 14, lineHeight: 20, color: colors.primaryDark }}>
                Первые дни бывают тяжелее — так ребёнок проверяет новые правила. Продолжайте.
              </T>
            )}
            {!st.due && !earlyBad && goodStreak >= 3 && (
              <T style={{ fontSize: 14, lineHeight: 20, color: colors.primaryDark }}>{`${goodStreak} ${plural(goodStreak, 'день', 'дня', 'дней')} подряд «лучше». Так держать!`}</T>
            )}
            {st.due ? (
              <Button title="Помогло? Оценить" onPress={() => router.push(`/review/${t.id}`)} />
            ) : st.checkedToday ? (
              <Button title="Изменить сегодняшнюю отметку" variant="outline" onPress={() => router.push(`/checkin/${t.id}`)} />
            ) : (
              <Button title="Отметить сегодня" onPress={() => router.push(`/checkin/${t.id}`)} />
            )}
            {!st.due && (
              <Pressable onPress={() => stop(t)} accessibilityRole="button" style={{ minHeight: 40, justifyContent: 'center' }}>
                <Text style={{ fontFamily: ff.bold, fontSize: 14, color: colors.textMuted, textAlign: 'center' }}>Прекратить пробу</Text>
              </Pressable>
            )}
          </Card>
        );
      })}

      {finished.length > 0 && (
        <T v="h2" style={{ marginTop: space.sm }}>
          Завершённые
        </T>
      )}
      {finished.map((t) => {
        const p = getPlaybook(t.playbookId);
        if (!p) return null;
        const review = reviews.find((r) => r.id === t.reviewId);
        return (
          <Card key={t.id} onPress={() => router.push(`/playbook/${p.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1, gap: 2 }}>
              <T v="bodyBold">{p.title.split(':')[0]}</T>
              <T v="smallBold">{`${childName(t.childId)} · ${daysLabel(review?.triedDays ?? p.trialDays)}`}</T>
            </View>
            {review && (
              <Tag
                label={OUTCOME_LABELS[review.outcome]}
                tone={review.outcome === 'helped' ? 'good' : review.outcome === 'partly' ? 'warn' : 'neutral'}
              />
            )}
          </Card>
        );
      })}
    </Screen>
  );
}

function countTrailingGood(cells: string[]): number {
  let n = 0;
  for (let i = cells.length - 1; i >= 0 && cells[i] === 'good'; i--) n++;
  return n;
}
