import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colours, typography, spacing } from '../theme';

interface EmptyStateProps {
  icon: string;
  title: string;
  message: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, message }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[8],
    backgroundColor: colours.background,
  },
  icon: {
    fontSize: 64,
    marginBottom: spacing[4],
    textAlign: 'center',
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colours.text,
    textAlign: 'center',
    marginBottom: spacing[2],
  },
  message: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.regular,
    color: colours.textSecondary,
    textAlign: 'center',
    lineHeight: typography.sizes.md * typography.lineHeights.relaxed,
  },
});
