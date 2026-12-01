import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { getPlaybook, getSituation } from '../../content';
import { OUTCOME_LABELS, formatPercent, ratingsFor, type RatingStats } from '../../domain/ratings';
import { fitsAge, tipsForChild } from '../../domain/recommend';
import { TRAITS, ageFromBirthYear } from '../../domain/temperament';
import type { Outcome, Review } from '../../domain/types';
import { trialDay, useAppStore } from '../../store/AppStore';
import { Body, Bullet, Button, Card, Muted, Screen, SectionTitle, plural } from '../../ui/components';
import { colors, font, radius, space } from '../../ui/theme';

const OUTCOME_COLORS: Record<Outcome, { fg: string; bg: string }> = {
  helped: { fg: colors.good, bg: colors.goodSoft },
  partly: { fg: colors.ok, bg: colors.okSoft },
  not_helped: { fg: colors.bad, bg: colors.badSoft },
};

function StatsBlock({ title, stats }: { title: string; stats: RatingStats }) {
  return (
    <View style={{ marginBottom: space.md }}>
      <Text style={[font.h3, { marginBottom: space.xs }]}>{title}</Text>
      {stats.count === 0 ? (
        <Muted>Пока нет оценок.</Muted>
      ) : (
        <>
          <View style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', marginVertical: space.xs }}>
            <View style={{ flex: stats.helped, backgroundColor: colors.good }} />
            <View style={{ flex: stats.partly, backgroundColor: colors.ok }} />
            <View style={{ flex: stats.notHelped, backgroundColor: colors.bad }} />
          </View>
          <Muted>
            {`Помогло ${formatPercent(stats.helpedRate)} · частично ${formatPercent(stats.count ? stats.partly / stats.count : null)} · не помогло ${formatPercent(stats.count ? stats.notHelped / stats.count : null)}`}
          </Muted>
          <Muted>{`★ ${stats.avgStars?.toFixed(1)} из 5 · ${stats.count} ${plural(stats.count, 'оценка', 'оценки', 'оценок')}`}</Muted>
          {stats.count < 5 && <Muted>Пока мало оценок — данные предварительные.</Muted>}
        </>
      )}
    </View>
  );
}

function ReviewItem({ review, first }: { review: Review; first: boolean }) {
  const c = OUTCOME_COLORS[review.outcome];
  return (
    <View style={{ borderTopWidth: first ? 0 : 1, borderTopColor: colors.border, paddingVertical: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: space.xs, flexWrap: 'wrap' }}>
        <View style={{ backgroundColor: c.bg, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2, marginRight: space.sm }}>
          <Text style={{ color: c.fg, fontWeight: '700', fontSize: 13 }}>{OUTCOME_LABELS[review.outcome]}</Text>
        </View>
        <Text style={{ color: colors.accent, marginRight: space.sm }}>{'★'.repeat(review.stars)}{'☆'.repeat(5 - review.stars)}</Text>
        <Muted>
          {`ребёнок ${review.childAge} ${plural(review.childAge, 'год', 'года', 'лет')} · пробовали ${review.triedDays} ${plural(review.triedDays, 'день', 'дня', 'дней')}${review.isMine ? ' · ваш отзыв' : ''}`}
        </Muted>
      </View>
      {review.text ? <Body>{review.text}</Body> : null}
    </View>
  );
}

export default function PlaybookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activeChild, reviews, trials, startTrial } = useAppStore();
  const playbook = getPlaybook(id);

  if (!playbook) {
    return (
      <Screen>
        <Muted>Схема не найдена.</Muted>
      </Screen>
    );
  }

  const situation = getSituation(playbook.situationId);
  const age = activeChild ? ageFromBirthYear(activeChild.birthYear) : null;
  const ratings = ratingsFor(
    playbook.id,
    reviews,
    activeChild && age != null ? { traits: activeChild.traits, age } : null,
  );
  const tips = tipsForChild(playbook, activeChild?.traits ?? null);
  const activeTrial = activeChild
    ? trials.find((t) => t.playbookId === playbook.id && t.childId === activeChild.id && !t.finishedAt)
    : undefined;
  const textReviews = reviews.filter((r) => r.playbookId === playbook.id);

  const onStart = () => {
    if (!activeChild) return;
    startTrial(playbook.id, activeChild.id);
    router.push('/plans');
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: situation?.title ?? 'Схема' }} />
      <Muted>
        {situation?.emoji} {situation?.title} · {playbook.ageMin}–{playbook.ageMax} лет
      </Muted>
      <Text style={[font.h1, { marginVertical: space.sm }]}>{playbook.title}</Text>
      <Body>{playbook.summary}</Body>

      {activeChild && age != null && !fitsAge(playbook, age) && (
        <Card style={{ backgroundColor: colors.okSoft, marginTop: space.md }}>
          <Body>Схема рассчитана на {playbook.ageMin}–{playbook.ageMax} лет. Адаптируйте её под возраст вашего ребёнка.</Body>
        </Card>
      )}

      <Card style={{ marginTop: space.lg }}>
        <StatsBlock title="Оценки родителей" stats={ratings.all} />
        {ratings.similar && activeChild && (
          <StatsBlock title="Дети с похожим характером и возрастом" stats={ratings.similar} />
        )}
        {ratings.all.count === 0 && (
          <Muted>
            Мы показываем только реальные оценки родителей, которые попробовали схему. Попробуйте и станьте первым.
          </Muted>
        )}
      </Card>

      <SectionTitle>🎯 Цель</SectionTitle>
      <Body>{playbook.goal}</Body>

      <SectionTitle>📈 Чего ожидать</SectionTitle>
      <Body>{playbook.expectedResult.summary}</Body>
      <Card style={{ backgroundColor: colors.surfaceMuted, marginTop: space.md }}>
        <Text style={font.h3}>Когда</Text>
        <Body>{playbook.expectedResult.timeframe}</Body>
      </Card>
      <Text style={[font.h3, { marginBottom: space.sm }]}>Признаки, что работает</Text>
      {playbook.expectedResult.signs.map((s) => (
        <Bullet key={s} color={colors.good}>
          {s}
        </Bullet>
      ))}

      <SectionTitle>🪜 План действий</SectionTitle>
      {playbook.steps.map((step, i) => (
        <Card key={step.title}>
          <Text style={[font.h3, { marginBottom: space.xs }]}>
            {i + 1}. {step.title}
          </Text>
          <Body>{step.details}</Body>
          {step.phrases?.map((ph) => (
            <View key={ph} style={{ backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: space.md, marginTop: space.sm }}>
              <Text style={[font.body, { fontStyle: 'italic', color: colors.primary }]}>«{ph}»</Text>
            </View>
          ))}
        </Card>
      ))}

      {tips.length > 0 && activeChild && (
        <>
          <SectionTitle>🧩 С учётом характера: {activeChild.name}</SectionTitle>
          {tips.map((tip) => (
            <Card key={tip.trait} style={{ backgroundColor: colors.accentSoft, borderColor: colors.accentSoft }}>
              <Text style={[font.h3, { marginBottom: space.xs }]}>{TRAITS[tip.trait].title}</Text>
              <Body>{tip.text}</Body>
            </Card>
          ))}
        </>
      )}
      {activeChild && !activeChild.traits && (
        <Card onPress={() => router.push(`/child/${activeChild.id}/quiz`)} style={{ backgroundColor: colors.accentSoft }}>
          <Body>Пройдите тест на темперамент — и здесь появятся советы именно для вашего ребёнка →</Body>
        </Card>
      )}

      <SectionTitle>💬 Примеры</SectionTitle>
      {playbook.examples.map((ex) => (
        <Card key={ex.context}>
          <Muted>{ex.context}</Muted>
          <View style={{ marginVertical: space.sm }}>
            {ex.dialogue.map((line, i) => (
              <Text key={i} style={[font.body, { marginBottom: space.xs }]}>
                <Text style={{ fontWeight: '700', color: line.who === 'parent' ? colors.primary : colors.accent }}>
                  {line.who === 'parent' ? 'Родитель: ' : 'Ребёнок: '}
                </Text>
                {line.text}
              </Text>
            ))}
          </View>
          <Text style={[font.body, { color: colors.good }]}>✓ {ex.outcome}</Text>
        </Card>
      ))}

      <SectionTitle>🧠 Почему это работает</SectionTitle>
      <Body>{playbook.why.explanation}</Body>
      <Text style={[font.h3, { marginTop: space.md, marginBottom: space.sm }]}>Основано на подходах</Text>
      {playbook.why.approaches.map((a) => (
        <Bullet key={a}>{a}</Bullet>
      ))}

      <SectionTitle>🚫 Чего не делать</SectionTitle>
      {playbook.avoid.map((a) => (
        <Bullet key={a} color={colors.bad}>
          {a}
        </Bullet>
      ))}

      <SectionTitle>🩺 Когда обратиться к специалисту</SectionTitle>
      <Body>{playbook.whenToSeekHelp}</Body>

      {textReviews.length > 0 && (
        <>
          <SectionTitle>Отзывы родителей</SectionTitle>
          <Card>
            {textReviews.map((r, i) => (
              <ReviewItem key={r.id} review={r} first={i === 0} />
            ))}
          </Card>
        </>
      )}

      <View style={{ height: space.lg }} />
      {activeTrial ? (
        <Button
          title={`Вы пробуете: день ${Math.min(trialDay(activeTrial), playbook.trialDays)} из ${playbook.trialDays}`}
          variant="secondary"
          onPress={() => router.push('/plans')}
        />
      ) : (
        <Button title={`Попробовать ${playbook.trialDays} дней`} onPress={onStart} disabled={!activeChild} />
      )}
      <Button
        title="Уже пробовали? Оценить сейчас"
        variant="ghost"
        onPress={() => router.push({ pathname: '/review/[trialId]', params: { trialId: 'none', playbookId: playbook.id } })}
      />
    </Screen>
  );
}
