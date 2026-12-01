import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { getPlaybook } from '../../content';
import { todayISO, trialStatus, yesterdayISO } from '../../domain/trials';
import type { Checkin } from '../../domain/types';
import { useAppStore } from '../../store/AppStore';
import { Button, Callout, Chip, Row, Screen, T } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { colors, ff, radius } from '../../ui/theme';

const MOODS: { value: Checkin['mood']; label: string; color: string }[] = [
  { value: 'good', label: 'Лучше', color: colors.primary },
  { value: 'ok', label: 'Так же', color: colors.neutralDay },
  { value: 'bad', label: 'Хуже', color: colors.accent },
];

export default function CheckinScreen() {
  const { trialId } = useLocalSearchParams<{ trialId: string }>();
  const { trials, children, checkin } = useAppStore();
  const trial = trials.find((t) => t.id === trialId);
  const playbook = trial ? getPlaybook(trial.playbookId) : undefined;
  const st = trial && playbook ? trialStatus(trial, playbook.trialDays) : null;

  const [date, setDate] = useState(() => (st && !st.checkedToday && st.canFillYesterday ? todayISO() : todayISO()));
  const existing = trial?.checkins.find((c) => c.date === date);
  const [mood, setMood] = useState<Checkin['mood'] | null>(existing?.mood ?? null);
  const [note, setNote] = useState(existing?.note ?? '');

  if (!trial || !playbook || !st) {
    return (
      <Screen>
        <T v="small">Проба не найдена.</T>
      </Screen>
    );
  }

  const child = children.find((c) => c.id === trial.childId);
  const pickDate = (d: string) => {
    setDate(d);
    const ex = trial.checkins.find((c) => c.date === d);
    setMood(ex?.mood ?? null);
    setNote(ex?.note ?? '');
  };

  const save = () => {
    if (!mood) return;
    checkin(trial.id, mood, note, date);
    router.back();
  };

  return (
    <Screen footer={<Button title="Сохранить" onPress={save} disabled={!mood} />}>
      <T v="smallBold">{`${playbook.title.split(':')[0]} · ${child?.name ?? ''} · день ${st.day} из ${st.total}`}</T>
      <T v="h1">Как прошёл день?</T>
      <Row>
        <Chip label="Сегодня" selected={date === todayISO()} onPress={() => pickDate(todayISO())} />
        {st.canFillYesterday || date === yesterdayISO() ? (
          <Chip label="Вчера (пропущен)" selected={date === yesterdayISO()} onPress={() => pickDate(yesterdayISO())} />
        ) : null}
      </Row>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {MOODS.map((m) => {
          const on = mood === m.value;
          return (
            <Pressable
              key={m.value}
              onPress={() => setMood(m.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              style={[styles.opt, on && styles.optOn]}
            >
              <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: m.color }} />
              <Text style={styles.optText}>{m.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ gap: 8 }}>
        <T v="bodyBold">
          Заметка <T v="small" style={{ fontSize: 15 }}>— по желанию</T>
        </T>
        <TextInput
          value={note}
          onChangeText={setNote}
          multiline
          placeholder="Что произошло? Что сработало?"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          accessibilityLabel="Заметка"
          maxLength={500}
        />
      </View>

      {mood === 'bad' && st.day <= 4 ? (
        <Callout>
          <T style={{ fontSize: 14, lineHeight: 20 }}>
            В первые дни так бывает часто: ребёнок проверяет, работает ли старый способ. Это признак, что схема начала
            действовать. Продолжайте.
          </T>
        </Callout>
      ) : mood ? (
        <Callout tone="primary">
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Icon name="check" size={20} color={colors.primaryDark} strokeWidth={2.5} />
            <View style={{ flex: 1, gap: 2 }}>
              <T v="bodyBold" style={{ fontSize: 14, color: colors.primaryDark }}>
                Признаки, что схема работает
              </T>
              {playbook.expectedResult.signs.slice(0, 3).map((s) => (
                <T key={s} style={{ fontSize: 14, lineHeight: 20, color: colors.primaryDark }}>{`• ${s}`}</T>
              ))}
            </View>
          </View>
        </Callout>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  opt: {
    flex: 1,
    minHeight: 104,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  optOn: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primarySoft },
  optText: { fontFamily: ff.extrabold, fontSize: 15, color: colors.text },
  input: {
    minHeight: 110,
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
