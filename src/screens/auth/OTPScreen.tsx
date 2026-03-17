/**
 * OTPScreen
 *
 * Four-digit OTP entry screen. Auto-submits when all four digits are entered.
 * Shows inline error on wrong OTP, expiry message + resend control after 5 minutes,
 * and a loading indicator during verification.
 *
 * Requirements: 2.3, 2.4, 2.5, 2.6, 2.7, 2.8
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { AuthStackParamList } from '../../navigation/AuthStack';
import { OTPInput } from '../../components/OTPInput';
import { AuthService } from '../../services/AuthService';
import { useAuthStore } from '../../stores/authStore';
import { colours, typography, spacing } from '../../theme';

type OTPScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'OTP'>;
type OTPScreenRouteProp = RouteProp<AuthStackParamList, 'OTP'>;

interface Props {
  navigation: OTPScreenNavigationProp;
  route: OTPScreenRouteProp;
}

const OTP_TTL = 300; // 5 minutes in seconds

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function OTPScreen({ navigation, route }: Props) {
  const { phoneNumber } = route.params;

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(OTP_TTL);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const setSession = useAuthStore((s) => s.setSession);
  const setUser = useAuthStore((s) => s.setUser);

  const isExpired = timeLeft === 0;

  // ── Countdown timer ──────────────────────────────────────────────────────
  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimeLeft(OTP_TTL);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startTimer]);

  // ── Auto-submit when 4 digits entered ────────────────────────────────────
  useEffect(() => {
    const trimmed = code.replace(/\s/g, '');
    if (trimmed.length === 4 && !loading && !isExpired) {
      handleVerify(trimmed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  // ── Verify OTP ───────────────────────────────────────────────────────────
  async function handleVerify(otp: string) {
    setLoading(true);
    setError(null);
    try {
      const user = await AuthService.verifyOTP(phoneNumber, otp);
      setSession('session-token');
      setUser(user);
      // If user already has roles, go straight to app (RootNavigator switches automatically)
      // Otherwise show role selection for new users
      if (user.roles && user.roles.length > 0) {
        const { setActiveRole } = useAuthStore.getState();
        setActiveRole(user.roles[0]);
        // RootNavigator will switch to AppStack automatically
      } else {
        navigation.navigate('RoleSelection');
      }
    } catch (err: any) {
      const msg: string = err?.message ?? '';
      if (
        msg.toLowerCase().includes('invalid') ||
        msg.toLowerCase().includes('incorrect') ||
        msg.toLowerCase().includes('wrong') ||
        msg.toLowerCase().includes('mismatch')
      ) {
        setError('Incorrect code. Please try again.');
      } else {
        setError(msg || 'Verification failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  // ── Resend OTP ───────────────────────────────────────────────────────────
  async function handleResend() {
    setResendLoading(true);
    setError(null);
    setCode('');
    try {
      await AuthService.sendOTP(phoneNumber);
      startTimer();
    } catch (err: any) {
      setError(err?.message ?? 'Failed to resend code. Please try again.');
    } finally {
      setResendLoading(false);
    }
  }

  const inputDisabled = loading || resendLoading;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          {/* Header */}
          <Text style={styles.title}>Enter verification code</Text>
          <Text style={styles.subtitle}>
            We sent a 4-digit code to{' '}
            <Text style={styles.phone}>{phoneNumber}</Text>
          </Text>

          {/* OTP input */}
          <View style={styles.inputWrapper} pointerEvents={inputDisabled ? 'none' : 'auto'}>
            <OTPInput
              value={code}
              onChange={(val) => {
                setCode(val);
                if (error) setError(null);
              }}
              error={!!error}
            />
          </View>

          {/* Inline error */}
          {error ? (
            <Text style={styles.errorText} accessibilityRole="alert">
              {error}
            </Text>
          ) : null}

          {/* Loading indicator */}
          {loading ? (
            <ActivityIndicator
              color={colours.primary}
              size="small"
              style={styles.spinner}
              accessibilityLabel="Verifying code"
            />
          ) : null}

          {/* Timer / expiry */}
          {!isExpired ? (
            <Text style={styles.timerText}>
              Code expires in{' '}
              <Text style={styles.timerValue}>{formatTime(timeLeft)}</Text>
            </Text>
          ) : (
            <View style={styles.expiryRow}>
              <Text style={styles.expiryText}>Code expired.</Text>
              <TouchableOpacity
                onPress={handleResend}
                disabled={resendLoading}
                accessibilityLabel="Resend OTP"
                accessibilityRole="button"
                style={styles.resendButton}
              >
                {resendLoading ? (
                  <ActivityIndicator color={colours.primary} size="small" />
                ) : (
                  <Text style={styles.resendText}>Resend OTP</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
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
    alignItems: 'center',
  },
  title: {
    color: colours.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing[2],
    textAlign: 'center',
  },
  subtitle: {
    color: colours.textSecondary,
    fontSize: typography.sizes.md,
    marginBottom: spacing[8],
    textAlign: 'center',
  },
  phone: {
    color: colours.text,
    fontWeight: typography.weights.semibold,
  },
  inputWrapper: {
    marginBottom: spacing[4],
  },
  errorText: {
    color: colours.error,
    fontSize: typography.sizes.sm,
    marginTop: spacing[2],
    textAlign: 'center',
  },
  spinner: {
    marginTop: spacing[4],
  },
  timerText: {
    color: colours.textSecondary,
    fontSize: typography.sizes.sm,
    marginTop: spacing[4],
  },
  timerValue: {
    color: colours.text,
    fontWeight: typography.weights.medium,
  },
  expiryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing[4],
    gap: spacing[2],
  },
  expiryText: {
    color: colours.textSecondary,
    fontSize: typography.sizes.sm,
  },
  resendButton: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
  },
  resendText: {
    color: colours.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
});
