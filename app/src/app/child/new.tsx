import { router } from 'expo-router';

import { useAppStore } from '../../store/AppStore';
import { ChildForm, useChildForm } from '../../ui/ChildForm';
import { Button, Screen, T } from '../../ui/components';
import { colors } from '../../ui/theme';

export default function NewChild() {
  const { addChild, children } = useAppStore();
  const form = useChildForm();
  const first = children.length === 0;

  const save = (withQuiz: boolean) => {
    if (!form.valid || form.value.birthYear == null) return;
    const child = addChild({ name: form.value.name.trim(), gender: form.value.gender, birthYear: form.value.birthYear });
    if (withQuiz) router.replace(`/child/${child.id}/quiz`);
    else router.replace('/');
  };

  return (
    <Screen
      footer={
        <>
          <Button title="Дальше: тест о характере" onPress={() => save(true)} disabled={!form.valid} />
          <Button title="Пропустить тест, пройду позже" variant="ghost" onPress={() => save(false)} disabled={!form.valid} />
        </>
      }
    >
      <T v="smallBold">{first ? 'Шаг 1 из 2' : 'Новый ребёнок'}</T>
      <T v="h1" style={{ marginBottom: 8 }}>
        Расскажите о ребёнке
      </T>
      <ChildForm value={form.value} onChange={form.setValue} />
      {!form.valid && (
        <T v="small" style={{ color: colors.textMuted }}>
          Чтобы продолжить, укажите имя и год рождения.
        </T>
      )}
    </Screen>
  );
}
