import { Redirect, Stack, router } from 'expo-router';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { PLAYBOOKS, SITUATIONS, getSituation } from '../content';
import { ratingsFor } from '../domain/ratings';
import { recommend } from '../domain/recommend';
import { ageFromBirthYear, portrait } from '../domain/temperament';
import { trialDay, useAppStore } from '../store/AppStore';
import { Button, Card, Chip, Muted, RatingLine, Screen, SectionTitle, plural } from '../ui/components';
import { colors, font, space } from '../ui/theme';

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
  const recommended = recommend(PLAYBOOKS, age, activeChild.traits);
  const activeTrials = trials.filter((t) => !t.finishedAt && t.childId === activeChild.id);

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => router.push('/plans')} accessibilityRole="button" hitSlop={8}>
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16 }}>Мои планы</Text>
            </Pressable>
          ),
        }}
      />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {children.map((c) => (
          <Chip key={c.id} label={c.name} selected={c.id === activeChild.id} onPress={() => setActiveChild(c.id)} />
        ))}
        <Chip label="+ Ребёнок" onPress={() => router.push('/child/new')} />
      </View>

      <Card onPress={() => router.push(`/child/${activeChild.id}`)} style={{ marginTop: space.sm }}>
        <Text style={font.h2}>
          {activeChild.name}, {age} {plural(age, 'год', 'года', 'лет')}
        </Text>
        {activeChild.traits ? (
          <Muted>Характер: {portrait(activeChild.traits, activeChild.gender)} · подробнее →</Muted>
        ) : (
          <Text style={[font.body, { color: colors.accent, fontWeight: '700', marginTop: space.xs }]}>
            Пройдите тест на темперамент, чтобы советы подстроились под ребёнка →
          </Text>
        )}
      </Card>

      {activeTrials.length > 0 && (
        <>
          <SectionTitle>Вы сейчас пробуете</SectionTitle>
          {activeTrials.map((t) => {
            const p = PLAYBOOKS.find((x) => x.id === t.playbookId);
            if (!p) return null;
            const day = Math.min(trialDay(t), p.trialDays);
            return (
              <Card key={t.id} onPress={() => router.push('/plans')} style={{ backgroundColor: colors.primarySoft }}>
                <Text style={font.h3}>{p.title}</Text>
                <Muted>
                  День {day} из {p.trialDays} · отметок: {t.checkins.length}
                </Muted>
              </Card>
            );
          })}
        </>
      )}

      <SectionTitle>Подобрано под характер и возраст</SectionTitle>
      {recommended.length === 0 && <Muted>Для этого возраста пока нет схем — мы добавляем новые.</Muted>}
      {recommended.map((p) => {
        const situation = getSituation(p.situationId);
        const stats = ratingsFor(p.id, reviews, { traits: activeChild.traits, age }).all;
        return (
          <Card key={p.id} onPress={() => router.push(`/playbook/${p.id}`)}>
            <Muted>
              {situation?.emoji} {situation?.title}
            </Muted>
            <Text style={[font.h3, { marginVertical: space.xs }]}>{p.title}</Text>
            <RatingLine stats={stats} />
          </Card>
        );
      })}

      <SectionTitle>Все ситуации</SectionTitle>
      {SITUATIONS.map((s) => (
        <Card key={s.id} onPress={() => router.push(`/situation/${s.id}`)}>
          <Text style={font.h3}>
            {s.emoji} {s.title}
          </Text>
          <Muted>{s.description}</Muted>
        </Card>
      ))}

      {!activeChild.traits && (
        <Button title="Пройти тест на темперамент" onPress={() => router.push(`/child/${activeChild.id}/quiz`)} />
      )}
    </Screen>
  );
}
