import { Redirect, router } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { PLAYBOOKS, SHORT_SITUATION, SITUATIONS, getPlaybook, getSituation } from '../../content';
import { ratingsFor } from '../../domain/ratings';
import { reasonForChild, recommend } from '../../domain/recommend';
import { ageFromBirthYear, portrait } from '../../domain/temperament';
import { trialStatus } from '../../domain/trials';
import { useAppStore } from '../../store/AppStore';
import { Button, Card, DayStrip, RatingLine, Screen, T, ageLabel, daysLabel } from '../../ui/components';
import { Icon, situationIcon } from '../../ui/icons';
import { colors, ff, radius, space } from '../../ui/theme';


export default function Home() {
  const { hydrated, children, activeChild, setActiveChild, trials, reviews } = useAppStore();

  if (!hydrated) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (!activeChild) return <Redirect href="/welcome" />;

  const age = ageFromBirthYear(activeChild.birthYear);
  const childTrials = trials.filter((t) => !t.finishedAt && t.childId === activeChild.id);
  const activePlaybookIds = new Set(childTrials.map((t) => t.playbookId));
  const recommended = recommend(PLAYBOOKS, age, activeChild.traits).filter((p) => !activePlaybookIds.has(p.id)).slice(0, 4);

  return (
    <Screen edges={['top', 'left', 'right']}>
      <T v="h1" style={{ fontSize: 24 }}>
        Ключик
      </T>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {children.map((c) => {
          const on = c.id === activeChild.id;
          return (
            <Pressable
              key={c.id}
              onPress={() => setActiveChild(c.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={[styles.kid, on && styles.kidOn]}
            >
              <View style={[styles.avatar, on && { backgroundColor: colors.surface }]}>
                <Text style={[styles.avatarText, on && { color: colors.primary }]}>{c.name.slice(0, 1).toUpperCase()}</Text>
              </View>
              <Text style={[styles.kidText, on && { color: colors.primaryText }]}>{c.name}</Text>
            </Pressable>
          );
        })}
        <Pressable
          onPress={() => router.push('/child/new')}
          accessibilityRole="button"
          accessibilityLabel="Добавить ребёнка"
          style={[styles.kid, { paddingHorizontal: 16 }]}
        >
          <Text style={styles.kidText}>+</Text>
        </Pressable>
      </View>

      <Card onPress={() => router.push(`/child/${activeChild.id}`)} style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <T v="h3">{`${activeChild.name}, ${ageLabel(age)}`}</T>
          {activeChild.traits ? (
            <T v="small" style={{ fontSize: 14 }}>
              {capitalize(portrait(activeChild.traits, activeChild.gender))}
            </T>
          ) : (
            <T v="smallBold" style={{ color: colors.warnText, fontSize: 14 }}>
              Пройдите тест о характере — советы станут точнее
            </T>
          )}
        </View>
        <Icon name="chevronRight" size={22} color={colors.textMuted} />
      </Card>

      {childTrials.map((t) => {
        const p = getPlaybook(t.playbookId);
        if (!p) return null;
        const st = trialStatus(t, p.trialDays);
        return (
          <View key={t.id} style={styles.trial}>
            <T v="label" style={{ color: colors.primaryDark }}>
              {st.due ? 'ПРОБА ЗАВЕРШЕНА' : `ИДЁТ ПРОБА · ДЕНЬ ${st.day} ИЗ ${st.total}`}
            </T>
            <T v="h3">{p.title.split(':')[0]}</T>
            <DayStrip cells={st.cells} />
            {st.due ? (
              <Button title="Помогло? Оценить" onPress={() => router.push(`/review/${t.id}`)} />
            ) : st.checkedToday ? (
              <Button title="Сегодня отмечено · изменить" variant="outline" onPress={() => router.push(`/checkin/${t.id}`)} />
            ) : (
              <Button title="Отметить сегодня" onPress={() => router.push(`/checkin/${t.id}`)} />
            )}
          </View>
        );
      })}

      <T v="h2" style={{ marginTop: space.sm }}>{`${activeChild.name}: подобрано под характер`}</T>
      {recommended.length === 0 && <T v="small">Для этого возраста пока нет новых схем — мы добавляем их.</T>}
      {recommended.map((p) => {
        const stats = ratingsFor(p.id, reviews, { traits: activeChild.traits, age }).all;
        return (
          <Card key={p.id} onPress={() => router.push(`/playbook/${p.id}`)}>
            <T v="smallBold">{`${SHORT_SITUATION[p.situationId] ?? getSituation(p.situationId)?.title} · ${daysLabel(p.trialDays)}`}</T>
            <T v="h3">{p.title}</T>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <View style={{ marginTop: 1 }}>
                <Icon name="check" size={18} color={colors.primaryDark} strokeWidth={2.5} />
              </View>
              <Text style={styles.reason}>{reasonForChild(p, activeChild.traits)}</Text>
            </View>
            <RatingLine stats={stats} />
          </Card>
        );
      })}

      <T v="h2" style={{ marginTop: space.sm }}>
        Все ситуации
      </T>
      <View style={styles.grid}>
        {SITUATIONS.map((s) => (
          <Pressable
            key={s.id}
            onPress={() => router.push(`/situation/${s.id}`)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.tile, pressed && { borderColor: colors.primary }]}
          >
            <View style={styles.tileIcon}>
              <Icon name={situationIcon(s.id)} size={22} color={colors.primary} />
            </View>
            <Text style={styles.tileText}>{SHORT_SITUATION[s.id] ?? s.title}</Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const styles = StyleSheet.create({
  kid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingLeft: 6,
    paddingRight: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  kidOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  kidText: { fontFamily: ff.bold, fontSize: 15, color: colors.text },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: ff.extrabold, fontSize: 14, color: colors.text },
  trial: { backgroundColor: colors.primarySoft, borderRadius: radius.xl, padding: space.lg, gap: 8 },
  reason: { flex: 1, fontFamily: ff.semibold, fontSize: 14, lineHeight: 19, color: colors.primaryDark },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: {
    width: '48.8%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 56,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tileIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileText: { flex: 1, fontFamily: ff.bold, fontSize: 14, lineHeight: 18, color: colors.text },
});
