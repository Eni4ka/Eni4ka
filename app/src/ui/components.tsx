import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatPercent, type RatingStats } from '../domain/ratings';
import { TRAITS } from '../domain/temperament';
import type { TraitKey } from '../domain/types';
import { colors, font, radius, space } from './theme';

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  return (
    <SafeAreaView style={styles.screen} edges={['bottom', 'left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.screenContent, { flex: 1 }]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && { backgroundColor: colors.primary },
        variant === 'secondary' && { backgroundColor: colors.primarySoft },
        variant === 'ghost' && { backgroundColor: 'transparent' },
        (pressed || disabled) && { opacity: disabled ? 0.45 : 0.85 },
      ]}
    >
      <Text style={[styles.buttonText, { color: variant === 'primary' ? colors.primaryText : colors.primary }]}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected && { backgroundColor: colors.primary, borderColor: colors.primary }]}
    >
      <Text style={[styles.chipText, selected && { color: colors.primaryText }]}>{label}</Text>
    </Pressable>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={[font.h2, { marginTop: space.xl, marginBottom: space.sm }]}>{children}</Text>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={font.small}>{children}</Text>;
}

export function Body({ children, style }: { children: ReactNode; style?: object }) {
  return <Text style={[font.body, style]}>{children}</Text>;
}

export function Bullet({ children, color = colors.primary }: { children: ReactNode; color?: string }) {
  return (
    <View style={styles.bulletRow}>
      <View style={[styles.bulletDot, { backgroundColor: color }]} />
      <Text style={[font.body, { flex: 1 }]}>{children}</Text>
    </View>
  );
}

export function TraitBar({ trait, value }: { trait: TraitKey; value: number }) {
  const meta = TRAITS[trait];
  const pct = ((value - 1) / 4) * 100;
  return (
    <View style={{ marginBottom: space.md }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={font.h3}>{meta.title}</Text>
        <Text style={font.small}>{value.toFixed(1)} / 5</Text>
      </View>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${pct}%` }]} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md }}>
        <Text style={[font.small, { flex: 1 }]}>{meta.low}</Text>
        <Text style={[font.small, { flex: 1, textAlign: 'right' }]}>{meta.high}</Text>
      </View>
    </View>
  );
}

/** Compact one-line rating used in lists. */
export function RatingLine({ stats }: { stats: RatingStats }) {
  if (stats.count === 0) return <Muted>Пока нет оценок — станьте первым</Muted>;
  return (
    <Muted>
      {`Помогло ${formatPercent(stats.helpedRate)} · ★ ${stats.avgStars?.toFixed(1)} · ${stats.count} ${plural(stats.count, 'оценка', 'оценки', 'оценок')}`}
    </Muted>
  );
}

export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  screenContent: { padding: space.lg, paddingBottom: space.xxl * 2 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: space.md,
  },
  button: {
    minHeight: 50,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    marginVertical: space.xs,
  },
  buttonText: { fontSize: 16, fontWeight: '700' },
  chip: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginRight: space.sm,
    marginBottom: space.sm,
  },
  chipText: { fontSize: 14, color: colors.text, fontWeight: '600' },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: space.sm },
  bulletDot: { width: 6, height: 6, borderRadius: 3, marginTop: 8, marginRight: space.sm },
  barTrack: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceMuted, marginVertical: 6, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
});
