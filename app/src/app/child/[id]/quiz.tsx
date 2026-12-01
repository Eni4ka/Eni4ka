import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ANSWER_LABELS, QUIZ, scoreQuiz } from '../../../domain/temperament';
import { useAppStore } from '../../../store/AppStore';
import { Button, Screen, T } from '../../../ui/components';
import { Icon } from '../../../ui/icons';
import { colors, ff, radius } from '../../../ui/theme';

export default function Quiz() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { children, setChildTraits } = useAppStore();
  const child = children.find((c) => c.id === id);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  if (!child) {
    return (
      <Screen>
        <T v="small">Ребёнок не найден.</T>
      </Screen>
    );
  }

  const question = QUIZ[index];
  const isLast = index === QUIZ.length - 1;

  const answer = (value: number) => {
    const next = { ...answers, [question.id]: value };
    setAnswers(next);
    if (isLast) {
      setChildTraits(child.id, scoreQuiz(next));
      router.replace(`/child/${child.id}?fresh=1`);
    } else {
      setTimeout(() => setIndex((i) => Math.min(i + 1, QUIZ.length - 1)), 120);
    }
  };

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: `Характер: ${child.name}`,
          headerRight: () => (
            <Pressable onPress={() => router.replace('/')} accessibilityRole="button" hitSlop={8} style={{ minHeight: 44, justifyContent: 'center' }}>
              <Text style={{ fontFamily: ff.bold, fontSize: 15, color: colors.primary }}>Позже</Text>
            </Pressable>
          ),
        }}
      />
      <T v="smallBold">{`Вопрос ${index + 1} из ${QUIZ.length} · около 2 минут`}</T>
      <View style={{ height: 6, backgroundColor: colors.surfaceMuted, borderRadius: 3 }}>
        <View style={{ height: 6, width: `${((index + 1) / QUIZ.length) * 100}%`, backgroundColor: colors.primary, borderRadius: 3 }} />
      </View>
      <T v="small" style={{ fontSize: 15, marginTop: 16 }}>{`Насколько это верно для ребёнка (${child.name})?`}</T>
      <T v="h1" style={{ fontSize: 24, marginBottom: 8 }}>
        {question.text}
      </T>

      {ANSWER_LABELS.map((label, i) => {
        const value = i + 1;
        const selected = answers[question.id] === value;
        return (
          <Pressable
            key={label}
            onPress={() => answer(value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={({ pressed }) => [styles.opt, (selected || pressed) && styles.optOn]}
          >
            <Text style={styles.optText}>{label}</Text>
            {selected ? <Icon name="check" size={22} color={colors.primary} strokeWidth={2.5} /> : null}
          </Pressable>
        );
      })}

      {index > 0 && <Button title="← Предыдущий вопрос" variant="ghost" onPress={() => setIndex(index - 1)} style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} />}
      <T v="small">Тест основан на модели темперамента Томаса и Чесс. Это подсказка, а не диагноз.</T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  opt: {
    minHeight: 56,
    paddingHorizontal: 18,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optOn: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primarySoft },
  optText: { fontFamily: ff.bold, fontSize: 16, color: colors.text },
});
