/**
 * ParcelTrackingScreen
 *
 * Real-time parcel tracking for senders and receivers.
 * Shows parcel summary, status timeline, OTP (authorised users only),
 * assigned traveller/agent info, and a chat button.
 *
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Parcel } from '../../types';
import { ParcelService } from '../../services/ParcelService';
import { useAuthStore } from '../../stores/authStore';
import { StatusTimeline } from '../../components/StatusTimeline';
import { useParcelListener } from '../../hooks/useParcelListener';
import { colours, typography, spacing, shadows } from '../../theme';

type ParcelTrackingRouteParams = {
  ParcelTracking: { parcelId: string };
};

export function ParcelTrackingScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<ParcelTrackingRouteParams, 'ParcelTracking'>>();
  const { parcelId } = route.params;

  const user = useAuthStore((s) => s.user);
  const [parcel, setParcel] = useState<Parcel | null>(null);

  // Req 15.1, 15.2 — sync parcelStore.activeParcel via real-time hook
  useParcelListener(parcelId);

  // Req 8.7 — subscribe to real-time updates, unsubscribe on unmount
  useEffect(() => {
    const unsubscribe = ParcelService.subscribeToParcel(parcelId, (updated) => {
      setParcel(updated);
    });
    return unsubscribe;
  }, [parcelId]);

  // Req 8.5 — OTP visible only to authorised sender or receiver
  const isAuthorised =
    !!user &&
    !!parcel &&
    (user.id === parcel.senderId || user.id === parcel.receiverId);

  if (!parcel) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colours.primary} />
          <Text style={styles.loadingText}>Loading parcel…</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Go back">
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Track Parcel</Text>
        </View>

        {/* Req 8.1 — Parcel summary card */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Category</Text>
          <Text style={styles.cardValue}>{parcel.category}</Text>
          <View style={styles.divider} />
          <Text style={styles.cardLabel}>Route</Text>
          <Text style={styles.cardValue}>{parcel.originCity} → {parcel.destinationCity}</Text>
          <View style={styles.divider} />
          <Text style={styles.cardLabel}>Offered Price</Text>
          <Text style={[styles.cardValue, styles.priceText]}>${parcel.offeredPrice.toFixed(2)}</Text>
        </View>

        {/* Req 8.3 & 8.4 — Status timeline */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Status</Text>
          <View style={styles.card}>
            <StatusTimeline currentStatus={parcel.status} />
          </View>
        </View>

        {/* Req 8.5 — OTP box, authorised users only */}
        {isAuthorised && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Handover OTP</Text>
            <View style={styles.otpBox} testID="otp-box">
              <Text style={styles.otpLabel}>Share this code with the traveller</Text>
              <Text style={styles.otpCode}>{parcel.otp}</Text>
            </View>
          </View>
        )}

        {/* Req 8.2 — Assigned parties */}
        {(parcel.travellerId || parcel.pickupAgentId || parcel.dropAgentId) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Assigned Parties</Text>
            <View style={styles.card}>
              {parcel.travellerId && (
                <View style={styles.assigneeRow}>
                  <Text style={styles.assigneeIcon}>🧳</Text>
                  <View style={styles.assigneeInfo}>
                    <Text style={styles.assigneeRole}>Traveller</Text>
                    <Text style={styles.assigneeId}>{parcel.travellerId}</Text>
                  </View>
                </View>
              )}
              {parcel.pickupAgentId && (
                <View style={styles.assigneeRow}>
                  <Text style={styles.assigneeIcon}>📦</Text>
                  <View style={styles.assigneeInfo}>
                    <Text style={styles.assigneeRole}>Pickup Agent</Text>
                    <Text style={styles.assigneeId}>{parcel.pickupAgentId}</Text>
                  </View>
                </View>
              )}
              {parcel.dropAgentId && (
                <View style={styles.assigneeRow}>
                  <Text style={styles.assigneeIcon}>🏠</Text>
                  <View style={styles.assigneeInfo}>
                    <Text style={styles.assigneeRole}>Drop Agent</Text>
                    <Text style={styles.assigneeId}>{parcel.dropAgentId}</Text>
                  </View>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Req 8.6 — Chat button */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.chatButton} onPress={() => navigation.navigate('Chat', { parcelId: parcel.id })} accessibilityRole="button" accessibilityLabel="Open chat">
            <Text style={styles.chatButtonIcon}>💬</Text>
            <Text style={styles.chatButtonText}>Chat</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colours.background },
  scroll: { flex: 1 },
  content: { paddingBottom: spacing[8] },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing[3] },
  loadingText: { color: colours.textSecondary, fontSize: typography.sizes.md },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing[4], paddingTop: spacing[4], paddingBottom: spacing[3], gap: spacing[3] },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colours.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colours.border },
  backIcon: { color: colours.text, fontSize: typography.sizes.lg },
  headerTitle: { fontSize: typography.sizes.xl, fontWeight: typography.weights.bold, color: colours.text },
  section: { paddingHorizontal: spacing[4], marginTop: spacing[4] },
  sectionTitle: { fontSize: typography.sizes.sm, fontWeight: typography.weights.semibold, color: colours.textSecondary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: spacing[2] },
  card: { backgroundColor: colours.surface, borderRadius: 16, padding: spacing[4], borderWidth: 1, borderColor: colours.border, marginHorizontal: spacing[4], ...shadows.md },
  cardLabel: { fontSize: typography.sizes.xs, color: colours.textSecondary, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: spacing[1] },
  cardValue: { fontSize: typography.sizes.md, fontWeight: typography.weights.medium, color: colours.text },
  priceText: { color: colours.primary, fontWeight: typography.weights.bold, fontSize: typography.sizes.lg },
  divider: { height: 1, backgroundColor: colours.border, marginVertical: spacing[3] },
  otpBox: { backgroundColor: colours.surfaceElevated, borderRadius: 16, padding: spacing[5], alignItems: 'center', borderWidth: 1, borderColor: colours.primary, ...shadows.glow },
  otpLabel: { fontSize: typography.sizes.sm, color: colours.textSecondary, marginBottom: spacing[3] },
  otpCode: { fontSize: typography.sizes['3xl'], fontWeight: typography.weights.bold, color: colours.primary, letterSpacing: 8 },
  assigneeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], paddingVertical: spacing[2] },
  assigneeIcon: { fontSize: 24 },
  assigneeInfo: { flex: 1 },
  assigneeRole: { fontSize: typography.sizes.xs, color: colours.textSecondary, textTransform: 'uppercase', letterSpacing: 0.6 },
  assigneeId: { fontSize: typography.sizes.sm, color: colours.text, fontWeight: typography.weights.medium, marginTop: 2 },
  chatButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: colours.primary, borderRadius: 14, paddingVertical: spacing[4], gap: spacing[2], ...shadows.glow },
  chatButtonIcon: { fontSize: 20 },
  chatButtonText: { fontSize: typography.sizes.md, fontWeight: typography.weights.bold, color: colours.text },
});
