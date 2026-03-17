/**
 * VerificationIntroScreen
 *
 * Explains that identity verification is for community safety — not government
 * KYC. Presents a "Continue" button that navigates to the IDUpload screen.
 *
 * Requirements: 4.1, 4.9
 */
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { FoxLogo } from '../../components/FoxLogo';
import { AuthStackParamList } from '../../navigation/AuthStack';
import { colours, typography, spacing, shadows } from '../../theme';

type VerificationIntroNavProp = StackNavigationProp<AuthStackParamList, 'VerificationIntro'>;

export function VerificationIntroScreen() {
  const navigation = useNavigation<VerificationIntroNavProp>();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <FoxLogo size={80} />
        </View>

        {/* Heading */}
        <Text style={styles.heading}>Verify Your Identity</Text>

        {/* Explanation */}
        <Text style={styles.body}>
          To keep the Foxigo community safe, we ask all members to complete a
          quick identity check before sending or carrying parcels.
        </Text>
        <Text style={styles.body}>
          We only use your information to confirm you are who you say you are
          within the app. Your data is never shared with government agencies or
          third-party services.
        </Text>

        {/* What you'll need */}
        <View style={styles.stepsContainer}>
          {[
            { icon: '🪪', label: 'A photo of your ID document' },
            { icon: '🤳', label: 'A quick selfie to match your face' },
            { icon: '✍️', label: 'Your legal name as it appears on your ID' },
          ].map(({ icon, label }) => (
            <View key={label} style={styles.stepRow}>
              <Text style={styles.stepIcon}>{icon}</Text>
              <Text style={styles.stepLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Disclaimer — Requirement 4.9 */}
        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimerText}>
            This verification is for community safety and is not government KYC.
          </Text>
        </View>

        {/* Continue button */}
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => navigation.navigate('IDUpload')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Continue to ID upload"
        >
          <Text style={styles.continueText}>Continue</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colours.background,
  },
  scrollContent: {
    paddingHorizontal: spacing[6],
    paddingTop: spacing[12],
    paddingBottom: spacing[8],
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: spacing[6],
  },
  heading: {
    color: colours.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginBottom: spacing[4],
  },
  body: {
    color: colours.textSecondary,
    fontSize: typography.sizes.md,
    lineHeight: typography.sizes.md * typography.lineHeights.normal,
    textAlign: 'center',
    marginBottom: spacing[4],
  },
  stepsContainer: {
    alignSelf: 'stretch',
    backgroundColor: colours.surface,
    borderRadius: 12,
    padding: spacing[4],
    gap: spacing[3],
    marginBottom: spacing[6],
    ...shadows.sm,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  stepIcon: {
    fontSize: 22,
    width: 32,
    textAlign: 'center',
  },
  stepLabel: {
    color: colours.text,
    fontSize: typography.sizes.md,
    flex: 1,
  },
  disclaimerBox: {
    alignSelf: 'stretch',
    backgroundColor: 'rgba(255, 107, 0, 0.08)',
    borderLeftWidth: 3,
    borderLeftColor: colours.primary,
    borderRadius: 8,
    padding: spacing[4],
    marginBottom: spacing[8],
  },
  disclaimerText: {
    color: colours.textSecondary,
    fontSize: typography.sizes.sm,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
    fontStyle: 'italic',
  },
  continueButton: {
    alignSelf: 'stretch',
    backgroundColor: colours.primary,
    borderRadius: 12,
    paddingVertical: spacing[4],
    alignItems: 'center',
    ...shadows.md,
  },
  continueText: {
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
});
