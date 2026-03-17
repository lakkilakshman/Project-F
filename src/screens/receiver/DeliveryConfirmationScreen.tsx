/**
 * DeliveryConfirmationScreen
 *
 * Allows a receiver to confirm delivery by entering the correct OTP.
 * On success, navigates to the DeliverySuccess screen.
 *
 * Requirements: 12.3, 12.4, 12.5, 12.6
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { OTPInput } from '../../components/OTPInput';
import { ParcelService } from '../../services/ParcelService';
import { Parcel, ParcelStatus } from '../../types';
import { colours, typography, spacing, shadows } from '../../theme';

type DeliveryConfirmationRouteParams = {
  DeliveryConfirmation: { parcelId: string };
};

export function DeliveryConfirmationScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<DeliveryConfirmationRouteParams, 'DeliveryConfirmation'>>();
  const { parcelId } = route.params;

  const [loading, setLoading] = useState(true);
  const [parcel, setParcel] = useState<Parcel | null>(null);
  const [otp, setOtp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [otpError, setOtpError] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const fetched = await ParcelService.getParcel(parcelId);
        if (!cancelled) setParcel(fetched);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [parcelId]);

  const otpDigits = otp.replace(/\s/g, '');
  const canSubmit = otpDigits.length === 4;

  async function handleConfirm() {
    if (!canSubmit) return;
    setSubmitting(true);
    setOtpError(false);
    setSubmitError(null);
    try {
      await ParcelService.updateStatus(parcelId, ParcelStatus.DELIVERED, { otp } as any);
      navigation.navigate('DeliverySuccess', { parcelId, travellerId: parcel?.travellerId });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      if (message.includes('OTP')) {
        setOtpError(true);
      } else {
        setSubmitError(message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <ActivityIndicator color={colours.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Go back">
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Confirm Delivery</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Parcel Summary</Text>
          <InfoRow label="Category" value={parcel?.category ?? '—'} />
          <InfoRow label="Route" value={parcel ? `${parcel.originCity} → ${parcel.destinationCity}` : '—'} />
          <InfoRow label="Offered Price" value={parcel ? `$${parcel.offeredPrice.toFixed(2)}` : '—'} />
          <InfoRow label="Status" value={parcel?.status ?? '—'} />
        </View>

        {(parcel?.pickupAgentId || parcel?.dropAgentId) && (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Assigned Agents</Text>
            {parcel?.pickupAgentId && <InfoRow label="Pickup Agent" value={parcel.pickupAgentId} />}
            {parcel?.dropAgentId && <InfoRow label="Drop Agent" value={parcel.dropAgentId} />}
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Enter OTP</Text>
          <View testID="otp-input-container">
            <OTPInput value={otp} onChange={setOtp} error={otpError} />
          </View>
          {otpError && <Text testID="otp-error" style={styles.errorText}>Invalid OTP. Please try again.</Text>}
        </View>

        {submitError && <Text testID="submit-error" style={styles.errorText}>{submitError}</Text>}

        <TouchableOpacity
          testID="confirm-button"
          style={[styles.confirmButton, (!canSubmit || submitting) && styles.confirmButtonDisabled]}
          onPress={handleConfirm}
          disabled={!canSubmit || submitting}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Confirm Delivery"
          accessibilityState={{ disabled: !canSubmit || submitting }}
        >
          {submitting ? (
            <ActivityIndicator color={colours.text} size="small" />
          ) : (
            <Text style={[styles.confirmText, (!canSubmit || submitting) && styles.confirmTextDisabled]}>
              Confirm Delivery
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colours.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colours.border,
  },
  backButton: { padding: spacing[2] },
  backArrow: { color: colours.text, fontSize: typography.sizes.xl },
  headerTitle: { flex: 1, textAlign: 'center', color: colours.text, fontSize: typography.sizes.lg, fontWeight: typography.weights.semibold },
  headerSpacer: { width: 36 },
  scrollContent: { paddingHorizontal: spacing[6], paddingTop: spacing[6], paddingBottom: spacing[8], gap: spacing[4] },
  card: { backgroundColor: colours.surface, borderRadius: 12, padding: spacing[4], gap: spacing[3], ...shadows.sm },
  sectionLabel: { color: colours.textSecondary, fontSize: typography.sizes.sm, fontWeight: typography.weights.semibold, textTransform: 'uppercase', letterSpacing: 0.8 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: { color: colours.textSecondary, fontSize: typography.sizes.md },
  infoValue: { color: colours.text, fontSize: typography.sizes.md, fontWeight: typography.weights.medium, flexShrink: 1, textAlign: 'right', marginLeft: spacing[4] },
  errorText: { color: colours.error, fontSize: typography.sizes.sm, marginTop: spacing[1] },
  confirmButton: { backgroundColor: colours.primary, borderRadius: 12, paddingVertical: spacing[4], alignItems: 'center', marginTop: spacing[2], ...shadows.md },
  confirmButtonDisabled: { backgroundColor: colours.surfaceElevated, ...shadows.sm },
  confirmText: { color: colours.text, fontSize: typography.sizes.lg, fontWeight: typography.weights.semibold },
  confirmTextDisabled: { color: colours.textDisabled },
});
