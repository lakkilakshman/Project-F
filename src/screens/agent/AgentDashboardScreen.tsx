/**
 * AgentDashboardScreen
 *
 * Main dashboard for the Agent role. Shows verification badge,
 * online/offline toggle, and four action cards in a 2×2 grid.
 *
 * Requirements: 11.1, 11.2, 11.3, 11.4, 11.5
 */
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Switch,
  Animated,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../stores/authStore';
import { useAgentStore } from '../../stores/agentStore';
import { AgentService } from '../../services/AgentService';
import { VerificationBadge } from '../../components/VerificationBadge';
import { useAgentTaskListener } from '../../hooks/useAgentTaskListener';
import { colours, typography, spacing, shadows } from '../../theme';

interface ActionCard {
  id: string;
  icon: string;
  title: string;
  screen: string;
  badge?: number;
}

export function AgentDashboardScreen() {
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  const verificationStatus = useAuthStore((s) => s.verificationStatus);
  const tasks = useAgentStore((s) => s.tasks);
  const isOnline = useAgentStore((s) => s.isOnline);
  const setTasks = useAgentStore((s) => s.setTasks);
  const setOnline = useAgentStore((s) => s.setOnline);

  // Pulse animation for online indicator
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isOnline) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.2,
            duration: 700,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true,
          }),
        ]),
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isOnline, pulseAnim]);

  // Subscribe to tasks only when online
  useEffect(() => {
    if (!isOnline || !user?.id) return;

    const unsubscribe = AgentService.subscribeToTasks(user.id, (updatedTasks) => {
      setTasks(updatedTasks);
    });

    return () => unsubscribe();
  }, [isOnline, user?.id, setTasks]);

  const handleToggle = async (value: boolean) => {
    if (!user?.id) return;
    await AgentService.setOnlineStatus(user.id, value);
    setOnline(value);
  };

  const greeting = user?.legalName
    ? `Hey, ${user.legalName.split(' ')[0]}`
    : 'Hey there';

  // Req 15.3 — wire real-time task listener hook
  useAgentTaskListener(user?.id ?? '');

  const ACTION_CARDS: ActionCard[] = [
    {
      id: 'assignedTasks',
      icon: '📋',
      title: 'Assigned Tasks',
      screen: 'AssignedTasks',
      badge: tasks.length,
    },
    {
      id: 'pendingHandovers',
      icon: '🤝',
      title: 'Pending Handovers',
      screen: 'PendingHandovers',
    },
    {
      id: 'completedTasks',
      icon: '✅',
      title: 'Completed Tasks',
      screen: 'CompletedTasks',
    },
    {
      id: 'earnings',
      icon: '💰',
      title: 'Earnings',
      screen: 'Earnings',
    },
  ];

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

        {/* Online / Offline Toggle */}
        <View style={styles.toggleRow} testID="online-toggle">
          <View style={styles.toggleLeft}>
            {isOnline && (
              <Animated.View
                testID="online-indicator"
                style={[styles.onlineDot, { opacity: pulseAnim }]}
              />
            )}
            <Text style={styles.toggleLabel}>
              {isOnline ? 'Online' : 'Offline'}
            </Text>
          </View>
          <Switch
            value={isOnline}
            onValueChange={handleToggle}
            trackColor={{ false: colours.border, true: colours.primary }}
            thumbColor={colours.text}
            accessibilityLabel="Toggle online status"
          />
        </View>

        {/* Action Cards Grid */}
        <View style={styles.grid}>
          {ACTION_CARDS.map((card) => (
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
                {card.badge !== undefined && card.badge > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{card.badge}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.cardTitle}>{card.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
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
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: spacing[4],
    marginBottom: spacing[4],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    backgroundColor: colours.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colours.border,
    ...shadows.sm,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colours.primary,
  },
  toggleLabel: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colours.text,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing[4],
    gap: spacing[3],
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
    gap: spacing[2],
  },
  cardIcon: {
    fontSize: 32,
  },
  badge: {
    backgroundColor: colours.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[1],
  },
  badgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colours.text,
  },
  cardTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colours.text,
  },
});
