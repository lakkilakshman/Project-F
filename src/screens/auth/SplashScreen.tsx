/**
 * SplashScreen
 *
 * Displays the Foxigo brand (fox logo, wordmark, tagline) on launch.
 * - While determining session state: shows only branding (no button)
 * - If no session found: shows "Continue" button → navigates to PhoneAuth
 * - If valid session found: RootNavigator auto-switches to AppStack
 *
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5
 */
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { FoxLogo } from '../../components/FoxLogo';
import { useAuthStore } from '../../stores/authStore';
import { colours, typography, spacing } from '../../theme';
import type { AuthStackParamList } from '../../navigation/AuthStack';

type SplashNavProp = StackNavigationProp<AuthStackParamList, 'Splash'>;

export function SplashScreen() {
  const navigation = useNavigation<SplashNavProp>();
  const user = useAuthStore((state) => state.user);
  const session = useAuthStore((state) => state.session);

  // Track whether the session check has completed
  const [sessionChecked, setSessionChecked] = useState(false);

  useEffect(() => {
    // The store is synchronous (Zustand); reading it on mount is the "check".
    // Mark the check as done after the first render so the UI can react.
    setSessionChecked(true);
  }, []);

  // If a valid session exists, RootNavigator will automatically swap to AppStack.
  // We don't need to navigate manually — just let the store drive it.
  const hasSession = Boolean(user && session);

  const showContinue = sessionChecked && !hasSession;

  return (
    <View style={styles.container}>
      <View style={styles.brandContainer}>
        <FoxLogo size={100} color={colours.primary} />
        <Text style={styles.wordmark}>Foxigo</Text>
        <Text style={styles.tagline}>Peer-to-Peer Parcel Coordination</Text>
      </View>

      {showContinue && (
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('PhoneAuth')}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Continue</Text>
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
    paddingHorizontal: spacing[6],
  },
  brandContainer: {
    alignItems: 'center',
    gap: spacing[4],
  },
  wordmark: {
    color: colours.text,
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.bold,
    letterSpacing: 1,
  },
  tagline: {
    color: colours.textSecondary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.regular,
    textAlign: 'center',
  },
  button: {
    position: 'absolute',
    bottom: spacing[12],
    left: spacing[6],
    right: spacing[6],
    backgroundColor: colours.primary,
    borderRadius: 12,
    paddingVertical: spacing[4],
    alignItems: 'center',
  },
  buttonText: {
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
});
