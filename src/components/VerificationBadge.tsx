import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colours, typography, spacing } from '../theme';
import { VerificationStatus } from '../types';

interface VerificationBadgeProps {
  status: VerificationStatus;
}

const badgeConfig: Record<VerificationStatus, { bg: string; text: string; label: string }> = {
  [VerificationStatus.NOT_VERIFIED]: {
    bg: colours.textDisabled,
    text: colours.textSecondary,
    label: 'Not Verified',
  },
  [VerificationStatus.PENDING]: {
    bg: '#78350F',
    text: colours.warning,
    label: 'Pending',
  },
  [VerificationStatus.VERIFIED]: {
    bg: '#14532D',
    text: colours.success,
    label: 'Verified',
  },
  [VerificationStatus.REJECTED]: {
    bg: '#7F1D1D',
    text: colours.error,
    label: 'Rejected',
  },
};

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({ status }) => {
  const config = badgeConfig[status];

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.label, { color: config.text }]}>{config.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
  },
  label: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
});
