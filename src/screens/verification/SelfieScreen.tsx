/**
 * SelfieScreen
 *
 * Captures a selfie using the front-facing camera (expo-camera).
 * Falls back to image library if camera permission is denied.
 * Shows a preview after capture with "Retake" and "Continue" options.
 * "Continue" navigates to LegalName with all collected URIs.
 *
 * Requirements: 4.4, 4.8
 */
import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../navigation/AuthStack';
import { colours, typography, spacing, shadows } from '../../theme';

type SelfieNavProp = StackNavigationProp<AuthStackParamList, 'Selfie'>;
type SelfieRouteProp = RouteProp<AuthStackParamList, 'Selfie'>;

type ScreenState = 'camera' | 'preview' | 'error';

export function SelfieScreen() {
  const navigation = useNavigation<SelfieNavProp>();
  const route = useRoute<SelfieRouteProp>();
  const { frontUri, backUri } = route.params;

  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [screenState, setScreenState] = useState<ScreenState>('camera');
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // ─── Capture ────────────────────────────────────────────────────────────────

  const handleCapture = useCallback(async () => {
    if (!cameraRef.current || capturing) return;
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.85 });
      if (!photo?.uri) throw new Error('No photo returned from camera.');
      setSelfieUri(photo.uri);
      setScreenState('preview');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Capture failed. Please try again.';
      setErrorMessage(msg);
      setScreenState('error');
    } finally {
      setCapturing(false);
    }
  }, [capturing]);

  // ─── Library fallback ────────────────────────────────────────────────────────

  const handlePickFromLibrary = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Please enable photo library access in Settings.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      if (result.canceled || !result.assets?.length) return;
      setSelfieUri(result.assets[0].uri);
      setScreenState('preview');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not open library.';
      setErrorMessage(msg);
      setScreenState('error');
    }
  }, []);

  // ─── Navigation ──────────────────────────────────────────────────────────────

  const handleContinue = useCallback(() => {
    if (!selfieUri) return;
    navigation.navigate('LegalName', { frontUri, backUri, selfieUri });
  }, [navigation, frontUri, backUri, selfieUri]);

  const handleRetake = useCallback(() => {
    setSelfieUri(null);
    setErrorMessage('');
    setScreenState('camera');
  }, []);

  // ─── Permission loading ──────────────────────────────────────────────────────

  if (!permission) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centred}>
          <ActivityIndicator color={colours.primary} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  // ─── Permission denied ───────────────────────────────────────────────────────

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centred}>
          <Text style={styles.heading}>Camera Access Needed</Text>
          <Text style={styles.subtitle}>
            We need camera access to take your selfie. You can also choose a photo from your library.
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={requestPermission}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Grant camera permission"
          >
            <Text style={styles.primaryButtonText}>Allow Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handlePickFromLibrary}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Choose from library instead"
          >
            <Text style={styles.secondaryButtonText}>Choose from Library</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Error state ─────────────────────────────────────────────────────────────

  if (screenState === 'error') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centred}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.heading}>Capture Failed</Text>
          <Text style={styles.errorDetail} accessibilityRole="alert">
            {errorMessage}
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleRetake}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Retry selfie capture"
          >
            <Text style={styles.primaryButtonText}>Try Again</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handlePickFromLibrary}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Choose from library instead"
          >
            <Text style={styles.secondaryButtonText}>Choose from Library</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Preview state ───────────────────────────────────────────────────────────

  if (screenState === 'preview' && selfieUri) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.previewContainer}>
          <Text style={styles.heading}>Looking good!</Text>
          <Text style={styles.subtitle}>Make sure your face is clearly visible.</Text>

          <View style={styles.selfiePreviewWrapper}>
            <Image
              source={{ uri: selfieUri }}
              style={styles.selfiePreview}
              resizeMode="cover"
              accessibilityLabel="Captured selfie preview"
            />
          </View>

          <View style={styles.previewActions}>
            <TouchableOpacity
              style={styles.retakeButton}
              onPress={handleRetake}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Retake selfie"
            >
              <Text style={styles.retakeButtonText}>Retake</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinue}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Continue to legal name"
            >
              <Text style={styles.continueButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Camera state ────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.cameraContainer}>
        <Text style={styles.heading}>Take a Selfie</Text>
        <Text style={styles.subtitle}>
          Position your face in the circle and tap the button.
        </Text>

        <View style={styles.cameraWrapper}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing={'front' as CameraType}
          />
          <View style={styles.cameraOverlay} pointerEvents="none">
            <View style={styles.ovalCutout} />
          </View>
        </View>

        <View style={styles.captureRow}>
          <TouchableOpacity
            style={styles.libraryButton}
            onPress={handlePickFromLibrary}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Choose from library"
          >
            <Text style={styles.libraryButtonText}>Library</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.captureButton, capturing && styles.captureButtonDisabled]}
            onPress={handleCapture}
            disabled={capturing}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Capture selfie"
          >
            {capturing ? (
              <ActivityIndicator color={colours.background} size="small" />
            ) : (
              <View style={styles.captureInner} />
            )}
          </TouchableOpacity>

          {/* Spacer to balance the row */}
          <View style={styles.libraryButton} />
        </View>
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const CAPTURE_SIZE = 72;
const OVAL_SIZE = 240;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colours.background,
  },
  centred: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[6],
  },
  cameraContainer: {
    flex: 1,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[8],
    paddingBottom: spacing[6],
  },
  heading: {
    color: colours.text,
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    marginBottom: spacing[2],
    textAlign: 'center',
  },
  subtitle: {
    color: colours.textSecondary,
    fontSize: typography.sizes.md,
    lineHeight: typography.sizes.md * 1.5,
    marginBottom: spacing[6],
    textAlign: 'center',
  },
  // Camera
  cameraWrapper: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: colours.surface,
    ...shadows.md,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(13,13,13,0.45)',
  },
  ovalCutout: {
    width: OVAL_SIZE,
    height: OVAL_SIZE * 1.2,
    borderRadius: OVAL_SIZE / 2,
    borderWidth: 3,
    borderColor: colours.primary,
    backgroundColor: 'transparent',
  },
  // Capture row
  captureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing[6],
  },
  captureButton: {
    width: CAPTURE_SIZE,
    height: CAPTURE_SIZE,
    borderRadius: CAPTURE_SIZE / 2,
    backgroundColor: colours.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.glow,
  },
  captureButtonDisabled: {
    backgroundColor: colours.textDisabled,
  },
  captureInner: {
    width: CAPTURE_SIZE - 16,
    height: CAPTURE_SIZE - 16,
    borderRadius: (CAPTURE_SIZE - 16) / 2,
    backgroundColor: colours.text,
  },
  libraryButton: {
    width: 64,
    alignItems: 'center',
  },
  libraryButtonText: {
    color: colours.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  // Preview
  previewContainer: {
    flex: 1,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[8],
    paddingBottom: spacing[6],
    alignItems: 'center',
  },
  selfiePreviewWrapper: {
    width: OVAL_SIZE,
    height: OVAL_SIZE * 1.2,
    borderRadius: OVAL_SIZE / 2,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colours.primary,
    marginBottom: spacing[8],
    ...shadows.glow,
  },
  selfiePreview: {
    width: '100%',
    height: '100%',
  },
  previewActions: {
    flexDirection: 'row',
    gap: spacing[4],
    width: '100%',
  },
  retakeButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: spacing[4],
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colours.border,
    backgroundColor: colours.surface,
  },
  retakeButtonText: {
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  continueButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: spacing[4],
    alignItems: 'center',
    backgroundColor: colours.primary,
    ...shadows.md,
  },
  continueButtonText: {
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  // Permission / Error
  errorIcon: {
    fontSize: 48,
    marginBottom: spacing[4],
  },
  errorDetail: {
    color: colours.error,
    fontSize: typography.sizes.md,
    textAlign: 'center',
    marginBottom: spacing[6],
    lineHeight: typography.sizes.md * 1.5,
  },
  primaryButton: {
    backgroundColor: colours.primary,
    borderRadius: 12,
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[8],
    alignItems: 'center',
    marginBottom: spacing[3],
    width: '100%',
    ...shadows.md,
  },
  primaryButtonText: {
    color: colours.text,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  secondaryButton: {
    borderRadius: 12,
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[8],
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colours.border,
    width: '100%',
  },
  secondaryButtonText: {
    color: colours.textSecondary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.medium,
  },
});
