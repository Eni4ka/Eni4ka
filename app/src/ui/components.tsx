import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { formatPercent, type PlaybookRatings, type RatingStats } from '../domain/ratings';
import { TRAITS } from '../domain/temperament';
import type { DayCell } from '../domain/trials';
import type { TraitKey } from '../domain/types';
import { Icon, type IconName } from './icons';
import { colors, ff, font, radius, space } from './theme';

/** Minimum number of ratings before percentages are shown. */
export const MIN_RATINGS_FOR_PERCENT = 5;
/** Minimum number of «similar children» ratings before that block is shown. */
export const MIN_SIMILAR_RATINGS = 3;

export function Screen({
  children,
  scroll = true,
  footer,
  edges = ['bottom', 'left', 'right'],
  contentStyle,
}: {
  children: ReactNode;
  scroll?: boolean;
  footer?: ReactNode;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView style={styles.screen} edges={edges}>
      {scroll ? (
        <ScrollView contentContainerStyle={[styles.screenContent, contentStyle]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.screenContent, { flex: 1 }, contentStyle]}>{children}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

type Variant = keyof typeof font;

export function T({
  v = 'body',
  children,
  style,
  numberOfLines,
}: {
  v?: Variant;
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}) {
  return (
    <Text style={[font[v], style]} numberOfLines={numberOfLines}>
      {children}
    </Text>
  );
}

export function Card({
  children,
  style,
  onPress,
  accessibilityLabel,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [styles.card, pressed && { borderColor: colors.primary }, style]}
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
  icon,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'ghost' | 'onDark';
  disabled?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const fg =
    variant === 'primary' ? colors.primaryText : variant === 'onDark' ? colors.primaryDark : colors.primary;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && { backgroundColor: pressed ? colors.primaryDark : colors.primary },
        variant === 'outline' && { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.primary },
        variant === 'ghost' && { backgroundColor: 'transparent', minHeight: 44 },
        variant === 'onDark' && { backgroundColor: colors.surface },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={20} color={fg} /> : null}
      <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  disabled,
  style,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      style={[
        styles.chip,
        selected && { backgroundColor: colors.primary, borderColor: colors.primary },
        disabled && { opacity: 0.5 },
        style,
      ]}
    >
      <Text style={[styles.chipText, selected && { color: colors.primaryText }]}>{label}</Text>
    </Pressable>
  );
}

export function Tag({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'primary' | 'good' | 'warn' }) {
  const bg = { neutral: colors.surfaceMuted, primary: colors.primarySoft, good: colors.goodSoft, warn: colors.accentSoft }[tone];
  const fg = { neutral: colors.text, primary: colors.primaryDark, good: colors.good, warn: colors.warnText }[tone];
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      <Text style={[styles.tagText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function Row({ children, gap = space.sm, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap }, style]}>{children}</View>;
}

/** White rounded section with an optional icon in the title. */
export function Section({
  title,
  icon,
  iconColor = colors.primary,
  children,
  style,
  titleColor,
}: {
  title: string;
  icon?: IconName;
  iconColor?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  titleColor?: string;
}) {
  return (
    <View style={[styles.section, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {icon ? <Icon name={icon} size={22} color={iconColor} /> : null}
        <Text style={[styles.sectionTitle, titleColor ? { color: titleColor } : null]}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

export function CheckItem({ children, color = colors.primary }: { children: ReactNode; color?: string }) {
  return (
    <View style={styles.itemRow}>
      <View style={{ marginTop: 1 }}>
        <Icon name="check" size={20} color={color} strokeWidth={2.5} />
      </View>
      <Text style={[font.body, { flex: 1 }]}>{children}</Text>
    </View>
  );
}

export function CrossItem({ children }: { children: ReactNode }) {
  return (
    <View style={styles.itemRow}>
      <Text style={[font.bodyBold, { color: colors.bad, width: 14 }]}>×</Text>
      <Text style={[font.body, { flex: 1 }]}>{children}</Text>
    </View>
  );
}

export function Callout({ children, tone = 'warn' }: { children: ReactNode; tone?: 'warn' | 'primary' | 'muted' }) {
  const bg = { warn: colors.accentSoft, primary: colors.primarySoft, muted: colors.surfaceMuted }[tone];
  return <View style={[styles.callout, { backgroundColor: bg }]}>{children}</View>;
}

const DAY_COLORS: Record<DayCell, { bg: string; border?: string }> = {
  good: { bg: colors.primary },
  ok: { bg: colors.neutralDay },
  bad: { bg: colors.accent },
  today: { bg: colors.surface, border: colors.primary },
  missed: { bg: colors.surfaceMuted, border: colors.neutralDay },
  future: { bg: colors.surfaceMuted },
};

const DAY_WORD: Record<DayCell, string> = {
  good: 'лучше',
  ok: 'так же',
  bad: 'хуже',
  today: 'сегодня',
  missed: 'пропущен',
  future: 'впереди',
};

/** One square per trial day, coloured by the parent's check-in. */
export function DayStrip({ cells, height = 14 }: { cells: DayCell[]; height?: number }) {
  return (
    <View
      style={{ flexDirection: 'row', gap: 3 }}
      accessible
      accessibilityLabel={`Дни пробы: ${cells.map((c, i) => `${i + 1} — ${DAY_WORD[c]}`).join(', ')}`}
    >
      {cells.map((c, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height,
            borderRadius: 4,
            backgroundColor: DAY_COLORS[c].bg,
            borderWidth: DAY_COLORS[c].border ? (c === 'today' ? 2 : 1) : 0,
            borderColor: DAY_COLORS[c].border,
          }}
        />
      ))}
    </View>
  );
}

export function DayLegend() {
  const items: [string, string][] = [
    ['Лучше', colors.primary],
    ['Так же', colors.neutralDay],
    ['Хуже', colors.accent],
  ];
  return (
    <View style={{ flexDirection: 'row', gap: 14 }}>
      {items.map(([label, c]) => (
        <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: c }} />
          <Text style={font.smallBold}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

/** Bipolar 1..5 scale with a dot at the child's score. */
export function TraitScale({ trait, value }: { trait: TraitKey; value: number }) {
  const meta = TRAITS[trait];
  const pct = ((value - 1) / 4) * 100;
  return (
    <View style={{ gap: 6 }} accessible accessibilityLabel={`${meta.title}: ${value.toFixed(1)} из 5`}>
      <Text style={font.bodyBold}>{meta.title}</Text>
      <View style={{ height: 10, borderRadius: 5, backgroundColor: colors.surfaceMuted, justifyContent: 'center' }}>
        <View
          style={{
            position: 'absolute',
            left: `${pct}%`,
            marginLeft: -8,
            width: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: colors.primary,
            borderWidth: 2,
            borderColor: colors.surface,
          }}
        />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md }}>
        <Text style={[styles.pole, { flex: 1 }]}>{meta.low}</Text>
        <Text style={[styles.pole, { flex: 1, textAlign: 'right' }]}>{meta.high}</Text>
      </View>
    </View>
  );
}

/** Compact one-line rating used in lists. */
export function RatingLine({ stats }: { stats: RatingStats }) {
  if (stats.count === 0) return <T v="small">Пока нет оценок — станьте первым</T>;
  if (stats.count < MIN_RATINGS_FOR_PERCENT) {
    return <T v="small">{`${stats.count} ${plural(stats.count, 'оценка', 'оценки', 'оценок')} · мало данных`}</T>;
  }
  return (
    <T v="small">
      {`Помогло ${formatPercent(stats.helpedRate)} · ★ ${stats.avgStars?.toFixed(1).replace('.', ',')} · ${stats.count} ${plural(stats.count, 'оценка', 'оценки', 'оценок')}`}
    </T>
  );
}

/** Full «Оценки родителей» block: empty, too few, enough data. Never shows invented numbers. */
export function RatingBlock({ ratings }: { ratings: PlaybookRatings }) {
  const { all, similar } = ratings;
  if (all.count === 0) {
    return (
      <Callout tone="muted">
        <T v="bodyBold">Пока нет оценок</T>
        <T style={{ fontSize: 14, lineHeight: 20 }}>
          Оценку ставят только родители, которые прошли пробу до конца. Попробуйте схему и станьте первым.
        </T>
      </Callout>
    );
  }
  const countLabel = `${all.count} ${plural(all.count, 'оценка', 'оценки', 'оценок')}`;
  if (all.count < MIN_RATINGS_FOR_PERCENT) {
    return (
      <View style={{ gap: 6 }}>
        <T v="smallBold" style={{ color: colors.okText }}>
          мало данных
        </T>
        <T style={{ fontSize: 14 }}>{`${countLabel}: помогло — ${all.helped}, частично — ${all.partly}, не помогло — ${all.notHelped}`}</T>
        <T v="small">Процент покажем, когда оценок будет {MIN_RATINGS_FOR_PERCENT} и больше.</T>
      </View>
    );
  }
  const pHelped = (all.helped / all.count) * 100;
  const pPartly = (all.partly / all.count) * 100;
  const pNot = 100 - pHelped - pPartly;
  return (
    <View style={{ gap: 10 }}>
      <T v="bodyBold">{`★ ${all.avgStars?.toFixed(1).replace('.', ',')} · ${countLabel}`}</T>
      <View style={{ flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden' }}>
        <View style={{ width: `${pHelped}%`, backgroundColor: colors.primary }} />
        <View style={{ width: `${pPartly}%`, backgroundColor: colors.partly }} />
        <View style={{ width: `${pNot}%`, backgroundColor: colors.notHelped }} />
      </View>
      <Row gap={12}>
        <LegendDot color={colors.primary} label={`Помогло ${Math.round(pHelped)}%`} />
        <LegendDot color={colors.partly} label={`Частично ${Math.round(pPartly)}%`} />
        <LegendDot color={colors.notHelped} label={`Не помогло ${Math.round(pNot)}%`} />
      </Row>
      {similar && similar.count >= MIN_SIMILAR_RATINGS ? (
        <Callout tone="primary">
          <T v="bodyBold" style={{ color: colors.primaryDark, fontSize: 14 }}>
            Дети с похожим характером
          </T>
          <T style={{ fontSize: 14 }}>{`${similar.count} ${plural(similar.count, 'оценка', 'оценки', 'оценок')} · помогло ${formatPercent(similar.helpedRate)}`}</T>
        </Callout>
      ) : null}
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
      <Text style={[font.smallBold, { color: colors.text }]}>{label}</Text>
    </View>
  );
}

export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function ageLabel(age: number): string {
  return `${age} ${plural(age, 'год', 'года', 'лет')}`;
}

export function daysLabel(n: number): string {
  return `${n} ${plural(n, 'день', 'дня', 'дней')}`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  screenContent: { padding: space.xl, paddingBottom: space.xxxl * 2, gap: space.md },
  footer: {
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    paddingBottom: space.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    paddingVertical: 14,
    paddingHorizontal: space.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  button: {
    minHeight: 52,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: space.lg,
  },
  buttonText: { fontSize: 16, fontFamily: ff.bold },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipText: { fontSize: 15, color: colors.text, fontFamily: ff.semibold },
  tag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  tagText: { fontSize: 12, fontFamily: ff.bold },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: space.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  sectionTitle: { fontSize: 18, lineHeight: 24, fontFamily: ff.extrabold, color: colors.text },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  callout: { borderRadius: radius.md, padding: space.md, gap: 4 },
  pole: { fontSize: 12, lineHeight: 16, fontFamily: ff.regular, color: colors.textMuted },
});
