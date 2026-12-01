import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ANSWER_LABELS, QUIZ, scoreQuiz } from '../../../domain/temperament';
import { useAppStore } from '../../../store/AppStore';
import { Button, Muted, Screen } from '../../../ui/components';
import { colors, font, radius, space } from '../../../ui/theme';

export default function Quiz() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { children, setChildTraits } = useAppStore();
  const child = children.find((c) => c.id === id);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  if (!child) {
    return (
      <Screen>
        <Muted>Ребёнок не найден.</Muted>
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
      router.replace(`/child/${child.id}`);
    } else {
      setIndex(index + 1);
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: `Темперамент: ${child.name}` }} />
      <Muted>
        Вопрос {index + 1} из {QUIZ.length}
      </Muted>
      <View style={{ height: 6, backgroundColor: colors.surfaceMuted, borderRadius: 3, marginVertical: space.md }}>
        <View
          style={{
            height: 6,
            width: `${((index + 1) / QUIZ.length) * 100}%`,
            backgroundColor: colors.primary,
            borderRadius: 3,
          }}
        />
      </View>
      <Muted>Насколько это верно для вашего ребёнка ({child.name})?</Muted>
      <Text style={[font.h2, { marginVertical: space.lg, lineHeight: 28 }]}>{question.text}</Text>

      {ANSWER_LABELS.map((label, i) => {
        const value = i + 1;
        const selected = answers[question.id] === value;
        return (
          <Pressable
            key={label}
            onPress={() => answer(value)}
            accessibilityRole="button"
            style={({ pressed }) => ({
              padding: space.lg,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: selected ? colors.primary : colors.border,
              backgroundColor: selected ? colors.primarySoft : colors.surface,
              marginBottom: space.sm,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <Text style={[font.body, { fontWeight: '600' }]}>{label}</Text>
          </Pressable>
        );
      })}

      {index > 0 && <Button title="← Предыдущий вопрос" variant="ghost" onPress={() => setIndex(index - 1)} />}
      <Muted>
        Тест основан на модели темперамента Томаса и Чесс. Это не диагноз, а подсказка, какие подходы скорее
        подойдут вашему ребёнку.
      </Muted>
    </Screen>
  );
}
