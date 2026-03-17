/**
 * AddTravelPlanScreen
 *
 * Single-page form for creating a new travel plan.
 * Requirements: 10.1–10.7
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TravelService } from '../../services/TravelService';
import { useAuthStore } from '../../stores/authStore';
import { TransportMode } from '../../types';
import { colours, spacing, typography, shadows } from '../../theme';

const TRANSPORT_MODES: { label: string; value: TransportMode }[] = [
  { label: 'Bus', value: TransportMode.BUS },
  { label: 'Train', value: TransportMode.TRAIN },
  { label: 'Flight', value: TransportMode.FLIGHT },
  { label: 'Car', value: TransportMode.CAR },
];

const CAPACITY_MIN = 1;
const CAPACITY_MAX = 100;
const CAPACITY_DEFAULT = 10;

function isValidFutureDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  if (isNaN(date.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date >= today;
}

export function AddTravelPlanScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();

  const [originCity, setOriginCity] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [transportMode, setTransportMode] = useState<TransportMode | null>(null);
  const [capacityKg, setCapacityKg] = useState(CAPACITY_DEFAULT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit =
    originCity.trim().length > 0 &&
    destinationCity.trim().length > 0 &&
    travelDate.trim().length > 0 &&
    transportMode !== null;

  const handleDecrement = () =>
    setCapacityKg((prev) => Math.max(CAPACITY_MIN, prev - 1));

  const handleIncrement = () =>
    setCapacityKg((prev) => Math.min(CAPACITY_MAX, prev + 1));

  const handleSubmit = async () => {
    if (!canSubmit || !user) return;

    if (!isValidFutureDate(travelDate.trim())) {
      setError('Travel date must be a valid future date in YYYY-MM-DD format.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await TravelService.createTravelPlan({
        travellerId: user.id,
        originCity: originCity.trim(),
        destinationCity: destinationCity.trim(),
        travelDate: travelDate.trim(),
        transportMode: transportMode!,
        capacityKg,
      });
      navigation.goBack();
    } catch (err: any) {
      setError(err?.message ?? 'Failed to create travel plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          testID="back-button"
        >
          <Text style={styles.backButtonText}>{'←'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Add Travel Plan</Text>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Origin City */}
        <Text style={styles.label}>Origin City</Text>
        <TextInput
          style={styles.input}
          value={originCity}
          onChangeText={setOriginCity}
          placeholder="e.g. Lagos"
          placeholderTextColor={colours.textDisabled}
          testID="input-originCity"
        />

        {/* Destination City */}
        <Text style={styles.label}>Destination City</Text>
        <TextInput
          style={styles.input}
          value={destinationCity}
          onChangeText={setDestinationCity}
          placeholder="e.g. Abuja"
          placeholderTextColor={colours.textDisabled}
          testID="input-destinationCity"
        />

        {/* Travel Date */}
        <Text style={styles.label}>Travel Date</Text>
        <TextInput
          style={styles.input}
          value={travelDate}
          onChangeText={setTravelDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colours.textDisabled}
          testID="input-travelDate"
        />

        {/* Transport Mode */}
        <Text style={styles.label}>Transport Mode</Text>
        <View style={styles.pillRow}>
          {TRANSPORT_MODES.map(({ label, value }) => (
            <TouchableOpacity
              key={value}
              style={[styles.pill, transportMode === value && styles.pillSelected]}
              onPress={() => setTransportMode(value)}
              testID={`transport-${value}`}
            >
              <Text
                style={[
                  styles.pillText,
                  transportMode === value && styles.pillTextSelected,
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Capacity */}
        <Text style={styles.label}>Capacity (kg)</Text>
        <View style={styles.capacityRow} testID="capacity-control">
          <TouchableOpacity
            style={styles.capacityButton}
            onPress={handleDecrement}
            testID="capacity-decrement"
          >
            <Text style={styles.capacityButtonText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.capacityValue} testID="capacity-value">
            {capacityKg}
          </Text>
          <TouchableOpacity
            style={styles.capacityButton}
            onPress={handleIncrement}
            testID="capacity-increment"
          >
            <Text style={styles.capacityButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Error */}
        {error && (
          <Text style={styles.errorText} testID="submit-error">
            {error}
          </Text>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitButton, (!canSubmit || loading) && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={!canSubmit || loading}
          testID="submit-button"
        >
          {loading ? (
            <ActivityIndicator color={colours.text} size="small" />
          ) : (
            <Text style={styles.submitButtonText}>Add Travel Plan</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colours.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing[10],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
    backgroundColor: colours.surface,
    borderBottomWidth: 1,
    borderBottomColor: colours.border,
    ...shadows.sm,
  },
  backButton: {
    marginRight: spacing[3],
    padding: spacing[1],
  },
  backButtonText: {
    color: colours.primary,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
  title: {
    color: colours.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    padding: spacing[4],
    paddingBottom: spacing[8],
  },
  label: {
    color: colours.textSecondary,
    fontSize: typography.sizes.sm,
    marginBottom: spacing[1],
    marginTop: spacing[4],
  },
  input: {
    backgroundColor: colours.surfaceElevated,
    color: colours.text,
    borderWidth: 1,
    borderColor: colours.border,
    borderRadius: 8,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    fontSize: typography.sizes.md,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
    marginTop: spacing[1],
  },
  pill: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colours.border,
    backgroundColor: colours.surfaceElevated,
  },
  pillSelected: {
    borderColor: colours.primary,
    backgroundColor: colours.primary + '22',
  },
  pillText: {
    color: colours.textSecondary,
    fontSize: typography.sizes.sm,
  },
  pillTextSelected: {
    color: colours.primary,
    fontWeight: typography.weights.medium,
  },
  capacityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing[1],
    gap: spacing[4],
  },
  capacityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colours.surfaceElevated,
    borderWidth: 1,
    borderColor: colours.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  capacityButtonText: {
    color: colours.text,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    lineHeight: 24,
  },
  capacityValue: {
    color: colours.text,
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.semibold,
    minWidth: 40,
    textAlign: 'center',
  },
  errorText: {
    color: colours.error,
    fontSize: typography.sizes.sm,
    marginTop: spacing[4],
    textAlign: 'center',
  },
  footer: {
    padding: spacing[4],
    backgroundColor: colours.surface,
    borderTopWidth: 1,
    borderTopColor: colours.border,
  },
  submitButton: {
    paddingVertical: spacing[4],
    borderRadius: 10,
    backgroundColor: colours.primary,
    alignItems: 'center',
    ...shadows.md,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  submitButtonText: {
    color: colours.text,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
});
