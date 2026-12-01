import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { ageFromBirthYear, portrait } from '../../domain/temperament';
import { useAppStore } from '../../store/AppStore';
import { ensureReminderPermission } from '../../store/reminders';
import { Chip, Row, Screen, T, ageLabel } from '../../ui/components';
import { Icon } from '../../ui/icons';
import { colors, ff, radius, space } from '../../ui/theme';

const HOURS = [19, 20, 21, 22];

export default function Kids() {
  const { children, settings, setReminder } = useAppStore();
  const [open, setOpen] = useState<'privacy' | 'methods' | null>(null);
  const { reminder } = settings;

  const toggleReminder = async (value: boolean) => {
    setReminder({ enabled: value });
    if (value) await ensureReminderPermission();
  };

  return (
    <Screen edges={['top', 'left', 'right']}>
      <T v="h1">Дети</T>
      {children.map((c) => {
        const age = ageFromBirthYear(c.birthYear);
        return (
          <View key={c.id} style={styles.card}>
            <Pressable onPress={() => router.push(`/child/${c.id}`)} accessibilityRole="button" style={styles.cardMain}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{c.name.slice(0, 1).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="bodyBold" style={{ fontSize: 16 }}>{`${c.name}, ${ageLabel(age)}`}</T>
                <T v="small">{c.traits ? cap(portrait(c.traits, c.gender)) : 'Тест не пройден — советы только по возрасту'}</T>
              </View>
            </Pressable>
            <Pressable
              onPress={() => router.push(`/child/${c.id}/edit`)}
              accessibilityRole="button"
              accessibilityLabel={`Изменить профиль: ${c.name}`}
              style={styles.iconBtn}
            >
              <Icon name="pencil" size={20} color={colors.textMuted} />
            </Pressable>
            <Pressable onPress={() => router.push(`/child/${c.id}/quiz`)} accessibilityRole="button" style={styles.quizLink}>
              <Text style={styles.link}>{c.traits ? 'Перепройти тест' : 'Пройти тест (2 минуты)'}</Text>
            </Pressable>
          </View>
        );
      })}
      <Pressable onPress={() => router.push('/child/new')} accessibilityRole="button" style={styles.add}>
        <Text style={styles.link}>+ Добавить ребёнка</Text>
      </Pressable>

      <T v="h2" style={{ marginTop: space.md }}>
        Настройки
      </T>
      <View style={styles.group}>
        <View style={[styles.row, { borderTopWidth: 0 }]}>
          <View style={{ flex: 1 }}>
            <T v="bodyBold">Напоминание отметить день</T>
            <T v="small">Только пока идёт проба</T>
          </View>
          <Switch
            value={reminder.enabled}
            onValueChange={toggleReminder}
            trackColor={{ true: colors.primary, false: colors.neutralDay }}
            thumbColor={colors.surface}
            accessibilityLabel="Напоминание отметить день"
          />
        </View>
        {reminder.enabled && (
          <View style={{ paddingHorizontal: space.lg, paddingBottom: space.md }}>
            <Row>
              {HOURS.map((h) => (
                <Chip key={h} label={`${h}:00`} selected={reminder.hour === h} onPress={() => setReminder({ hour: h, minute: 0 })} />
              ))}
            </Row>
          </View>
        )}
        <Pressable style={styles.row} onPress={() => setOpen(open === 'privacy' ? null : 'privacy')} accessibilityRole="button">
          <T v="bodyBold" style={{ flex: 1 }}>
            Как мы храним данные
          </T>
          <Text style={styles.chev}>{open === 'privacy' ? '−' : '+'}</Text>
        </Pressable>
        {open === 'privacy' && (
          <T style={styles.expand}>
            Всё хранится только на этом телефоне: имена детей, результаты теста, отметки и оценки. Мы не просим регистрацию и
            ничего не отправляем на сервер. Когда появится общий рейтинг, в оценку будут уходить только возраст и портрет
            характера — без имени.
          </T>
        )}
        <Pressable style={styles.row} onPress={() => setOpen(open === 'methods' ? null : 'methods')} accessibilityRole="button">
          <T v="bodyBold" style={{ flex: 1 }}>
            О методиках
          </T>
          <Text style={styles.chev}>{open === 'methods' ? '−' : '+'}</Text>
        </Pressable>
        {open === 'methods' && (
          <T style={styles.expand}>
            Схемы основаны на признанных подходах: позитивная дисциплина, эмоциональное воспитание (Дж. Готтман), «Как
            говорить, чтобы дети слушали» (Фабер и Мазлиш), совместное решение проблем (Р. Грин), метод Каздина, PCIT и
            Incredible Years. Тест — упрощённая модель темперамента Томаса и Чесс. Это не диагноз и не медицинский совет.
          </T>
        )}
        <Pressable style={styles.row} onPress={() => Linking.openURL('tel:88002000122')} accessibilityRole="link">
          <T v="bodyBold" style={{ flex: 1 }}>
            Телефон доверия
          </T>
          <T v="small">8-800-2000-122</T>
        </Pressable>
      </View>
      <T v="small">Ключик не заменяет консультацию врача или психолога.</T>
    </Screen>
  );
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingLeft: space.lg,
    paddingRight: 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  cardMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: ff.extrabold, fontSize: 17, color: colors.primaryDark },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  quizLink: { width: '100%', paddingLeft: 56, minHeight: 32, justifyContent: 'center' },
  link: { fontFamily: ff.bold, fontSize: 14, color: colors.primary },
  add: {
    minHeight: 52,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  group: { backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.lg,
    gap: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  chev: { fontFamily: ff.bold, fontSize: 20, color: colors.textMuted },
  expand: { paddingHorizontal: space.lg, paddingBottom: space.md, fontSize: 14, lineHeight: 20, color: colors.textSoft },
});
