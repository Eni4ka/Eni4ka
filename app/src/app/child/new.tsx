import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import type { Gender } from '../../domain/types';
import { useAppStore } from '../../store/AppStore';
import { Button, Chip, Muted, Screen } from '../../ui/components';
import { colors, font, radius, space } from '../../ui/theme';

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 13 }, (_, i) => CURRENT_YEAR - 1 - i); // ages ~1..13

export default function NewChild() {
  const { addChild } = useAppStore();
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [birthYear, setBirthYear] = useState<number | null>(null);

  const canSave = name.trim().length > 0 && gender && birthYear;

  const save = () => {
    if (!canSave) return;
    const child = addChild({ name: name.trim(), gender, birthYear });
    router.replace(`/child/${child.id}/quiz`);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Новый ребёнок' }} />
      <Text style={font.h3}>Имя</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Например, Аня"
        placeholderTextColor={colors.textMuted}
        style={{
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radius.md,
          padding: space.md,
          fontSize: 16,
          marginTop: space.sm,
          marginBottom: space.lg,
          color: colors.text,
        }}
        autoFocus
        returnKeyType="done"
      />

      <Text style={[font.h3, { marginBottom: space.sm }]}>Кто это?</Text>
      <View style={{ flexDirection: 'row', marginBottom: space.lg }}>
        <Chip label="Мальчик" selected={gender === 'boy'} onPress={() => setGender('boy')} />
        <Chip label="Девочка" selected={gender === 'girl'} onPress={() => setGender('girl')} />
      </View>

      <Text style={[font.h3, { marginBottom: space.sm }]}>Год рождения</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: space.lg }}>
        {YEARS.map((y) => (
          <Chip key={y} label={String(y)} selected={birthYear === y} onPress={() => setBirthYear(y)} />
        ))}
      </View>

      <Button title="Дальше: тест на темперамент" onPress={save} disabled={!canSave} />
      <Muted>Данные хранятся только на этом устройстве.</Muted>
    </Screen>
  );
}
