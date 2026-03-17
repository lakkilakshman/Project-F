/**
 * IncomingParcelScreen
 *
 * Shown to the receiver when a push notification indicates the parcel
 * has reached AT_DROP_AGENT status. Allows the receiver to confirm delivery.
 *
 * Requirements: 12.1, 12.2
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
import { colours, typography, spacing, shadows } from '../../theme';

type IncomingParcelRouteParams = {
  IncomingParcel: { parcelId: string };
};

export function IncomingParcelScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<IncomingParcelRouteParams, 'IncomingParcel'>>();
  const { parcelId } = route.params;

  const [parcel, setParcel] = useState<Parcel | null | undefined>(undefined);

  useEffect(() => {
    ParcelService.getParcel(parcelId).then((data) => {
      setParcel(data);
    });
  }, [parcelId]);

  if (parcel === undefined) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colours.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Incoming Parcel</Text>
      </View>

      {parcel === null ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Parcel not found</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Category</Text>
            <Text style={styles.cardValue}>{parcel.category}</Text>
            <View style={styles.divider} />
            <Text style={styles.cardLabel}>Route</Text>
            <Text style={styles.cardValue}>{parcel.originCity} → {parcel.destinationCity}</Text>
            <View style={styles.divider} />
            <Text style={styles.cardLabel}>Offered Price</Text>
            <Text style={[styles.cardValue, styles.priceText]}>${parcel.offeredPrice.toFixed(2)}</Text>
            <View style={styles.divider} />
            <Text style={styles.cardLabel}>Status</Text>
            <Text style={styles.cardValue}>{parcel.status}</Text>
            {parcel.dropAgentId ? (
              <>
                <View style={styles.divider} />
                <Text style={styles.cardLabel}>Drop Agent</Text>
                <Text style={styles.cardValue}>{parcel.dropAgentId}</Text>
              </>
            ) : null}
          </View>

          <TouchableOpacity
            style={styles.confirmButton}
            onPress={() => navigation.navigate('DeliveryConfirmation', { parcelId: parcel.id })}
            accessibilityRole="button"
            accessibilityLabel="Confirm Delivery"
          >
            <Text style={styles.confirmButtonText}>Confirm Delivery</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colours.background },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[3],
    gap: spacing[3],
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colours.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colours.border,
  },
  backIcon: { color: colours.text, fontSize: typography.sizes.lg },
  headerTitle: { fontSize: typography.sizes.xl, fontWeight: typography.weights.bold, color: colours.text },
  scroll: { flex: 1 },
  content: { paddingBottom: spacing[8] },
  errorContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { color: colours.error, fontSize: typography.sizes.md },
  card: {
    backgroundColor: colours.surface,
    borderRadius: 16,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colours.border,
    marginHorizontal: spacing[4],
    marginTop: spacing[4],
    ...shadows.md,
  },
  cardLabel: {
    fontSize: typography.sizes.xs,
    color: colours.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: spacing[1],
  },
  cardValue: { fontSize: typography.sizes.md, fontWeight: typography.weights.medium, color: colours.text },
  priceText: { color: colours.primary, fontWeight: typography.weights.bold, fontSize: typography.sizes.lg },
  divider: { height: 1, backgroundColor: colours.border, marginVertical: spacing[3] },
  confirmButton: {
    marginHorizontal: spacing[4],
    marginTop: spacing[6],
    backgroundColor: colours.primary,
    borderRadius: 14,
    paddingVertical: spacing[4],
    alignItems: 'center',
    ...shadows.glow,
  },
  confirmButtonText: { fontSize: typography.sizes.md, fontWeight: typography.weights.bold, color: colours.text },
});
