import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { colours, typography, spacing } from '../../theme';

export function AvailableParcelsScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Available Parcels</Text>
        <Text style={styles.subtitle}>Coming soon...</Text>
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
    padding: spacing[4],
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colours.text,
    marginBottom: spacing[2],
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colours.textSecondary,
  },
});
