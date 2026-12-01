import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SHORT_SITUATION, getPlaybook } from '../../../content';
import { Icon } from '../../../ui/icons';
import { colors, ff, radius } from '../../../ui/theme';

/** Big-type phrases to glance at in the middle of a conflict. */
export default function Cheatsheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const playbook = getPlaybook(id);
  if (!playbook) return null;

  // Phrases for the conflict itself first; the prevention step (usually the first) goes last.
  const ordered = playbook.steps.length > 2 ? [...playbook.steps.slice(1), playbook.steps[0]] : playbook.steps;
  const phrases = ordered.flatMap((s) => s.phrases?.slice(0, 2) ?? []).slice(0, 5);
  const avoid = playbook.avoid.slice(0, 4).map((a) => a.split(':')[0].split(' — ')[0].toLowerCase());

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.top}>
        <Text style={styles.kicker}>{`Шпаргалка · ${SHORT_SITUATION[playbook.situationId] ?? ''}`}</Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Закрыть шпаргалку" style={styles.close}>
          <Icon name="close" size={22} color={colors.primaryText} strokeWidth={2.2} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 28, gap: 14 }}>
        <Text style={styles.lead}>Сначала вдох. Вы — спокойная опора. Говорите тихо и медленно.</Text>
        {phrases.map((p) => (
          <View key={p} style={styles.phrase}>
            <Text style={styles.phraseText}>{`«${p.replace(/[«»]/g, '')}»`}</Text>
          </View>
        ))}
        <View style={styles.avoid}>
          <Text style={styles.avoidTitle}>Не делайте сейчас</Text>
          <Text style={styles.avoidText}>{cap(avoid.join(', '))}.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primaryDark },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  kicker: { fontFamily: ff.bold, fontSize: 14, color: colors.primarySoft },
  close: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lead: { fontFamily: ff.regular, fontSize: 16, lineHeight: 23, color: colors.primarySoft, marginBottom: 4 },
  phrase: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: radius.xl, paddingVertical: 16, paddingHorizontal: 18 },
  phraseText: { fontFamily: ff.extrabold, fontSize: 23, lineHeight: 30, color: colors.primaryText },
  avoid: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.25)', paddingTop: 14, marginTop: 8, gap: 6 },
  avoidTitle: { fontFamily: ff.extrabold, fontSize: 14, color: colors.primaryText },
  avoidText: { fontFamily: ff.regular, fontSize: 15, lineHeight: 22, color: colors.primarySoft },
});
