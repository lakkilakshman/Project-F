import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ParcelStatus } from '../types';
import { colours, typography, spacing } from '../theme';

const LIFECYCLE: ParcelStatus[] = [
  ParcelStatus.CREATED,
  ParcelStatus.AT_PICKUP_AGENT,
  ParcelStatus.WITH_TRAVELLER,
  ParcelStatus.AT_DROP_AGENT,
  ParcelStatus.DELIVERED,
];

const LABELS: Record<ParcelStatus, string> = {
  [ParcelStatus.CREATED]: 'Created',
  [ParcelStatus.AT_PICKUP_AGENT]: 'At Pickup Agent',
  [ParcelStatus.WITH_TRAVELLER]: 'With Traveller',
  [ParcelStatus.AT_DROP_AGENT]: 'At Drop Agent',
  [ParcelStatus.DELIVERED]: 'Delivered',
};

interface StatusTimelineProps {
  currentStatus: ParcelStatus;
}

export function StatusTimeline({ currentStatus }: StatusTimelineProps) {
  const currentIndex = LIFECYCLE.indexOf(currentStatus);

  return (
    <View style={styles.container}>
      {LIFECYCLE.map((status, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isPending = index > currentIndex;
        const isLast = index === LIFECYCLE.length - 1;

        return (
          <View key={status} style={styles.step}>
            {/* Dot + connector column */}
            <View style={styles.indicatorColumn}>
              <View
                style={[
                  styles.dot,
                  isCompleted && styles.dotCompleted,
                  isCurrent && styles.dotCurrent,
                  isPending && styles.dotPending,
                ]}
              />
              {!isLast && (
                <View
                  style={[
                    styles.line,
                    isCompleted ? styles.lineCompleted : styles.linePending,
                  ]}
                />
              )}
            </View>

            {/* Label */}
            <Text
              style={[
                styles.label,
                isCompleted && styles.labelCompleted,
                isCurrent && styles.labelCurrent,
                isPending && styles.labelPending,
              ]}
            >
              {LABELS[status]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const DOT_SIZE = 12;
const LINE_WIDTH = 2;

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing[2],
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    minHeight: 40,
  },
  indicatorColumn: {
    alignItems: 'center',
    width: DOT_SIZE + spacing[4],
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    marginTop: 2,
  },
  dotCompleted: {
    backgroundColor: colours.text,
  },
  dotCurrent: {
    backgroundColor: colours.primary,
    width: DOT_SIZE + 4,
    height: DOT_SIZE + 4,
    borderRadius: (DOT_SIZE + 4) / 2,
    marginTop: 0,
  },
  dotPending: {
    backgroundColor: colours.textDisabled,
  },
  line: {
    width: LINE_WIDTH,
    flex: 1,
    minHeight: 24,
    marginTop: 2,
  },
  lineCompleted: {
    backgroundColor: colours.text,
  },
  linePending: {
    backgroundColor: colours.textDisabled,
  },
  label: {
    fontSize: typography.sizes.md,
    marginLeft: spacing[2],
    marginBottom: spacing[3],
  },
  labelCompleted: {
    color: colours.text,
    fontWeight: typography.weights.regular,
    opacity: 1,
  },
  labelCurrent: {
    color: colours.primary,
    fontWeight: typography.weights.bold,
  },
  labelPending: {
    color: colours.textSecondary,
    opacity: 0.5,
  },
});
