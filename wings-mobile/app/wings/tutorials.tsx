import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { WINGS_TUTORIALS } from '../../src/data/wingsContentSeed';

export default function TutorialsScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.backText}>← BACK TO HOME</Text>
      </TouchableOpacity>

      <Text style={styles.title}>WINGS TUTORIALS</Text>
      <Text style={styles.subtitle}>Movement mechanics and form cues</Text>

      {WINGS_TUTORIALS.map((item) => (
        <View key={item.slug} style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.badge}>{item.difficulty}</Text>
          </View>
          <Text style={styles.category}>{item.category}</Text>
          {item.cues.map((cue, i) => (
            <Text key={i} style={styles.cueText}>
              • {cue}
            </Text>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgPrimary },
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  backBtn: { alignSelf: 'flex-start', paddingVertical: 6 },
  backText: { color: colors.accentPink, fontWeight: '700', fontSize: 12 },
  title: { color: colors.textPrimary, fontSize: 22, fontWeight: '800' },
  subtitle: { color: colors.textSecondary, fontSize: 13, marginBottom: 4 },
  card: {
    backgroundColor: colors.bgElevated,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 14,
    gap: 6,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: '800' },
  badge: {
    color: colors.accentGreen,
    fontSize: 11,
    fontWeight: '700',
    backgroundColor: colors.bgCard,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  category: { color: colors.accentPink, fontSize: 12, fontWeight: '700' },
  cueText: { color: colors.textSecondary, fontSize: 13, lineHeight: 19 },
});