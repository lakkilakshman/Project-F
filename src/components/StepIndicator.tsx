import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colours } from '../theme';

interface StepIndicatorProps {
  total: number;
  current: number; // 1-indexed
}

export function StepIndicator({ total, current }: StepIndicatorProps) {
  return (
    <View style={styles.container}>
      {Array.from({ length: total }, (_, i) => {
        const step = i + 1;
        const isCompleted = step < current;
        const isCurrent = step === current;
        const isPending = step > current;

        return (
          <React.Fragment key={step}>
            <View
              style={[
                styles.dot,
                isCompleted && styles.dotCompleted,
                isCurrent && styles.dotCurrent,
                isPending && styles.dotPending,
              ]}
            />
            {step < total && (
              <View
                style={[
                  styles.line,
                  isCompleted ? styles.lineCompleted : styles.linePending,
                ]}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const DOT_SIZE = 10;
const CURRENT_DOT_SIZE = 14;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
  },
  dotCompleted: {
    backgroundColor: colours.primary,
  },
  dotCurrent: {
    width: CURRENT_DOT_SIZE,
    height: CURRENT_DOT_SIZE,
    borderRadius: CURRENT_DOT_SIZE / 2,
    backgroundColor: colours.primary,
    borderWidth: 2,
    borderColor: colours.primary,
    shadowColor: colours.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 4,
  },
  dotPending: {
    backgroundColor: colours.textDisabled,
  },
  line: {
    flex: 1,
    height: 2,
    minWidth: 16,
  },
  lineCompleted: {
    backgroundColor: colours.primary,
  },
  linePending: {
    backgroundColor: colours.textDisabled,
  },
});
