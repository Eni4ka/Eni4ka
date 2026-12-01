import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { getPlaybook } from '../../content';
import { OUTCOME_LABELS } from '../../domain/ratings';
import { ageFromBirthYear } from '../../domain/temperament';
import type { Outcome } from '../../domain/types';
import { trialDay, useAppStore } from '../../store/AppStore';
import { Button, Chip, Muted, Screen } from '../../ui/components';
import { colors, font, radius, space } from '../../ui/theme';

const OUTCOMES: { value: Outcome; emoji: string; hint: string }[] = [
  { value: 'helped', emoji: '✅', hint: 'Заметно лучше, чем было' },
  { value: 'partly', emoji: '🌓', hint: 'Есть улучшения, но не во всём' },
  { value: 'not_helped', emoji: '❌', hint: 'Ничего не изменилось или стало хуже' },
];

const DAY_OPTIONS = [3, 7, 14, 21, 30];

export default function ReviewScreen() {
  const params = useLocalSearchParams<{ trialId: string; playbookId?: string }>();
  const { trials, children, activeChild, submitReview } = useAppStore();
  const trial = params.trialId !== 'none' ? trials.find((t) => t.id === params.trialId) : undefined;
  const playbookId = trial?.playbookId ?? params.playbookId ?? '';
  const playbook = getPlaybook(playbookId);
  const child = trial ? children.find((c) => c.id === trial.childId) : activeChild;

  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [stars, setStars] = useState(0);
  const [text, setText] = useState('');
  const [days, setDays] = useState<number | null>(trial ? Math.max(1, trialDay(trial)) : null);
  const [saving, setSaving] = useState(false);

  if (!playbook || !child) {
    return (
      <Screen>
        <Muted>Не удалось открыть оценку.</Muted>
      </Screen>
    );
  }

  const canSubmit = outcome && stars > 0 && days && !saving;

  const submit = async () => {
    if (!canSubmit) return;
    setSaving(true);
    await submitReview({
      trialId: trial?.id,
      playbookId: playbook.id,
      childAge: ageFromBirthYear(child.birthYear),
      traits: child.traits,
      outcome,
      stars,
      text,
      triedDays: days,
    });
    router.back();
  };

  return (
    <Screen>
      <Muted>{child.name}</Muted>
      <Text style={[font.h2, { marginBottom: space.lg }]}>{playbook.title}</Text>

      <Text style={[font.h3, { marginBottom: space.sm }]}>Помогло?</Text>
      {OUTCOMES.map((o) => {
        const selected = outcome === o.value;
        return (
          <Pressable
            key={o.value}
            onPress={() => setOutcome(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={{
              padding: space.md,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: selected ? colors.primary : colors.border,
              backgroundColor: selected ? colors.primarySoft : colors.surface,
              marginBottom: space.sm,
            }}
          >
            <Text style={[font.h3]}>
              {o.emoji} {OUTCOME_LABELS[o.value]}
            </Text>
            <Muted>{o.hint}</Muted>
          </Pressable>
        );
      })}

      <Text style={[font.h3, { marginTop: space.lg, marginBottom: space.sm }]}>Общая оценка схемы</Text>
      <View style={{ flexDirection: 'row' }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable key={n} onPress={() => setStars(n)} accessibilityRole="button" accessibilityLabel={`${n} из 5`} hitSlop={6}>
            <Text style={{ fontSize: 36, color: n <= stars ? colors.accent : colors.border, marginRight: space.sm }}>★</Text>
          </Pressable>
        ))}
      </View>

      {!trial && (
        <>
          <Text style={[font.h3, { marginTop: space.lg, marginBottom: space.sm }]}>Сколько дней пробовали?</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {DAY_OPTIONS.map((d) => (
              <Chip key={d} label={d === 30 ? '30+' : String(d)} selected={days === d} onPress={() => setDays(d)} />
            ))}
          </View>
        </>
      )}

      <Text style={[font.h3, { marginTop: space.lg, marginBottom: space.sm }]}>Отзыв (необязательно)</Text>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        maxLength={1000}
        placeholder="Что сработало, что нет, какой совет дали бы другим родителям?"
        placeholderTextColor={colors.textMuted}
        style={{
          minHeight: 110,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radius.md,
          padding: space.md,
          fontSize: 15,
          textAlignVertical: 'top',
          color: colors.text,
        }}
      />
      <Muted>Отзыв анонимный: мы сохраняем только возраст и профиль темперамента ребёнка, без имени.</Muted>
      <View style={{ height: space.lg }} />
      <Button title="Сохранить оценку" onPress={submit} disabled={!canSubmit} />
    </Screen>
  );
}
