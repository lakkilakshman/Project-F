/**
 * PhoneAuthScreen
 *
 * Country code selector + phone number input.
 * Validates E.164 format before submitting.
 * Shows loading indicator while OTP is being sent.
 * Navigates to OTP screen on success.
 *
 * Requirements: 2.1, 2.8, 2.9
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  FlatList,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../navigation/AuthStack';
import { AuthService } from '../../services/AuthService';
import { colours, typography, spacing } from '../../theme';

type PhoneAuthScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'PhoneAuth'>;

interface Props {
  navigation: PhoneAuthScreenNavigationProp;
}

interface CountryCode {
  code: string;
  dial: string;
  flag: string;
}

const COUNTRY_CODES: CountryCode[] = [
  { code: 'US', dial: '+1',   flag: '🇺🇸' },
  { code: 'GB', dial: '+44',  flag: '🇬🇧' },
  { code: 'AU', dial: '+61',  flag: '🇦🇺' },
  { code: 'IN', dial: '+91',  flag: '🇮🇳' },
  { code: 'NG', dial: '+234', flag: '🇳🇬' },
  { code: 'KE', dial: '+254', flag: '🇰🇪' },
  { code: 'ZA', dial: '+27',  flag: '🇿🇦' },
];

const E164_REGEX = /^\+[1-9]\d{6,14}$/;

export function PhoneAuthScreen({ navigation }: Props) {
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(COUNTRY_CODES[0]);
  const [localNumber, setLocalNumber] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fullPhone = `${selectedCountry.dial}${localNumber}`;

  function validate(): boolean {
    if (!E164_REGEX.test(fullPhone)) {
      setError('Enter a valid phone number (e.g. 7911123456).');
      return false;
    }
    setError(null);
    return true;
  }

  async function handleSubmit() {
    if (!validate()) return;

    setLoading(true);
    try {
      await AuthService.sendOTP(fullPhone);
      navigation.navigate('OTP', { phoneNumber: fullPhone });
    } catch (err: any) {
      setError(err?.message ?? 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleSelectCountry(country: CountryCode) {
    setSelectedCountry(country);
    setPickerVisible(false);
    setError(null);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Enter your phone number</Text>
          <Text style={styles.subtitle}>
            We'll send a one-time code to verify your number.
          </Text>

          {/* Phone input row */}
          <View style={[styles.inputRow, error ? styles.inputRowError : null]}>
            {/* Country code selector */}
            <TouchableOpacity
              style={styles.countryButton}
              onPress={() => setPickerVisible(true)}
              accessibilityLabel="Select country code"
              accessibilityRole="button"
            >
              <Text style={styles.flag}>{selectedCountry.flag}</Text>
              <Text style={styles.dialCode}>{selectedCountry.dial}</Text>
              <Text style={styles.chevron}>▾</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Phone number input */}
            <TextInput
              style={styles.phoneInput}
              value={localNumber}
              onChangeText={(text) => {
                setLocalNumber(text.replace(/[^0-9]/g, ''));
                if (error) setError(null);
              }}
              keyboardType="number-pad"
              placeholder="Phone number"
              placeholderTextColor={colours.textDisabled}
              maxLength={15}
              accessibilityLabel="Phone number"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
          </View>

          {/* Field-level error */}
          {error ? (
            <Text style={styles.errorText} accessibilityRole="alert">
              {error}
            </Text>
          ) : null}

          {/* Submit button */}
          <TouchableOpacity
            style={[styles.submitButton, (loading || !localNumber) && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading || !localNumber}
            accessibilityLabel="Send OTP"
            accessibilityRole="button"
          >
            {loading ? (
              <ActivityIndicator color={colours.text} size="small" />
            ) : (
              <Text style={styles.submitText}>Send Code</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Country code picker modal */}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}
        accessibilityViewIsModal
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setPickerVisible(false)}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select Country</Text>
            <FlatList
              data={COUNTRY_CODES}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.countryRow,
                    item.code === selectedCountry.code && styles.countryRowSelected,
                  ]}
                  onPress={() => handleSelectCountry(item)}
                  accessibilityLabel={`${item.code} ${item.dial}`}
                  accessibilityRole="button"
                >
                  <Text style={styles.flag}>{item.flag}</Text>
                  <Text style={styles.countryCode}>{item.code}</Text>
                  <Text style={styles.countryDial}>{item.dial}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colours.background,
  },
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[12],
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
    marginBottom: spacing[8],
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colours.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colours.border,
    height: 56,
    overflow: 'hidden',
  },
  inputRowError: {
    borderColor: colours.error,
  },
  countryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[3],
    gap: spacing[1],
  },
  flag: {
    fontSize: 20,
  },
  dialCode: {
    color: colours.text,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  chevron: {
    color: colours.textSecondary,
    fontSize: 12,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: colours.border,
  },
  phoneInput: {
    flex: 1,
    color: colours.text,
    fontSize: typography.sizes.md,
    paddingHorizontal: spacing[3],
    height: '100%',
  },
  errorText: {
    color: colours.error,
    fontSize: typography.sizes.sm,
    marginTop: spacing[2],
  },
  submitButton: {
    backgroundColor: colours.primary,
    borderRadius: 12,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing[6],
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitText: {
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: colours.overlay,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colours.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: spacing[4],
    paddingBottom: spacing[8],
    maxHeight: '60%',
  },
  modalTitle: {
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    textAlign: 'center',
    marginBottom: spacing[4],
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[6],
    gap: spacing[3],
  },
  countryRowSelected: {
    backgroundColor: colours.surfaceElevated,
  },
  countryCode: {
    color: colours.text,
    fontSize: typography.sizes.md,
    flex: 1,
  },
  countryDial: {
    color: colours.textSecondary,
    fontSize: typography.sizes.md,
  },
});
