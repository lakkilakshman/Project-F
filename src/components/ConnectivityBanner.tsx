import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useConnectivity } from '../hooks/useConnectivity';
import { colours, typography, spacing } from '../theme';

export function ConnectivityBanner(): React.ReactElement | null {
  const { isConnected } = useConnectivity();

  if (isConnected) {
    return null;
  }

  return (
    <View style={styles.banner}>
      <Text style={styles.text}>No internet connection</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    backgroundColor: colours.error,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    alignItems: 'center',
  },
  text: {
    color: colours.text,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
});
