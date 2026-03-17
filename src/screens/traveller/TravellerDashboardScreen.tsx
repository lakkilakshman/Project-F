/**
 * TravellerDashboardScreen
 *
 * Main dashboard for the Traveller role. Shows verification badge,
 * role switcher, and four action cards in a 2×2 grid.
 *
 * Requirements: 9.1, 9.2, 9.3
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../stores/authStore';
import { VerificationBadge } from '../../components/VerificationBadge';
import { RoleSwitcher } from '../../components/RoleSwitcher';
import { SkeletonCard } from '../../components/SkeletonCard';
import { EmptyState } from '../../components/EmptyState';
import { colours, typography, spacing, shadows } from '../../theme';

interface ActionCard {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  screen: string;
}

const ACTION_CARDS: ActionCard[] = [
  {
    id: 'addTravel',
    icon: '✈️',
    title: 'Add Travel Plan',
    subtitle: 'Post your upcoming trip',
    screen: 'AddTravelPlan',
  },
  {
    id: 'availableParcels',
    icon: '📦',
    title: 'Available Parcels',
    subtitle: 'Browse parcels to carry',
    screen: 'AvailableParcels',
  },
  {
    id: 'activeDeliveries',
    icon: '🚚',
    title: 'Active Deliveries',
    subtitle: 'Parcels you are carrying',
    screen: 'ActiveDeliveries',
  },
  {
    id: 'earnings',
    icon: '💰',
    title: 'Earnings',
    subtitle: 'View your earnings',
    screen: 'Earnings',
  },
];

export function TravellerDashboardScreen() {
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  const verificationStatus = useAuthStore((s) => s.verificationStatus);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  // Placeholder — real active deliveries would come from a store/service
  const activeDeliveries: unknown[] = [];
  const hasActiveDeliveries = activeDeliveries.length > 0;

  const greeting = user?.legalName
    ? `Hey, ${user.legalName.split(' ')[0]}`
    : 'Hey there';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>{greeting}</Text>
            <VerificationBadge status={verificationStatus} />
          </View>
        </View>

        {/* Role Switcher */}
        <View style={styles.roleSwitcherWrapper}>
          <RoleSwitcher />
        </View>

        {/* Cards */}
        <View style={styles.grid}>
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <View key={i} style={styles.cardWrapper}>
                  <SkeletonCard height={120} />
                </View>
              ))
            : ACTION_CARDS.map((card) => (
                <TouchableOpacity
                  key={card.id}
                  style={styles.card}
                  onPress={() => navigation.navigate(card.screen)}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={card.title}
                >
                  <View style={styles.cardIconRow}>
                    <Text style={styles.cardIcon}>{card.icon}</Text>
                  </View>
                  <Text style={styles.cardTitle}>{card.title}</Text>
                  <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
                </TouchableOpacity>
              ))}
        </View>

        {/* Empty state for active deliveries */}
        {!loading && !hasActiveDeliveries && (
          <EmptyState
            icon="🚚"
            title="No Active Deliveries"
            message="Accept a parcel to get started"
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colours.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: spacing[8],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[3],
  },
  headerLeft: {
    gap: spacing[2],
  },
  greeting: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colours.text,
  },
  bellButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colours.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colours.border,
  },
  bellIcon: {
    fontSize: 20,
  },
  roleSwitcherWrapper: {
    marginBottom: spacing[4],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing[4],
    gap: spacing[3],
  },
  cardWrapper: {
    width: '47%',
  },
  card: {
    width: '47%',
    backgroundColor: colours.surface,
    borderRadius: 16,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colours.border,
    gap: spacing[1],
    ...shadows.md,
  },
  cardIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  cardIcon: {
    fontSize: 32,
  },
  cardTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colours.text,
  },
  cardSubtitle: {
    fontSize: typography.sizes.sm,
    color: colours.textSecondary,
  },
});
