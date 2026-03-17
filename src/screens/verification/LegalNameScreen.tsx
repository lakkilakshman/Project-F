/**
 * LegalNameScreen
 *
 * Final step of the verification flow. Collects the user's full legal name,
 * shows thumbnails of the previously captured documents, then submits all
 * four pieces of data to VerificationService.
 *
 * Requirements: 4.5, 4.6, 4.7, 4.8
 */
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { AuthStackParamList } from '../../navigation/AuthStack';
import { colours, typography, spacing, shadows } from '../../theme';
import { useAuthStore } from '../../stores/authStore';
import { VerificationStatus } from '../../types';
import * as VerificationService from '../../services/VerificationService';

type LegalNameRouteProp = RouteProp<AuthStackParamList, 'LegalName'>;

export function LegalNameScreen() {
  const route = useRoute<LegalNameRouteProp>();
  const { frontUri, backUri, selfieUri } = route.params;

  const { user, setUser } = useAuthStore();

  const [legalName, setLegalName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Submit is enabled only when all four inputs are present (req 4.6)
  const canSubmit =
    legalName.trim().length > 0 &&
    Boolean(frontUri) &&
    Boolean(backUri) &&
    Boolean(selfieUri);

  const handleSubmit = useCallback(async () => {
    if (!canSubmit || loading) return;
    if (!user?.id) {
      setError('User session not found. Please restart the app.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await VerificationService.submit(
        user.id,
        frontUri,
        backUri,
        selfieUri,
        legalName.trim(),
      );

      // Update authStore so RootNavigator transitions to AppStack (req 4.7)
      setUser({
        ...user,
        legalName: legalName.trim(),
        verificationStatus: VerificationStatus.PENDING,
      });
      // RootNavigator will re-render and show AppStack automatically
    } catch (err) {
      // Retain all data on failure (req 4.8)
      const msg =
        err instanceof Error ? err.message : 'Submission failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [canSubmit, loading, user, frontUri, backUri, selfieUri, legalName, setUser]);

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Text style={styles.heading}>Almost there</Text>
          <Text style={styles.subtitle}>
            Enter your full legal name exactly as it appears on your ID.
          </Text>

          {/* Document thumbnails — gives user confidence their uploads are intact */}
          <View style={styles.thumbnailRow}>
            <View style={styles.thumbnailItem}>
              <Image
                source={{ uri: frontUri }}
                style={styles.thumbnail}
                resizeMode="cover"
                accessibilityLabel="ID front side thumbnail"
              />
              <Text style={styles.thumbnailLabel}>Front</Text>
            </View>

            <View style={styles.thumbnailItem}>
              <Image
                source={{ uri: backUri }}
                style={styles.thumbnail}
                resizeMode="cover"
                accessibilityLabel="ID back side thumbnail"
              />
              <Text style={styles.thumbnailLabel}>Back</Text>
            </View>

            <View style={styles.thumbnailItem}>
              <Image
                source={{ uri: selfieUri }}
                style={[styles.thumbnail, styles.thumbnailRound]}
                resizeMode="cover"
                accessibilityLabel="Selfie thumbnail"
              />
              <Text style={styles.thumbnailLabel}>Selfie</Text>
            </View>
          </View>

          {/* Legal name input (req 4.5) */}
          <Text style={styles.label}>Full Legal Name</Text>
          <TextInput
            style={styles.input}
            value={legalName}
            onChangeText={setLegalName}
            placeholder="e.g. Jane Marie Doe"
            placeholderTextColor={colours.textDisabled}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
            editable={!loading}
            accessibilityLabel="Full legal name input"
            accessibilityHint="Enter your name as it appears on your ID"
          />

          {/* Inline error (req 4.8) */}
          {error ? (
            <Text style={styles.errorText} accessibilityRole="alert">
              {error}
            </Text>
          ) : null}

          {/* Submit button — enabled only when all four inputs present (req 4.6) */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              (!canSubmit || loading) && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!canSubmit || loading}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Submit verification"
            accessibilityState={{ disabled: !canSubmit || loading }}
          >
            {loading ? (
              <ActivityIndicator color={colours.text} size="small" />
            ) : (
              <Text style={styles.submitButtonText}>Submit</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const THUMB_SIZE = 72;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colours.background,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[8],
    paddingBottom: spacing[10],
  },
  heading: {
    color: colours.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing[2],
  },
  subtitle: {
    color: colours.textSecondary,
    fontSize: typography.sizes.md,
    lineHeight: typography.sizes.md * 1.5,
    marginBottom: spacing[8],
  },
  // Thumbnails
  thumbnailRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing[5],
    marginBottom: spacing[8],
  },
  thumbnailItem: {
    alignItems: 'center',
    gap: spacing[1],
  },
  thumbnail: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colours.border,
    backgroundColor: colours.surface,
  },
  thumbnailRound: {
    borderRadius: THUMB_SIZE / 2,
    borderColor: colours.primary,
  },
  thumbnailLabel: {
    color: colours.textSecondary,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  // Input
  label: {
    color: colours.text,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing[2],
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: colours.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colours.border,
    color: colours.text,
    fontSize: typography.sizes.lg,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[4],
    marginBottom: spacing[4],
  },
  // Error
  errorText: {
    color: colours.error,
    fontSize: typography.sizes.sm,
    marginBottom: spacing[4],
    lineHeight: typography.sizes.sm * 1.5,
  },
  // Submit
  submitButton: {
    backgroundColor: colours.primary,
    borderRadius: 12,
    paddingVertical: spacing[4],
    alignItems: 'center',
    marginTop: spacing[4],
    ...shadows.glow,
  },
  submitButtonDisabled: {
    backgroundColor: colours.textDisabled,
    ...shadows.sm,
  },
  submitButtonText: {
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
});
