import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Role } from '../types';
import { useAuthStore } from '../stores/authStore';
import { colours, spacing, typography } from '../theme';

const ROLE_LABELS: Record<Role, string> = {
  [Role.SENDER]: 'Sender',
  [Role.TRAVELLER]: 'Traveller',
  [Role.PICKUP_AGENT]: 'Pickup Agent',
  [Role.DROP_AGENT]: 'Drop Agent',
  [Role.RECEIVER]: 'Receiver',
};

export function RoleSwitcher() {
  const roles = useAuthStore((s) => s.user?.roles ?? []);
  const activeRole = useAuthStore((s) => s.activeRole);
  const setActiveRole = useAuthStore((s) => s.setActiveRole);

  if (roles.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {roles.map((role) => {
          const isActive = role === activeRole;
          return (
            <TouchableOpacity
              key={role}
              style={[styles.pill, isActive && styles.pillActive]}
              onPress={() => setActiveRole(role)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={ROLE_LABELS[role]}
            >
              <Text style={[styles.label, isActive && styles.labelActive]}>
                {ROLE_LABELS[role]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
  },
  container: {
    paddingHorizontal: spacing[4],
    gap: spacing[2],
  },
  pill: {
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colours.border,
    backgroundColor: colours.surface,
  },
  pillActive: {
    backgroundColor: colours.primary,
    borderColor: colours.primary,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colours.textSecondary,
  },
  labelActive: {
    color: colours.text,
  },
});
