import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuthStore } from '../../stores/authStore';
import { VerificationStatus } from '../../types';
import { colours, typography, spacing } from '../../theme';

interface GateConfig {
  icon: string;
  title: string;
  message: string;
  buttonLabel?: string;
}

function getGateConfig(status: VerificationStatus): GateConfig {
  switch (status) {
    case VerificationStatus.NOT_VERIFIED:
      return {
        icon: '🔒',
        title: 'Verification Required',
        message:
          'You need to complete identity verification before you can create or accept parcels. This helps keep the Foxigo community safe.',
        buttonLabel: 'Start Verification',
      };
    case VerificationStatus.PENDING:
      return {
        icon: '⏳',
        title: 'Verification Pending',
        message:
          "Your documents are currently under review. This typically takes 24-48 hours. You'll be notified once your verification is complete.",
      };
    case VerificationStatus.REJECTED:
      return {
        icon: '❌',
        title: 'Verification Rejected',
        message:
          'Your verification was not approved. Please re-upload your documents to try again.',
        buttonLabel: 'Re-upload Documents',
      };
    default:
      return {
        icon: '🔒',
        title: 'Access Restricted',
        message: 'You do not have access to this feature.',
      };
  }
}

export function VerificationGateScreen() {
  const verificationStatus = useAuthStore((s) => s.verificationStatus);
  const config = getGateConfig(verificationStatus);

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{config.icon}</Text>
      <Text style={styles.title}>{config.title}</Text>
      <Text style={styles.message}>{config.message}</Text>
      {config.buttonLabel && (
        <TouchableOpacity style={styles.button} activeOpacity={0.8}>
          <Text style={styles.buttonText}>{config.buttonLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colours.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[8],
  },
  icon: {
    fontSize: 56,
    marginBottom: spacing[6],
  },
  title: {
    color: colours.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginBottom: spacing[4],
  },
  message: {
    color: colours.textSecondary,
    fontSize: typography.sizes.md,
    textAlign: 'center',
    lineHeight: typography.sizes.md * typography.lineHeights.relaxed,
    marginBottom: spacing[8],
  },
  button: {
    backgroundColor: colours.primary,
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[8],
    borderRadius: 12,
  },
  buttonText: {
    color: colours.text,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
});
