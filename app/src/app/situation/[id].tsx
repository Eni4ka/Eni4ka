import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { getSituation, playbooksForSituation } from '../../content';
import { ratingsFor } from '../../domain/ratings';
import { fitsAge } from '../../domain/recommend';
import { ageFromBirthYear } from '../../domain/temperament';
import { useAppStore } from '../../store/AppStore';
import { Card, Chip, RatingLine, Row, Screen, T, Tag, daysLabel } from '../../ui/components';
import { Icon, situationIcon } from '../../ui/icons';
import { colors, radius } from '../../ui/theme';

export default function SituationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { children, reviews } = useAppStore();
  const [filter, setFilter] = useState<string | 'all'>('all');
  const situation = getSituation(id);

  if (!situation) {
    return (
      <Screen>
        <T v="small">Ситуация не найдена.</T>
      </Screen>
    );
  }

  const kids = children.map((c) => ({ ...c, age: ageFromBirthYear(c.birthYear) }));
  const selected = filter === 'all' ? kids : kids.filter((k) => k.id === filter);
  const playbooks = playbooksForSituation(situation.id)
    .map((p) => ({ p, fit: selected.filter((k) => fitsAge(p, k.age)) }))
    .sort((a, b) => b.fit.length - a.fit.length);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 52, height: 52, borderRadius: radius.lg, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={situationIcon(situation.id)} size={28} color={colors.primary} />
        </View>
        <T v="h1" style={{ flex: 1 }}>
          {situation.title}
        </T>
      </View>
      <T style={{ color: colors.textMuted }}>{situation.description}</T>

      {kids.length > 1 && (
        <View style={{ gap: 8 }}>
          <T v="smallBold">Показать для</T>
          <Row>
            <Chip label="Все дети" selected={filter === 'all'} onPress={() => setFilter('all')} />
            {kids.map((k) => (
              <Chip key={k.id} label={`${k.name}, ${k.age}`} selected={filter === k.id} onPress={() => setFilter(k.id)} />
            ))}
          </Row>
        </View>
      )}

      {playbooks.map(({ p, fit }) => {
        const stats = ratingsFor(p.id, reviews).all;
        const fitLabel =
          fit.length === 0
            ? 'Не по возрасту'
            : selected.length > 1 && fit.length === selected.length
              ? selected.length === 2
                ? 'Подходит обоим'
                : 'Подходит всем'
              : `Подходит: ${fit.map((k) => k.name).join(', ')}`;
        return (
          <Card key={p.id} onPress={() => router.push(`/playbook/${p.id}`)} style={fit.length === 0 ? { opacity: 0.6 } : undefined}>
            <T v="h3">{p.title}</T>
            <T v="small" style={{ fontSize: 14, lineHeight: 20 }}>
              {p.summary}
            </T>
            <Row gap={6}>
              <Tag label={`${p.ageMin}–${p.ageMax} лет`} />
              <Tag label={daysLabel(p.trialDays)} />
              {selected.length > 0 && <Tag label={fitLabel} tone={fit.length ? 'primary' : 'neutral'} />}
            </Row>
            <RatingLine stats={stats} />
          </Card>
        );
      })}
    </Screen>
  );
}
