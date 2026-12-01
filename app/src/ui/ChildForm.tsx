import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ageFromBirthYear } from '../domain/temperament';
import type { Gender } from '../domain/types';
import { Chip, Row, T, ageLabel } from './components';
import { colors, ff, radius } from './theme';

const CURRENT_YEAR = new Date().getFullYear();
/** Birth years for children aged 2–12. */
export const BIRTH_YEARS = Array.from({ length: 11 }, (_, i) => CURRENT_YEAR - 12 + i);

export interface ChildFormValue {
  name: string;
  gender: Gender | null;
  birthYear: number | null;
}

export function useChildForm(initial?: Partial<ChildFormValue>) {
  const [value, setValue] = useState<ChildFormValue>({
    name: initial?.name ?? '',
    gender: initial?.gender ?? null,
    birthYear: initial?.birthYear ?? null,
  });
  const valid = value.name.trim().length > 0 && value.birthYear != null;
  return { value, setValue, valid };
}

export function ChildForm({ value, onChange }: { value: ChildFormValue; onChange: (v: ChildFormValue) => void }) {
  const years = value.birthYear && !BIRTH_YEARS.includes(value.birthYear) ? [value.birthYear, ...BIRTH_YEARS] : BIRTH_YEARS;
  return (
    <View style={{ gap: 24 }}>
      <View style={{ gap: 8 }}>
        <T v="bodyBold" style={{ fontSize: 16 }}>
          Имя
        </T>
        <TextInput
          value={value.name}
          onChangeText={(name) => onChange({ ...value, name })}
          placeholder="Например, Аня"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, value.name ? { borderColor: colors.primary } : null]}
          returnKeyType="done"
          accessibilityLabel="Имя ребёнка"
          maxLength={30}
        />
        <T v="small">Имя видите только вы — оно не покидает телефон.</T>
      </View>

      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <T v="bodyBold" style={{ fontSize: 16 }}>
            Год рождения
          </T>
          {value.birthYear ? (
            <T v="bodyBold" style={{ color: colors.primary, fontSize: 14 }}>
              {ageLabel(ageFromBirthYear(value.birthYear))}
            </T>
          ) : null}
        </View>
        <Row>
          {years.map((y) => (
            <Chip
              key={y}
              label={String(y)}
              selected={value.birthYear === y}
              onPress={() => onChange({ ...value, birthYear: y })}
              style={{ minWidth: 64 }}
            />
          ))}
        </Row>
        <T v="small">Схемы рассчитаны на детей 2–12 лет.</T>
      </View>

      <View style={{ gap: 10 }}>
        <T v="bodyBold" style={{ fontSize: 16 }}>
          Пол <T v="small" style={{ fontSize: 16, fontFamily: ff.semibold }}>— по желанию</T>
        </T>
        <Row>
          <Chip label="Мальчик" selected={value.gender === 'boy'} onPress={() => onChange({ ...value, gender: 'boy' })} />
          <Chip label="Девочка" selected={value.gender === 'girl'} onPress={() => onChange({ ...value, gender: 'girl' })} />
          <Chip label="Не указывать" selected={value.gender === null} onPress={() => onChange({ ...value, gender: null })} />
        </Row>
        <T v="small">Нужен только чтобы писать «спокойный» или «спокойная».</T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 52,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    fontSize: 17,
    fontFamily: ff.regular,
    color: colors.text,
  },
});
