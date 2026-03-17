/**
 * RoleSelectionScreen
 *
 * Displays four role cards with multi-select. "Continue" is enabled only when
 * at least one role is selected. Shows an inline error if Continue is pressed
 * with no roles selected. On valid continue, persists roles via authStore and
 * navigates to VerificationIntro.
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../navigation/AuthStack';
import { useAuthStore } from '../../stores/authStore';
import { Role, VerificationStatus } from '../../types';
import { colours, typography, spacing, shadows } from '../../theme';

type RoleSelectionNavigationProp = StackNavigationProp<AuthStackParamList, 'RoleSelection'>;

interface Props {
  navigation: RoleSelectionNavigationProp;
}

interface RoleCard {
  role: Role;
  icon: string;
  title: string;
  description: string;
}

const ROLE_CARDS: RoleCard[] = [
  {
    role: Role.SENDER,
    icon: '📦',
    title: 'Send Parcel',
    description: 'Create delivery requests and track your parcels in real time.',
  },
  {
    role: Role.TRAVELLER,
    icon: '✈️',
    title: 'Travel & Earn',
    description: 'Carry parcels along your journey and earn money on the go.',
  },
  {
    role: Role.PICKUP_AGENT,
    icon: '🏪',
    title: 'Pickup Agent',
    description: 'Collect parcels from senders and hold them for travellers.',
  },
  {
    role: Role.DROP_AGENT,
    icon: '🚪',
    title: 'Drop Agent',
    description: 'Receive parcels from travellers and hand them to receivers.',
  },
];

export function RoleSelectionScreen({ navigation }: Props) {
  const [selectedRoles, setSelectedRoles] = useState<Set<Role>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const setUser = useAuthStore((s) => s.setUser);
  const setActiveRole = useAuthStore((s) => s.setActiveRole);
  const user = useAuthStore((s) => s.user);

  function toggleRole(role: Role) {
    setSelectedRoles((prev) => {
      const next = new Set(prev);
      if (next.has(role)) {
        next.delete(role);
      } else {
        next.add(role);
      }
      return next;
    });
    if (error) setError(null);
  }

  function handleContinue() {
    if (selectedRoles.size === 0) {
      setError('Please select at least one role');
      return;
    }

    const roles = Array.from(selectedRoles);
    const updatedUser = {
      id: user?.id ?? '',
      phoneNumber: user?.phoneNumber ?? '',
      legalName: user?.legalName,
      roles,
      activeRole: roles[0],
      verificationStatus: user?.verificationStatus ?? VerificationStatus.NOT_VERIFIED,
      fcmToken: user?.fcmToken,
      createdAt: user?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setUser(updatedUser);
    setActiveRole(roles[0]);
    // RootNavigator will automatically switch to AppStack since session is already set
  }

  const continueEnabled = selectedRoles.size > 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.title}>Choose your roles</Text>
        <Text style={styles.subtitle}>
          Select all that apply. You can add more roles later from your profile.
        </Text>

        {/* Role cards */}
        <View style={styles.cardsContainer}>
          {ROLE_CARDS.map(({ role, icon, title, description }) => {
            const selected = selectedRoles.has(role);
            return (
              <TouchableOpacity
                key={role}
                style={[styles.card, selected && styles.cardSelected]}
                onPress={() => toggleRole(role)}
                activeOpacity={0.8}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={title}
              >
                <View style={styles.cardLeft}>
                  <Text style={styles.cardIcon}>{icon}</Text>
                </View>
                <View style={styles.cardBody}>
                  <Text style={[styles.cardTitle, selected && styles.cardTitleSelected]}>
                    {title}
                  </Text>
                  <Text style={styles.cardDescription}>{description}</Text>
                </View>
                {/* Selection indicator */}
                <View style={[styles.checkCircle, selected && styles.checkCircleSelected]}>
                  {selected && <Text style={styles.checkMark}>✓</Text>}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Inline error */}
        {error ? (
          <Text style={styles.errorText} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}

        {/* Continue button */}
        <TouchableOpacity
          style={[styles.continueButton, !continueEnabled && styles.continueButtonDisabled]}
          onPress={handleContinue}
          disabled={false} // always pressable so we can show the error
          activeOpacity={continueEnabled ? 0.8 : 1}
          accessibilityRole="button"
          accessibilityLabel="Continue"
          accessibilityState={{ disabled: !continueEnabled }}
        >
          <Text
            style={[styles.continueText, !continueEnabled && styles.continueTextDisabled]}
          >
            Continue
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colours.background,
  },
  scrollContent: {
    paddingHorizontal: spacing[6],
    paddingTop: spacing[12],
    paddingBottom: spacing[8],
  },
  title: {
    color: colours.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing[2],
  },
  subtitle: {
    color: colours.textSecondary,
    fontSize: typography.sizes.md,
    lineHeight: typography.sizes.md * typography.lineHeights.normal,
    marginBottom: spacing[8],
  },
  cardsContainer: {
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colours.surface,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colours.border,
    padding: spacing[4],
    ...shadows.sm,
  },
  cardSelected: {
    borderColor: colours.primary,
    backgroundColor: 'rgba(255, 107, 0, 0.08)',
    ...shadows.glow,
  },
  cardLeft: {
    marginRight: spacing[3],
  },
  cardIcon: {
    fontSize: 28,
  },
  cardBody: {
    flex: 1,
  },
  cardTitle: {
    color: colours.text,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing[1],
  },
  cardTitleSelected: {
    color: colours.primary,
  },
  cardDescription: {
    color: colours.textSecondary,
    fontSize: typography.sizes.sm,
    lineHeight: typography.sizes.sm * typography.lineHeights.normal,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colours.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing[3],
  },
  checkCircleSelected: {
    borderColor: colours.primary,
    backgroundColor: colours.primary,
  },
  checkMark: {
    color: colours.text,
    fontSize: 12,
    fontWeight: typography.weights.bold,
  },
  errorText: {
    color: colours.error,
    fontSize: typography.sizes.sm,
    marginBottom: spacing[3],
    textAlign: 'center',
  },
  continueButton: {
    backgroundColor: colours.primary,
    borderRadius: 12,
    paddingVertical: spacing[4],
    alignItems: 'center',
    marginTop: spacing[2],
    ...shadows.md,
  },
  continueButtonDisabled: {
    backgroundColor: colours.surfaceElevated,
    ...shadows.sm,
  },
  continueText: {
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  continueTextDisabled: {
    color: colours.textDisabled,
  },
});
