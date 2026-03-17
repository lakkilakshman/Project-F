/**
 * SenderDashboardScreen
 *
 * Main dashboard for Sender/Receiver role. Shows verification badge,
 * role switcher, and four action cards. Create Parcel is locked when
 * the user is not VERIFIED.
 *
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7
 */
import React from 'react';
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
import { useParcelStore } from '../../stores/parcelStore';
import { VerificationStatus, ParcelStatus } from '../../types';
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
  requiresVerification: boolean;
}

const ACTION_CARDS: ActionCard[] = [
  {
    id: 'create',
    icon: '📦',
    title: 'Create Parcel',
    subtitle: 'Send a new package',
    screen: 'CreateParcel',
    requiresVerification: true,
  },
  {
    id: 'my',
    icon: '🗂️',
    title: 'My Parcels',
    subtitle: 'Track your sent parcels',
    screen: 'MyParcels',
    requiresVerification: false,
  },
  {
    id: 'incoming',
    icon: '📬',
    title: 'Incoming Parcels',
    subtitle: 'Parcels coming your way',
    screen: 'IncomingParcels',
    requiresVerification: false,
  },
  {
    id: 'history',
    icon: '🕓',
    title: 'Parcel History',
    subtitle: 'View completed deliveries',
    screen: 'ParcelHistory',
    requiresVerification: false,
  },
];

export function SenderDashboardScreen() {
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  const verificationStatus = useAuthStore((s) => s.verificationStatus);
  const parcels = useParcelStore((s) => s.parcels);
  const loading = useParcelStore((s) => s.loading);

  const isVerified = verificationStatus === VerificationStatus.VERIFIED;

  const myParcels = parcels.filter((p) => p.senderId === user?.id);
  const incomingParcels = parcels.filter(
    (p) => p.receiverId === user?.id && p.status !== ParcelStatus.DELIVERED,
  );

  const cardHasContent = (cardId: string): boolean => {
    if (cardId === 'my') return myParcels.length > 0;
    if (cardId === 'incoming') return incomingParcels.length > 0;
    return true;
  };

  const handleCardPress = (card: ActionCard) => {
    if (card.requiresVerification && !isVerified) return;
    navigation.navigate(card.screen);
  };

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
            : ACTION_CARDS.map((card) => {
                const locked = card.requiresVerification && !isVerified;
                const isEmpty = !cardHasContent(card.id);

                return (
                  <TouchableOpacity
                    key={card.id}
                    style={[styles.card, locked && styles.cardLocked]}
                    onPress={() => handleCardPress(card)}
                    activeOpacity={locked ? 1 : 0.75}
                    accessibilityRole="button"
                    accessibilityLabel={card.title}
                    accessibilityState={{ disabled: locked }}
                  >
                    <View style={styles.cardIconRow}>
                      <Text style={styles.cardIcon}>{card.icon}</Text>
                      {locked && <Text style={styles.lockIcon}>🔒</Text>}
                    </View>
                    <Text style={[styles.cardTitle, locked && styles.textDisabled]}>
                      {card.title}
                    </Text>
                    <Text style={[styles.cardSubtitle, locked && styles.textDisabled]}>
                      {locked ? 'Verification required' : card.subtitle}
                    </Text>
                    {!locked && isEmpty && card.id !== 'create' && (
                      <Text style={styles.emptyHint}>No items yet</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
        </View>

        {/* Global empty state */}
        {!loading && myParcels.length === 0 && incomingParcels.length === 0 && (
          <EmptyState
            icon="📭"
            title="No parcels yet"
            message="Create your first parcel or wait for incoming deliveries."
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
  cardLocked: {
    opacity: 0.5,
    borderColor: colours.textDisabled,
  },
  cardIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[2],
  },
  cardIcon: {
    fontSize: 32,
  },
  lockIcon: {
    fontSize: 18,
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
  textDisabled: {
    color: colours.textDisabled,
  },
  emptyHint: {
    fontSize: typography.sizes.xs,
    color: colours.textDisabled,
    marginTop: spacing[1],
  },
});
