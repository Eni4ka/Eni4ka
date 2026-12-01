import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getPlaybook } from '../../../content';
import { fitsAge } from '../../../domain/recommend';
import { ageFromBirthYear } from '../../../domain/temperament';
import { trialEndDate } from '../../../domain/trials';
import { useAppStore } from '../../../store/AppStore';
import { ensureReminderPermission } from '../../../store/reminders';
import { Button, Callout, T, ageLabel, daysLabel } from '../../../ui/components';
import { Icon } from '../../../ui/icons';
import { colors, ff, radius } from '../../../ui/theme';

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

function humanDate(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

/** Bottom sheet: who the trial is for, its length and the evening reminder. */
export default function StartTrial() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { children, activeChild, trials, startTrial, settings, setReminder, setActiveChild } = useAppStore();
  const playbook = getPlaybook(id);

  const options = children.map((c) => {
    const age = ageFromBirthYear(c.birthYear);
    const running = trials.some((t) => t.playbookId === id && t.childId === c.id && !t.finishedAt);
    const fits = playbook ? fitsAge(playbook, age) : false;
    return { child: c, age, running, available: fits && !running, fits };
  });
  const initial =
    options.find((o) => o.child.id === activeChild?.id && o.available)?.child.id ?? options.find((o) => o.available)?.child.id ?? null;
  const [selected, setSelected] = useState<string | null>(initial);

  if (!playbook) return null;
  const end = humanDate(trialEndDate(new Date().toISOString(), playbook.trialDays));

  const start = async () => {
    if (!selected) return;
    startTrial(playbook.id, selected);
    setActiveChild(selected);
    if (settings.reminder.enabled) await ensureReminderPermission();
    router.dismissAll();
    router.navigate('/plans');
  };

  return (
    <View style={{ flex: 1 }}>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} onPress={() => router.back()} accessibilityLabel="Закрыть" />
      <View style={[styles.sheet, { paddingBottom: 20 + insets.bottom }]}>
        <View style={styles.handle} />
        <T v="h2" style={{ fontSize: 22, lineHeight: 28 }}>{`Начать пробу на ${daysLabel(playbook.trialDays)}`}</T>

        <View style={{ gap: 8 }}>
          <T v="bodyBold" style={{ fontSize: 14 }}>
            Для кого
          </T>
          {options.map((o) => {
            const on = selected === o.child.id;
            return (
              <Pressable
                key={o.child.id}
                disabled={!o.available}
                onPress={() => setSelected(o.child.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: on, disabled: !o.available }}
                style={[styles.kid, on && styles.kidOn, !o.available && styles.kidOff]}
              >
                <Text style={[styles.kidText, !o.available && { color: colors.textMuted }]}>{`${o.child.name}, ${ageLabel(o.age)}`}</Text>
                {on ? (
                  <Icon name="check" size={22} color={colors.primary} strokeWidth={2.5} />
                ) : !o.available ? (
                  <Text style={styles.kidNote}>{o.running ? 'уже идёт' : `не по возрасту (${playbook.ageMin}–${playbook.ageMax})`}</Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.info}>
          <T v="bodyBold">{`Итог — ${end}`}</T>
          <T v="small">Срок задан схемой, чтобы оценки были сравнимы</T>
        </View>

        <View style={styles.reminder}>
          <View style={{ flex: 1 }}>
            <T v="bodyBold">Напоминать отметить день</T>
            <T v="small">{`Каждый вечер в ${settings.reminder.hour}:${String(settings.reminder.minute).padStart(2, '0')} · время — в разделе «Дети»`}</T>
          </View>
          <Switch
            value={settings.reminder.enabled}
            onValueChange={(v) => setReminder({ enabled: v })}
            trackColor={{ true: colors.primary, false: colors.neutralDay }}
            thumbColor={colors.surface}
            accessibilityLabel="Напоминать каждый вечер"
          />
        </View>

        <Callout>
          <T style={{ fontSize: 14, lineHeight: 20 }}>
            Первые дни может стать хуже — это нормально. Отмечайте честно: так вы увидите, когда схема начнёт работать.
          </T>
        </Callout>
        <Button title="Начать пробу" onPress={start} disabled={!selected} />
        {!selected && <T v="small" style={{ textAlign: 'center' }}>Эта схема не подходит по возрасту ни одному ребёнку.</T>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
    gap: 14,
  },
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: colors.border, alignSelf: 'center' },
  kid: {
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kidOn: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primarySoft },
  kidOff: { backgroundColor: colors.surfaceMuted },
  kidText: { fontFamily: ff.bold, fontSize: 16, color: colors.text },
  kidNote: { fontFamily: ff.semibold, fontSize: 13, color: colors.textMuted },
  info: { backgroundColor: colors.surfaceMuted, borderRadius: radius.lg, paddingVertical: 12, paddingHorizontal: 14, gap: 2 },
  reminder: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
});
