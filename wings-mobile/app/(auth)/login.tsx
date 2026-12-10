import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../src/theme/colors';
import { useUserStore } from '../../src/store/useUserStore';

export default function LoginScreen() {
  const router = useRouter();
  const startGuestSession = useUserStore((s) => s.startGuestSession);
  const loginWithAccount = useUserStore((s) => s.loginWithAccount);

  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showAccountForm, setShowAccountForm] = useState(false);

  const handleGuestContinue = () => {
    startGuestSession();
    router.replace('/(auth)/onboarding');
  };

  const handleAccountSubmit = () => {
    if (!email.trim()) return;
    loginWithAccount(email, displayName);
    router.replace('/(auth)/onboarding');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.brandBadge}>WINGS // BETA</Text>
        <Text style={styles.title}>EVOLVE YOUR ANIMAL</Text>
        <Text style={styles.subtitle}>
          Log daily reps, climb the upward skill tree, and watch your companion grow.
        </Text>
      </View>

      <View style={styles.card}>
        <TouchableOpacity style={styles.guestBtn} onPress={handleGuestContinue}>
          <Text style={styles.guestBtnText}>CONTINUE AS GUEST</Text>
          <Text style={styles.guestSubtext}>Instant start • Saved locally on device</Text>
        </TouchableOpacity>

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        {!showAccountForm ? (
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => setShowAccountForm(true)}
          >
            <Text style={styles.secondaryBtnText}>ACCOUNT LOGIN / SIGN IN</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Email address"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              style={styles.input}
              placeholder="Athlete nickname (optional)"
              placeholderTextColor={colors.textMuted}
              value={displayName}
              onChangeText={setDisplayName}
            />
            <TouchableOpacity style={styles.primaryBtn} onPress={handleAccountSubmit}>
              <Text style={styles.primaryBtnText}>ENTER WITH ACCOUNT</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    marginBottom: 28,
  },
  brandBadge: {
    color: colors.accentPink,
    fontWeight: '700',
    letterSpacing: 1.5,
    fontSize: 12,
    marginBottom: 8,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  card: {
    backgroundColor: colors.bgElevated,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: 20,
  },
  guestBtn: {
    backgroundColor: colors.accentPurple,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.accentPink,
  },
  guestBtnText: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.8,
  },
  guestSubtext: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.borderSubtle,
  },
  dividerText: {
    color: colors.textMuted,
    marginHorizontal: 12,
    fontSize: 12,
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderSubtle,
  },
  secondaryBtnText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.6,
  },
  form: {
    gap: 12,
  },
  input: {
    backgroundColor: colors.bgCard,
    color: colors.textPrimary,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  primaryBtn: {
    backgroundColor: colors.accentGreen,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryBtnText: {
    color: '#111113',
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 0.6,
  },
});