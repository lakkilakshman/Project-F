/**
 * ProfileScreen
 *
 * Displays user info, role management, settings links, and account deletion.
 *
 * Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6, 13.7
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Modal,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../stores/authStore';
import { VerificationBadge } from '../../components/VerificationBadge';
import { ConfirmModal } from '../../components/ConfirmModal';
import { deleteAccount } from '../../services/AccountService';
import { colours, typography, spacing, shadows } from '../../theme';
import { Role } from '../../types';

const ALL_ROLES = Object.values(Role);

const ROLE_LABELS: Record<Role, string> = {
  [Role.SENDER]: 'Sender',
  [Role.RECEIVER]: 'Receiver',
  [Role.TRAVELLER]: 'Traveller',
  [Role.PICKUP_AGENT]: 'Pickup Agent',
  [Role.DROP_AGENT]: 'Drop Agent',
};

export function ProfileScreen() {
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  const verificationStatus = useAuthStore((s) => s.verificationStatus);
  const clearSession = useAuthStore((s) => s.clearSession);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showRolePicker, setShowRolePicker] = useState(false);

  const currentRoles: Role[] = user?.roles ?? [];
  const availableRoles = ALL_ROLES.filter((r) => !currentRoles.includes(r));

  const handleRemoveRole = (role: Role) => {
    if (!user) return;
    useAuthStore.setState((state) => ({
      user: state.user
        ? { ...state.user, roles: state.user.roles.filter((r) => r !== role) }
        : state.user,
    }));
  };

  const handleAddRole = (role: Role) => {
    if (!user) return;
    useAuthStore.setState((state) => ({
      user: state.user
        ? { ...state.user, roles: [...state.user.roles, role] }
        : state.user,
    }));
    setShowRolePicker(false);
  };

  const handleConfirmDelete = async () => {
    if (!user) return;
    await deleteAccount(user.id);
    clearSession();
    navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Go back">
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.name}>{user?.legalName ?? 'Unknown'}</Text>
          <Text style={styles.phone}>{user?.phoneNumber}</Text>
          <View style={styles.badgeRow}>
            <VerificationBadge status={verificationStatus} />
          </View>
        </View>

        <View style={[styles.card, styles.sectionCard]}>
          <Text style={styles.sectionTitle}>Roles</Text>
          <View style={styles.chipsRow}>
            {currentRoles.map((role) => (
              <View key={role} style={styles.chip}>
                <Text style={styles.chipLabel}>{ROLE_LABELS[role]}</Text>
                <TouchableOpacity onPress={() => handleRemoveRole(role)} accessibilityRole="button" accessibilityLabel={`Remove ${ROLE_LABELS[role]}`} style={styles.chipRemove}>
                  <Text style={styles.chipRemoveIcon}>×</Text>
                </TouchableOpacity>
              </View>
            ))}
            {availableRoles.length > 0 && (
              <TouchableOpacity style={styles.addRoleButton} onPress={() => setShowRolePicker(true)} accessibilityRole="button" accessibilityLabel="Add Role">
                <Text style={styles.addRoleLabel}>+ Add Role</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={[styles.card, styles.sectionCard]}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <TouchableOpacity style={styles.settingsItem} testID="privacy-policy-link" onPress={() => navigation.navigate('PrivacyPolicy')} accessibilityRole="button">
            <Text style={styles.settingsItemText}>Privacy Policy</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.settingsItem} testID="terms-link" onPress={() => navigation.navigate('Terms')} accessibilityRole="button">
            <Text style={styles.settingsItemText}>Terms of Service</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.settingsItem} testID="contact-support-link" onPress={() => navigation.navigate('ContactSupport')} accessibilityRole="button">
            <Text style={styles.settingsItemText}>Contact Support</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.deleteButton} testID="delete-account-button" onPress={() => setShowDeleteModal(true)} accessibilityRole="button" accessibilityLabel="Delete Account">
          <Text style={styles.deleteButtonText}>Delete Account</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showRolePicker} transparent animationType="slide" onRequestClose={() => setShowRolePicker(false)}>
        <View style={styles.pickerBackdrop}>
          <View style={styles.pickerSheet}>
            <Text style={styles.pickerTitle}>Add Role</Text>
            <FlatList
              data={availableRoles}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.pickerItem} onPress={() => handleAddRole(item)} accessibilityRole="button" accessibilityLabel={`Add ${ROLE_LABELS[item]}`}>
                  <Text style={styles.pickerItemText}>{ROLE_LABELS[item]}</Text>
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <View style={styles.divider} />}
            />
            <TouchableOpacity style={styles.pickerCancel} onPress={() => setShowRolePicker(false)} accessibilityRole="button">
              <Text style={styles.pickerCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View testID="delete-confirm-modal">
        <ConfirmModal
          visible={showDeleteModal}
          title="Delete Account"
          body="This action is permanent and cannot be undone. Are you sure?"
          confirmLabel="Delete"
          cancelLabel="Cancel"
          onCancel={() => setShowDeleteModal(false)}
          onConfirm={handleConfirmDelete}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colours.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing[4], paddingVertical: spacing[3], borderBottomWidth: 1, borderBottomColor: colours.border },
  backButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  backIcon: { fontSize: typography.sizes.xl, color: colours.text },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: typography.sizes.lg, fontWeight: typography.weights.semibold, color: colours.text },
  headerSpacer: { width: 36 },
  scroll: { flex: 1 },
  content: { padding: spacing[4], paddingBottom: spacing[10], gap: spacing[4] },
  section: { alignItems: 'center', paddingVertical: spacing[6], gap: spacing[2] },
  name: { fontSize: typography.sizes['2xl'], fontWeight: typography.weights.bold, color: colours.text },
  phone: { fontSize: typography.sizes.md, color: colours.textSecondary },
  badgeRow: { marginTop: spacing[1] },
  card: { backgroundColor: colours.surface, borderRadius: 16, borderWidth: 1, borderColor: colours.border, ...shadows.sm },
  sectionCard: { padding: spacing[4] },
  sectionTitle: { fontSize: typography.sizes.sm, fontWeight: typography.weights.semibold, color: colours.textSecondary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: spacing[3] },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  chip: { flexDirection: 'row', alignItems: 'center', backgroundColor: colours.surfaceElevated, borderRadius: 999, paddingHorizontal: spacing[3], paddingVertical: spacing[1], borderWidth: 1, borderColor: colours.border, gap: spacing[1] },
  chipLabel: { fontSize: typography.sizes.sm, fontWeight: typography.weights.medium, color: colours.text },
  chipRemove: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  chipRemoveIcon: { fontSize: typography.sizes.lg, color: colours.textSecondary, lineHeight: 20 },
  addRoleButton: { borderRadius: 999, paddingHorizontal: spacing[3], paddingVertical: spacing[1], borderWidth: 1, borderColor: colours.primary, borderStyle: 'dashed' },
  addRoleLabel: { fontSize: typography.sizes.sm, fontWeight: typography.weights.medium, color: colours.primary },
  settingsItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing[3] },
  settingsItemText: { fontSize: typography.sizes.md, fontWeight: typography.weights.regular, color: colours.text },
  chevron: { fontSize: typography.sizes.xl, color: colours.textSecondary },
  divider: { height: 1, backgroundColor: colours.border },
  deleteButton: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colours.error, borderRadius: 12, paddingVertical: spacing[4], alignItems: 'center', marginTop: spacing[2] },
  deleteButtonText: { fontSize: typography.sizes.md, fontWeight: typography.weights.semibold, color: colours.error },
  pickerBackdrop: { flex: 1, backgroundColor: colours.overlay, justifyContent: 'flex-end' },
  pickerSheet: { backgroundColor: colours.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: spacing[4], paddingBottom: spacing[8], borderWidth: 1, borderColor: colours.border, ...shadows.lg },
  pickerTitle: { fontSize: typography.sizes.lg, fontWeight: typography.weights.semibold, color: colours.text, marginBottom: spacing[4], textAlign: 'center' },
  pickerItem: { paddingVertical: spacing[4] },
  pickerItemText: { fontSize: typography.sizes.md, color: colours.text },
  pickerCancel: { marginTop: spacing[4], paddingVertical: spacing[3], alignItems: 'center', backgroundColor: colours.surfaceElevated, borderRadius: 12 },
  pickerCancelText: { fontSize: typography.sizes.md, fontWeight: typography.weights.semibold, color: colours.textSecondary },
});
