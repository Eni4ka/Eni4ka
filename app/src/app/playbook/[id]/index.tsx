import { router, useLocalSearchParams } from 'expo-router';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { getPlaybook, getSituation } from '../../../content';
import { ratingsFor } from '../../../domain/ratings';
import { fitsAge, TRAIT_REASON, tipsForChild } from '../../../domain/recommend';
import { TRAITS, ageFromBirthYear, traitLevel } from '../../../domain/temperament';
import { useAppStore } from '../../../store/AppStore';
import {
  Button,
  Callout,
  CheckItem,
  CrossItem,
  RatingBlock,
  Row,
  Screen,
  Section,
  T,
  Tag,
  daysLabel,
} from '../../../ui/components';
import { Icon } from '../../../ui/icons';
import { colors, ff, radius } from '../../../ui/theme';

export default function PlaybookScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activeChild, reviews, trials } = useAppStore();
  const playbook = getPlaybook(id);

  if (!playbook) {
    return (
      <Screen>
        <T v="small">Схема не найдена.</T>
      </Screen>
    );
  }

  const situation = getSituation(playbook.situationId);
  const age = activeChild ? ageFromBirthYear(activeChild.birthYear) : null;
  const fits = age != null && fitsAge(playbook, age);
  const tips = activeChild ? tipsForChild(playbook, activeChild.traits) : [];
  const ratings = ratingsFor(playbook.id, reviews, activeChild && age != null ? { traits: activeChild.traits, age } : null);
  const activeTrial = trials.find((t) => t.playbookId === playbook.id && !t.finishedAt && t.childId === activeChild?.id);
  const traitWords =
    activeChild?.traits && tips.length
      ? tips.map((t) => TRAIT_REASON[t.trait][traitLevel(activeChild.traits![t.trait]) === 'high' ? 'high' : 'low']).join(', ')
      : null;
  const [timeHead, ...timeRest] = playbook.expectedResult.timeframe.split('. ');

  return (
    <Screen
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button title="Шпаргалка" variant="outline" icon="card" onPress={() => router.push(`/playbook/${playbook.id}/cheatsheet`)} style={{ flex: 1 }} />
          {activeTrial ? (
            <Button title="Отметить день" onPress={() => router.push(`/checkin/${activeTrial.id}`)} style={{ flex: 1.5 }} />
          ) : (
            <Button title={`Попробовать ${daysLabel(playbook.trialDays)}`} onPress={() => router.push(`/playbook/${playbook.id}/start`)} style={{ flex: 1.5 }} />
          )}
        </View>
      }
    >
      <T v="smallBold">{situation?.title}</T>
      <T v="h1">{playbook.title}</T>
      <Row gap={6}>
        <Tag label={`${playbook.ageMin}–${playbook.ageMax} лет`} />
        <Tag label={`Проба ${daysLabel(playbook.trialDays)}`} />
        {activeChild && age != null && (
          <Tag label={fits ? `Подходит: ${activeChild.name}` : `Не по возрасту: ${activeChild.name}`} tone={fits ? 'primary' : 'warn'} />
        )}
      </Row>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 32 }}>
        <Icon name="shield" size={18} color={colors.primary} />
        <Text style={{ fontFamily: ff.bold, fontSize: 14, color: colors.primary, flex: 1 }}>
          {ratings.all.count === 0 ? 'Пока нет оценок — станьте первым' : 'Оценки только от родителей, прошедших пробу'}
        </Text>
      </View>

      <Section title="Цель" icon="target">
        <T>{playbook.goal}</T>
      </Section>

      <Section title="Чего ожидать" icon="clock">
        <T>{playbook.expectedResult.summary}</T>
        <T v="bodyBold">{`Срок: ${timeHead.replace(/\.$/, '')}.`}</T>
        {timeRest.length > 0 && (
          <Callout>
            <T style={{ fontSize: 14, lineHeight: 20 }}>{timeRest.join('. ')}</T>
          </Callout>
        )}
        <T v="bodyBold" style={{ fontSize: 14, marginTop: 4 }}>
          Признаки, что схема работает
        </T>
        {playbook.expectedResult.signs.map((s) => (
          <CheckItem key={s}>{s}</CheckItem>
        ))}
      </Section>

      {activeChild && (
        <Section
          title={`${activeChild.name}: советы под характер`}
          titleColor={colors.primaryDark}
          style={{ backgroundColor: colors.primarySoft, borderColor: colors.primarySoftBorder }}
        >
          {!activeChild.traits ? (
            <>
              <T>Пройдите тест о характере — здесь появятся советы именно для вашего ребёнка.</T>
              <Button title="Пройти тест" variant="outline" onPress={() => router.push(`/child/${activeChild.id}/quiz`)} />
            </>
          ) : tips.length === 0 ? (
            <T>Схема подходит как есть — особых поправок под характер не нужно.</T>
          ) : (
            <>
              {traitWords && <T v="small" style={{ color: colors.primaryDark }}>{`По портрету: ${traitWords}`}</T>}
              {tips.map((t) => (
                <View key={t.trait} style={{ gap: 2 }}>
                  <T v="bodyBold" style={{ fontSize: 14 }}>
                    {TRAITS[t.trait].title}
                  </T>
                  <T>{t.text}</T>
                </View>
              ))}
            </>
          )}
        </Section>
      )}

      <Section title="План по шагам">
        {playbook.steps.map((s, i) => (
          <View key={s.title} style={{ flexDirection: 'row', gap: 12 }}>
            <View style={styles.num}>
              <Text style={styles.numText}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <T v="bodyBold" style={{ fontSize: 16 }}>
                {s.title}
              </T>
              <T style={{ color: colors.textSoft }}>{s.details}</T>
              {s.phrases?.length ? (
                <>
                  <T v="smallBold">Скажите так:</T>
                  {s.phrases.map((ph) => (
                    <View key={ph} style={styles.say}>
                      <Text style={styles.sayText}>{ph}</Text>
                    </View>
                  ))}
                </>
              ) : null}
            </View>
          </View>
        ))}
      </Section>

      {playbook.examples.map((ex, i) => (
        <Section key={i} title={playbook.examples.length > 1 ? `Пример из жизни ${i + 1}` : 'Пример из жизни'}>
          <T v="small">{ex.context}</T>
          <View style={{ gap: 6 }}>
            {ex.dialogue.map((line, j) => {
              const parent = line.who === 'parent';
              return (
                <View key={j} style={[styles.bubble, parent ? styles.bubbleParent : styles.bubbleChild]}>
                  <Text style={[styles.bubbleText, parent && { color: colors.primaryText }]}>{line.text}</Text>
                </View>
              );
            })}
          </View>
          <T style={{ fontSize: 14, lineHeight: 20 }}>
            <Text style={{ fontFamily: ff.bold }}>Итог: </Text>
            {ex.outcome}
          </T>
        </Section>
      ))}

      <Section title="Почему это работает" icon="bulb">
        <T>{playbook.why.explanation}</T>
        <Row gap={6}>
          {playbook.why.approaches.map((a) => (
            <Tag key={a} label={a} />
          ))}
        </Row>
      </Section>

      <Section title="Чего не делать" icon="xCircle" iconColor={colors.bad}>
        {playbook.avoid.map((a) => (
          <CrossItem key={a}>{a}</CrossItem>
        ))}
      </Section>

      <Section title="Когда обратиться к специалисту">
        <T>{playbook.whenToSeekHelp}</T>
        <Button title="Телефон доверия 8-800-2000-122" variant="outline" icon="phone" onPress={() => Linking.openURL('tel:88002000122')} />
        <T v="small">Бесплатно, для детей и родителей. Это не медицинский совет.</T>
      </Section>

      <Section title="Оценки родителей">
        <RatingBlock ratings={ratings} />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  num: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: { fontFamily: ff.extrabold, fontSize: 14, color: colors.primaryText },
  say: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    borderBottomLeftRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  sayText: { fontFamily: ff.semibold, fontSize: 15, lineHeight: 21, color: colors.text },
  bubble: { maxWidth: '84%', paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.lg },
  bubbleParent: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  bubbleChild: { alignSelf: 'flex-start', backgroundColor: colors.surfaceMuted },
  bubbleText: { fontFamily: ff.regular, fontSize: 14, lineHeight: 20, color: colors.text },
});
