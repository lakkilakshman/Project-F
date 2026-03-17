/**
 * TaskDetailScreen
 *
 * Allows an agent to complete a task by entering the correct OTP and
 * uploading a handover photo. On success, updates the parcel status and
 * navigates back.
 *
 * Requirements: 11.6, 11.7, 11.8, 11.9
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { OTPInput } from '../../components/OTPInput';
import { AgentService } from '../../services/AgentService';
import { ParcelService } from '../../services/ParcelService';
import { ParcelStatus, Task, Parcel } from '../../types';
import { colours, typography, spacing, shadows } from '../../theme';

type TaskDetailRouteParams = {
  TaskDetail: { taskId: string; parcelId: string };
};

const nextStatusMap: Record<'PICKUP' | 'DROP', ParcelStatus> = {
  PICKUP: ParcelStatus.AT_PICKUP_AGENT,
  DROP: ParcelStatus.AT_DROP_AGENT,
};

export function TaskDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<TaskDetailRouteParams, 'TaskDetail'>>();
  const { taskId, parcelId } = route.params;

  const [loading, setLoading] = useState(true);
  const [task, setTask] = useState<Task | null>(null);
  const [parcel, setParcel] = useState<Parcel | null>(null);

  const [otp, setOtp] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [otpError, setOtpError] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [tasks, fetchedParcel] = await Promise.all([
          AgentService.getAssignedTasks(''),
          ParcelService.getParcel(parcelId),
        ]);
        if (cancelled) return;
        const found = tasks.find(t => t.id === taskId) ?? null;
        setTask(found);
        setParcel(fetchedParcel);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [taskId, parcelId]);

  async function handlePickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.85,
    });
    if (!result.canceled && result.assets?.length) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  const canSubmit = otp.trim().replace(/\s/g, '').length === 4 && !!photoUri;

  async function handleHandover() {
    if (!canSubmit) return;
    setSubmitting(true);
    setOtpError(false);
    setSubmitError(null);

    try {
      await AgentService.completeTask(taskId, otp, photoUri!);
      const type = task?.type ?? 'PICKUP';
      const nextStatus = nextStatusMap[type];
      await ParcelService.updateStatus(parcelId, nextStatus);
      navigation.goBack();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      if (message === 'Invalid OTP') {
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Task Detail</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Parcel Info */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Parcel Info</Text>
          <InfoRow label="Parcel ID" value={parcelId} />
          <InfoRow label="Task Type" value={task?.type ?? '—'} />
          <InfoRow label="Status" value={task?.status ?? '—'} />
        </View>

        {/* OTP Section */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Enter OTP</Text>
          <View testID="otp-input-container">
            <OTPInput value={otp} onChange={setOtp} error={otpError} />
          </View>
          {otpError && (
            <Text testID="otp-error" style={styles.errorText}>
              Invalid OTP. Please try again.
            </Text>
          )}
        </View>

        {/* Photo Upload Section */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Handover Photo</Text>
          <TouchableOpacity
            testID="photo-upload-button"
            style={[styles.uploadBox, photoUri ? styles.uploadBoxFilled : null]}
            onPress={handlePickPhoto}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={photoUri ? 'Change photo' : 'Upload photo'}
          >
            {photoUri ? (
              <>
                <Image
                  testID="photo-preview"
                  source={{ uri: photoUri }}
                  style={styles.thumbnail}
                  resizeMode="cover"
                />
                <View style={styles.retapOverlay}>
                  <Text style={styles.retapText}>Tap to change</Text>
                </View>
              </>
            ) : (
              <View style={styles.placeholder}>
                <Text style={styles.placeholderIcon}>📷</Text>
                <Text style={styles.placeholderText}>Upload Photo</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Submit Error */}
        {submitError && (
          <Text testID="submit-error" style={styles.errorText}>
            {submitError}
          </Text>
        )}

        {/* Handover Button */}
        <TouchableOpacity
          testID="handover-button"
          style={[styles.handoverButton, (!canSubmit || submitting) && styles.handoverButtonDisabled]}
          onPress={handleHandover}
          disabled={!canSubmit || submitting}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Mark Handed Over"
          accessibilityState={{ disabled: !canSubmit || submitting }}
        >
          {submitting ? (
            <ActivityIndicator color={colours.text} size="small" />
          ) : (
            <Text style={[styles.handoverText, (!canSubmit || submitting) && styles.handoverTextDisabled]}>
              Mark Handed Over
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
  safe: {
    flex: 1,
    backgroundColor: colours.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: colours.border,
  },
  backButton: {
    padding: spacing[2],
  },
  backArrow: {
    color: colours.text,
    fontSize: typography.sizes.xl,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  headerSpacer: {
    width: 36,
  },
  scrollContent: {
    paddingHorizontal: spacing[6],
    paddingTop: spacing[6],
    paddingBottom: spacing[8],
    gap: spacing[4],
  },
  card: {
    backgroundColor: colours.surface,
    borderRadius: 12,
    padding: spacing[4],
    gap: spacing[3],
    ...shadows.sm,
  },
  sectionLabel: {
    color: colours.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    color: colours.textSecondary,
    fontSize: typography.sizes.md,
  },
  infoValue: {
    color: colours.text,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: spacing[4],
  },
  uploadBox: {
    height: 180,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colours.border,
    borderStyle: 'dashed',
    backgroundColor: colours.surfaceElevated,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadBoxFilled: {
    borderStyle: 'solid',
    borderColor: colours.primary,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  retapOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingVertical: spacing[2],
    alignItems: 'center',
  },
  retapText: {
    color: colours.text,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  placeholder: {
    alignItems: 'center',
    gap: spacing[2],
  },
  placeholderIcon: {
    fontSize: 36,
  },
  placeholderText: {
    color: colours.textSecondary,
    fontSize: typography.sizes.sm,
  },
  errorText: {
    color: colours.error,
    fontSize: typography.sizes.sm,
    marginTop: spacing[1],
  },
  handoverButton: {
    backgroundColor: colours.primary,
    borderRadius: 12,
    paddingVertical: spacing[4],
    alignItems: 'center',
    marginTop: spacing[2],
    ...shadows.md,
  },
  handoverButtonDisabled: {
    backgroundColor: colours.surfaceElevated,
    ...shadows.sm,
  },
  handoverText: {
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  handoverTextDisabled: {
    color: colours.textDisabled,
  },
});
