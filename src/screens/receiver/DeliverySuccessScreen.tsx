/**
 * DeliverySuccessScreen
 *
 * Shown after a receiver confirms delivery. Allows rating the traveller (1–5 stars)
 * and navigates back to the root on submit or skip.
 *
 * Requirements: 12.7, 12.8
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useAuthStore } from '../../stores/authStore';
import { submitRating } from '../../services/RatingService';
import { colours, typography, spacing, shadows } from '../../theme';

type DeliverySuccessRouteParams = {
  DeliverySuccess: { parcelId: string; travellerId?: string };
};

export function DeliverySuccessScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<DeliverySuccessRouteParams, 'DeliverySuccess'>>();
  const { parcelId, travellerId } = route.params;

  const user = useAuthStore((s) => s.user);

  const [rating, setRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function goToRoot() {
    navigation.reset({ index: 0, routes: [{ name: 'SenderDashboard' }] });
  }

  async function handleSubmit() {
    if (rating === 0 || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitRating(parcelId, travellerId ?? '', user?.id ?? '', rating);
      goToRoot();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit rating.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Success illustration */}
        <Text style={styles.emoji}>✅</Text>
        <Text style={styles.heading}>Delivery Confirmed!</Text>
        <Text style={styles.subtitle}>Your parcel has been delivered successfully.</Text>

        {/* Star rating */}
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((n) => (
            <TouchableOpacity
              key={n}
              testID={`star-${n}`}
              onPress={() => setRating(n)}
              accessibilityRole="button"
              accessibilityLabel={`Rate ${n} star${n > 1 ? 's' : ''}`}
              style={styles.starButton}
            >
              <Text style={[styles.star, n <= rating && styles.starFilled]}>
                {n <= rating ? '⭐' : '☆'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Error */}
        {error && (
          <Text testID="rating-error" style={styles.errorText}>
            {error}
          </Text>
        )}

        {/* Submit button */}
        <TouchableOpacity
          testID="submit-rating-button"
          style={[styles.submitButton, (rating === 0 || submitting) && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={rating === 0 || submitting}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Submit Rating"
          accessibilityState={{ disabled: rating === 0 || submitting }}
        >
          {submitting ? (
            <ActivityIndicator color={colours.text} size="small" />
          ) : (
            <Text style={[styles.submitText, (rating === 0 || submitting) && styles.submitTextDisabled]}>
              Submit Rating
            </Text>
          )}
        </TouchableOpacity>

        {/* Skip link */}
        <TouchableOpacity onPress={goToRoot} accessibilityRole="button" accessibilityLabel="Skip rating">
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colours.background,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[8],
    gap: spacing[5],
  },
  emoji: {
    fontSize: 72,
  },
  heading: {
    color: colours.text,
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  subtitle: {
    color: colours.textSecondary,
    fontSize: typography.sizes.md,
    textAlign: 'center',
    lineHeight: typography.sizes.md * typography.lineHeights.relaxed,
  },
  starsRow: {
    flexDirection: 'row',
    gap: spacing[2],
    marginVertical: spacing[2],
  },
  starButton: {
    padding: spacing[2],
  },
  star: {
    fontSize: 36,
    color: colours.textSecondary,
  },
  starFilled: {
    color: colours.primary,
  },
  submitButton: {
    backgroundColor: colours.primary,
    borderRadius: 12,
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[8],
    alignItems: 'center',
    width: '100%',
    ...shadows.md,
  },
  submitButtonDisabled: {
    backgroundColor: colours.surfaceElevated,
    ...shadows.sm,
  },
  submitText: {
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  submitTextDisabled: {
    color: colours.textDisabled,
  },
  errorText: {
    color: colours.error,
    fontSize: typography.sizes.sm,
    textAlign: 'center',
  },
  skipText: {
    color: colours.textSecondary,
    fontSize: typography.sizes.md,
    textDecorationLine: 'underline',
    marginTop: spacing[1],
  },
});
