import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colours, spacing } from '../theme';

interface SkeletonCardProps {
  height?: number;
}

export function SkeletonCard({ height = 100 }: SkeletonCardProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View style={[styles.card, { height, opacity }]}>
      <View style={styles.titleLine} />
      <View style={styles.subtitleLine} />
      <View style={styles.body} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colours.surface,
    borderRadius: 12,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colours.surfaceElevated,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  titleLine: {
    height: 14,
    width: '60%',
    backgroundColor: colours.surfaceElevated,
    borderRadius: 6,
  },
  subtitleLine: {
    height: 10,
    width: '40%',
    backgroundColor: colours.surfaceElevated,
    borderRadius: 6,
  },
  body: {
    flex: 1,
    marginTop: spacing[2],
    backgroundColor: colours.surfaceElevated,
    borderRadius: 6,
  },
});
