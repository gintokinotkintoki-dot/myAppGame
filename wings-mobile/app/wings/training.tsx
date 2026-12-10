import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { WINGS_TRAINING_GUIDES } from '../../src/data/wingsContentSeed';

export default function TrainingScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.backText}>← BACK TO HOME</Text>
      </TouchableOpacity>

      <Text style={styles.title}>WINGS TRAINING</Text>
      <Text style={styles.subtitle}>Structured progression splits and training blocks</Text>

      {WINGS_TRAINING_GUIDES.map((guide) => (
        <View key={guide.id} style={styles.card}>
          <Text style={styles.level}>{guide.level.toUpperCase()}</Text>
          <Text style={styles.cardTitle}>{guide.title}</Text>
          <Text style={styles.focus}>Focus: {guide.focus}</Text>
          <Text style={styles.summary}>{guide.summary}</Text>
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
  level: { color: colors.accentGold, fontSize: 11, fontWeight: '800', letterSpacing: 0.7 },
  cardTitle: { color: colors.textPrimary, fontSize: 16, fontWeight: '800' },
  focus: { color: colors.accentPink, fontSize: 12, fontWeight: '700' },
  summary: { color: colors.textSecondary, fontSize: 13, lineHeight: 19 },
});