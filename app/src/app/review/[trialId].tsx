import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { getPlaybook } from '../../content';
import { OUTCOME_LABELS } from '../../domain/ratings';
import { ageFromBirthYear } from '../../domain/temperament';
import { trialStatus } from '../../domain/trials';
import type { Outcome } from '../../domain/types';
import { useAppStore } from '../../store/AppStore';
import { Button, DayStrip, Screen, T, daysLabel } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { colors, ff, radius } from '../../ui/theme';

const OUTCOMES: { value: Outcome; hint: string }[] = [
  { value: 'helped', hint: 'Заметно лучше, чем было' },
  { value: 'partly', hint: 'Есть улучшения, но не во всём' },
  { value: 'not_helped', hint: 'Ничего не изменилось или стало хуже' },
];

export default function ReviewScreen() {
  const { trialId, early } = useLocalSearchParams<{ trialId: string; early?: string }>();
  const { trials, children, submitReview } = useAppStore();
  const trial = trials.find((t) => t.id === trialId);
  const playbook = trial ? getPlaybook(trial.playbookId) : undefined;
  const child = trial ? children.find((c) => c.id === trial.childId) : undefined;

  const [outcome, setOutcome] = useState<Outcome | null>(early ? 'not_helped' : null);
  const [stars, setStars] = useState(0);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);

  if (!trial || !playbook || !child) {
    return (
      <Screen>
        <T v="small">Оценку можно оставить только после начатой пробы.</T>
      </Screen>
    );
  }

  const st = trialStatus(trial, playbook.trialDays);
  const triedDays = Math.max(1, st.day);
  const canSubmit = Boolean(outcome && stars > 0 && !saving);

  const submit = async () => {
    if (!outcome || stars === 0) return;
    setSaving(true);
    await submitReview({
      trialId: trial.id,
      playbookId: playbook.id,
      childAge: ageFromBirthYear(child.birthYear),
      traits: child.traits,
      outcome,
      stars,
      text,
      triedDays,
    });
    router.replace(`/playbook/${playbook.id}`);
  };

  return (
    <Screen
      footer={
        <>
          <Button title="Отправить оценку" onPress={submit} disabled={!canSubmit} />
          {!canSubmit && !saving && <T v="small" style={{ textAlign: 'center', marginTop: 6 }}>Выберите результат и поставьте звёзды</T>}
        </>
      }
    >
      <T v="smallBold">{`${playbook.title.split(':')[0]} · ${child.name} · ${daysLabel(triedDays)}`}</T>
      <T v="h1">{early ? 'Завершить пробу' : 'Подведём итог'}</T>

      <View style={styles.summary}>
        <DayStrip cells={st.cells} height={12} />
        <T v="small" style={{ fontSize: 14 }}>{`Ваши отметки: лучше — ${st.counts.good}, так же — ${st.counts.ok}, хуже — ${st.counts.bad}`}</T>
      </View>

      <T v="h2" style={{ fontSize: 18 }}>
        Схема помогла?
      </T>
      {OUTCOMES.map((o) => {
        const on = outcome === o.value;
        return (
          <Pressable
            key={o.value}
            onPress={() => setOutcome(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            style={[styles.opt, on && styles.optOn]}
          >
            <View style={[styles.radio, on && styles.radioOn]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.optText}>{OUTCOME_LABELS[o.value]}</Text>
              <T v="small">{o.hint}</T>
            </View>
          </Pressable>
        );
      })}

      <T v="h2" style={{ fontSize: 18 }}>
        Оценка
      </T>
      <View style={{ flexDirection: 'row', gap: 2 }} accessibilityRole="radiogroup">
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            onPress={() => setStars(n)}
            accessibilityRole="radio"
            accessibilityLabel={`${n} из 5`}
            accessibilityState={{ selected: stars === n }}
            style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
          >
            {n <= stars ? (
              <Icon name="star" size={34} color={colors.accent} filled />
            ) : (
              <Icon name="star" size={34} color="#B8AFA3" strokeWidth={1.6} />
            )}
          </Pressable>
        ))}
      </View>

      <T v="bodyBold">
        Что сработало, а что нет? <T v="small" style={{ fontSize: 15 }}>— по желанию</T>
      </T>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        placeholder="Например: первые три вечера было тяжело, потом стало легче"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        accessibilityLabel="Текст отзыва"
        maxLength={1000}
      />
      <T v="small">В оценку попадут только возраст и портрет характера, без имени.</T>
      <Button title="Подобрать следующую схему" variant="ghost" onPress={() => router.navigate('/')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 8,
  },
  opt: {
    minHeight: 60,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optOn: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primarySoft },
  optText: { fontFamily: ff.extrabold, fontSize: 16, color: colors.text },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#B8AFA3' },
  radioOn: { borderWidth: 6, borderColor: colors.primary },
  input: {
    minHeight: 88,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 15,
    lineHeight: 21,
    fontFamily: ff.regular,
    color: colors.text,
    textAlignVertical: 'top',
  },
});
