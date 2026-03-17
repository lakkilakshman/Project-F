/**
 * IDUploadScreen
 *
 * Allows the user to upload front and back images of a government-issued ID.
 * Each upload area shows a placeholder until an image is selected, then
 * displays a thumbnail preview. Per-image error states allow retry without
 * losing the other image. "Continue" is enabled only when both images are
 * selected and navigates to the Selfie screen with the URIs as params.
 *
 * Requirements: 4.2, 4.3, 4.8
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../navigation/AuthStack';
import { colours, typography, spacing, shadows } from '../../theme';

type IDUploadNavProp = StackNavigationProp<AuthStackParamList, 'IDUpload'>;

type UploadState = {
  uri: string | null;
  error: string | null;
  loading: boolean;
};

const INITIAL_STATE: UploadState = { uri: null, error: null, loading: false };

async function pickImage(): Promise<string> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Permission to access photos was denied. Please enable it in Settings.');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    quality: 0.85,
  });

  if (result.canceled || !result.assets?.length) {
    throw new Error('CANCELLED');
  }

  return result.assets[0].uri;
}

export function IDUploadScreen() {
  const navigation = useNavigation<IDUploadNavProp>();
  const [front, setFront] = useState<UploadState>(INITIAL_STATE);
  const [back, setBack] = useState<UploadState>(INITIAL_STATE);

  async function handlePick(side: 'front' | 'back') {
    const setter = side === 'front' ? setFront : setBack;

    setter(prev => ({ ...prev, loading: true, error: null }));

    try {
      const uri = await pickImage();
      setter({ uri, error: null, loading: false });
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'CANCELLED') {
        setter(prev => ({ ...prev, loading: false }));
        return;
      }
      const message =
        err instanceof Error ? err.message : 'Upload failed. Tap to retry.';
      setter(prev => ({ ...prev, loading: false, error: message }));
    }
  }

  const canContinue = !!front.uri && !!back.uri;

  function handleContinue() {
    if (!front.uri || !back.uri) return;
    navigation.navigate('Selfie', { frontUri: front.uri, backUri: back.uri });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Upload Your ID</Text>
        <Text style={styles.subtitle}>
          Take clear photos of both sides of a government-issued ID.
        </Text>

        <UploadArea
          label="Front of ID"
          state={front}
          onPress={() => handlePick('front')}
        />

        <UploadArea
          label="Back of ID"
          state={back}
          onPress={() => handlePick('back')}
        />

        <TouchableOpacity
          style={[styles.continueButton, !canContinue && styles.continueButtonDisabled]}
          onPress={handleContinue}
          disabled={!canContinue}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Continue to selfie"
          accessibilityState={{ disabled: !canContinue }}
        >
          <Text style={[styles.continueText, !canContinue && styles.continueTextDisabled]}>
            Continue
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Upload Area Component ────────────────────────────────────────────────────

interface UploadAreaProps {
  label: string;
  state: UploadState;
  onPress: () => void;
}

function UploadArea({ label, state, onPress }: UploadAreaProps) {
  const { uri, error, loading } = state;

  return (
    <View style={styles.uploadSection}>
      <Text style={styles.uploadLabel}>{label}</Text>

      <TouchableOpacity
        style={[
          styles.uploadBox,
          uri ? styles.uploadBoxFilled : null,
          error ? styles.uploadBoxError : null,
        ]}
        onPress={onPress}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={uri ? `Re-select ${label}` : `Select ${label}`}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={colours.primary} size="large" />
        ) : uri ? (
          <>
            <Image source={{ uri }} style={styles.thumbnail} resizeMode="cover" />
            <View style={styles.retapOverlay}>
              <Text style={styles.retapText}>Tap to change</Text>
            </View>
          </>
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderIcon}>📷</Text>
            <Text style={styles.placeholderText}>
              {error ? 'Tap to retry' : 'Tap to upload'}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {error && (
        <Text style={styles.errorText} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colours.background,
  },
  scrollContent: {
    paddingHorizontal: spacing[6],
    paddingTop: spacing[12],
    paddingBottom: spacing[8],
  },
  heading: {
    color: colours.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing[2],
  },
  subtitle: {
    color: colours.textSecondary,
    fontSize: typography.sizes.md,
    lineHeight: typography.sizes.md * 1.5,
    marginBottom: spacing[8],
  },
  uploadSection: {
    marginBottom: spacing[6],
  },
  uploadLabel: {
    color: colours.text,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing[2],
  },
  uploadBox: {
    height: 180,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colours.border,
    borderStyle: 'dashed',
    backgroundColor: colours.surface,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  uploadBoxFilled: {
    borderStyle: 'solid',
    borderColor: colours.primary,
  },
  uploadBoxError: {
    borderStyle: 'solid',
    borderColor: colours.error,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  retapOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingVertical: spacing[2],
    alignItems: 'center',
  },
  retapText: {
    color: colours.text,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  placeholder: {
    alignItems: 'center',
    gap: spacing[2],
  },
  placeholderIcon: {
    fontSize: 36,
  },
  placeholderText: {
    color: colours.textSecondary,
    fontSize: typography.sizes.sm,
  },
  errorText: {
    color: colours.error,
    fontSize: typography.sizes.sm,
    marginTop: spacing[2],
  },
  continueButton: {
    backgroundColor: colours.primary,
    borderRadius: 12,
    paddingVertical: spacing[4],
    alignItems: 'center',
    marginTop: spacing[4],
    ...shadows.md,
  },
  continueButtonDisabled: {
    backgroundColor: colours.surfaceElevated,
    ...shadows.sm,
  },
  continueText: {
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  continueTextDisabled: {
    color: colours.textDisabled,
  },
});
