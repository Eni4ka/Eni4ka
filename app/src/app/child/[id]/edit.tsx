import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Platform } from 'react-native';

import { useAppStore } from '../../../store/AppStore';
import { ChildForm, useChildForm } from '../../../ui/ChildForm';
import { Button, Screen, T } from '../../../ui/components';
import { colors } from '../../../ui/theme';

export default function EditChild() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { children, updateChild, removeChild } = useAppStore();
  const child = children.find((c) => c.id === id);
  const form = useChildForm(child ?? undefined);

  if (!child) {
    return (
      <Screen>
        <T v="small">Ребёнок не найден.</T>
      </Screen>
    );
  }

  const save = () => {
    if (!form.valid || form.value.birthYear == null) return;
    updateChild(child.id, { name: form.value.name.trim(), gender: form.value.gender, birthYear: form.value.birthYear });
    router.back();
  };

  const remove = () => {
    const doRemove = () => {
      removeChild(child.id);
      router.replace(children.length > 1 ? '/kids' : '/welcome');
    };
    const msg = `Профиль «${child.name}» и все пробы этого ребёнка будут удалены с телефона. Оставленные оценки сохранятся — они анонимны.`;
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(msg)) doRemove();
      return;
    }
    Alert.alert('Удалить профиль?', msg, [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: doRemove },
    ]);
  };

  return (
    <Screen footer={<Button title="Сохранить" onPress={save} disabled={!form.valid} />}>
      <ChildForm value={form.value} onChange={form.setValue} />
      <Button title="Удалить профиль" variant="ghost" onPress={remove} style={{ marginTop: 16 }} />
      <T v="small" style={{ color: colors.textMuted, textAlign: 'center' }}>
        Удаление нельзя отменить.
      </T>
    </Screen>
  );
}
