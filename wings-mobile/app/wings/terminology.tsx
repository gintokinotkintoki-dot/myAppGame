import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { WINGS_TERMINOLOGY } from '../../src/data/wingsContentSeed';

export default function TerminologyScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.backText}>← BACK TO HOME</Text>
      </TouchableOpacity>

      <Text style={styles.title}>WINGS TERMINOLOGY</Text>
      <Text style={styles.subtitle}>Key calisthenics & street workout definitions</Text>

      {WINGS_TERMINOLOGY.map((item) => (
        <View key={item.term} style={styles.card}>
          <Text style={styles.term}>{item.term}</Text>
          <Text style={styles.def}>{item.definition}</Text>
          <Text style={styles.example}>Example: {item.example}</Text>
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
  term: { color: colors.accentPink, fontSize: 15, fontWeight: '800' },
  def: { color: colors.textPrimary, fontSize: 13, lineHeight: 19 },
  example: { color: colors.textSecondary, fontSize: 12, fontStyle: 'italic' },
});