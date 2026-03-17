/**
 * CreateParcelScreen
 *
 * 5-step guided parcel creation flow. Manages step state and form data.
 * Submit is disabled when not VERIFIED or required fields are missing.
 *
 * Requirements: 7.1–7.11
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
import { StepIndicator } from '../../components/StepIndicator';
import { ParcelService } from '../../services/ParcelService';
import { useAuthStore } from '../../stores/authStore';
import { VerificationStatus, ParcelStatus } from '../../types';
import { colours, spacing, typography } from '../../theme';

interface ParcelFormData {
  originCity: string;
  destinationCity: string;
  category: string;
  weightKg: string;
  size: string;
  pickupMethod: 'DIRECT' | 'VIA_PICKUP_AGENT' | '';
  deliveryMethod: 'DIRECT' | 'VIA_DROP_AGENT' | '';
  preferredDeliveryDate: string;
  offeredPrice: string;
}

const INITIAL_FORM: ParcelFormData = {
  originCity: '',
  destinationCity: '',
  category: '',
  weightKg: '',
  size: '',
  pickupMethod: '',
  deliveryMethod: '',
  preferredDeliveryDate: '',
  offeredPrice: '',
};

const CATEGORIES = ['Documents', 'Electronics', 'Clothing', 'Food', 'Other'];
const SIZES = ['Small', 'Medium', 'Large'];
const TOTAL_STEPS = 5;

function isStepValid(step: number, form: ParcelFormData, verificationStatus: VerificationStatus): boolean {
  switch (step) {
    case 1: return form.originCity.trim().length > 0 && form.destinationCity.trim().length > 0;
    case 2: return form.category.length > 0 && form.weightKg.trim().length > 0 && form.size.length > 0;
    case 3: return form.pickupMethod !== '';
    case 4: return form.deliveryMethod !== '';
    case 5:
      return (
        form.preferredDeliveryDate.trim().length > 0 &&
        form.offeredPrice.trim().length > 0 &&
        verificationStatus === VerificationStatus.VERIFIED
      );
    default: return false;
  }
}

export function CreateParcelScreen() {
  const navigation = useNavigation<any>();
  const { user, verificationStatus } = useAuthStore();

  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState<ParcelFormData>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateField = <K extends keyof ParcelFormData>(key: K, value: ParcelFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const canAdvance = isStepValid(currentStep, form, verificationStatus);
  const canSubmit =
    verificationStatus === VerificationStatus.VERIFIED &&
    [1, 2, 3, 4, 5].every((s) => isStepValid(s, form, verificationStatus));

  const handleNext = () => {
    if (currentStep < TOTAL_STEPS && canAdvance) setCurrentStep((s) => s + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
  };

  const handleSubmit = async () => {
    if (!canSubmit || !user) return;
    setLoading(true);
    setError(null);
    try {
      const parcel = await ParcelService.createParcel({
        senderId: user.id,
        originCity: form.originCity.trim(),
        destinationCity: form.destinationCity.trim(),
        category: form.category,
        weightKg: parseFloat(form.weightKg),
        size: form.size,
        pickupMethod: form.pickupMethod as 'DIRECT' | 'VIA_PICKUP_AGENT',
        deliveryMethod: form.deliveryMethod as 'DIRECT' | 'VIA_DROP_AGENT',
        preferredDeliveryDate: form.preferredDeliveryDate.trim(),
        offeredPrice: parseFloat(form.offeredPrice),
        status: ParcelStatus.CREATED,
        otp: '',
      });
      navigation.navigate('ParcelTracking', { parcelId: parcel.id });
    } catch (err: any) {
      setError(err?.message ?? 'Failed to create parcel. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Create Parcel</Text>
        <StepIndicator total={TOTAL_STEPS} current={currentStep} />
        <Text style={styles.stepLabel}>Step {currentStep} of {TOTAL_STEPS}</Text>
      </View>

      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} keyboardShouldPersistTaps="handled">
        {currentStep === 1 && <StepRoute form={form} updateField={updateField} />}
        {currentStep === 2 && <StepParcelDetails form={form} updateField={updateField} />}
        {currentStep === 3 && <StepPickupMethod form={form} updateField={updateField} />}
        {currentStep === 4 && <StepDeliveryMethod form={form} updateField={updateField} />}
        {currentStep === 5 && <StepDatePrice form={form} updateField={updateField} verificationStatus={verificationStatus} />}
        {error && <Text style={styles.errorText} testID="submit-error">{error}</Text>}
      </ScrollView>

      <View style={styles.footer}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack} testID="back-button">
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}
        {currentStep < TOTAL_STEPS ? (
          <TouchableOpacity
            style={[styles.nextButton, !canAdvance && styles.buttonDisabled]}
            onPress={handleNext}
            disabled={!canAdvance}
            testID="next-button"
          >
            <Text style={styles.nextButtonText}>Next</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.nextButton, !canSubmit && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={!canSubmit || loading}
            testID="submit-button"
          >
            {loading ? (
              <ActivityIndicator color={colours.text} size="small" />
            ) : (
              <Text style={styles.nextButtonText}>Submit</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

// ─── Step sub-components ──────────────────────────────────────────────────────

interface StepProps {
  form: ParcelFormData;
  updateField: <K extends keyof ParcelFormData>(key: K, value: ParcelFormData[K]) => void;
}

function StepRoute({ form, updateField }: StepProps) {
  return (
    <View>
      <Text style={styles.stepTitle}>Route</Text>
      <Text style={styles.label}>Origin City</Text>
      <TextInput style={styles.input} value={form.originCity} onChangeText={(v) => updateField('originCity', v)} placeholder="e.g. Lagos" placeholderTextColor={colours.textDisabled} testID="input-originCity" />
      <Text style={styles.label}>Destination City</Text>
      <TextInput style={styles.input} value={form.destinationCity} onChangeText={(v) => updateField('destinationCity', v)} placeholder="e.g. Abuja" placeholderTextColor={colours.textDisabled} testID="input-destinationCity" />
    </View>
  );
}

function StepParcelDetails({ form, updateField }: StepProps) {
  return (
    <View>
      <Text style={styles.stepTitle}>Parcel Details</Text>
      <Text style={styles.label}>Category</Text>
      <View style={styles.optionRow}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity key={cat} style={[styles.chip, form.category === cat && styles.chipSelected]} onPress={() => updateField('category', cat)} testID={`category-${cat}`}>
            <Text style={[styles.chipText, form.category === cat && styles.chipTextSelected]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.label}>Weight (kg)</Text>
      <TextInput style={styles.input} value={form.weightKg} onChangeText={(v) => updateField('weightKg', v)} placeholder="e.g. 2.5" placeholderTextColor={colours.textDisabled} keyboardType="decimal-pad" testID="input-weightKg" />
      <Text style={styles.label}>Size</Text>
      <View style={styles.optionRow}>
        {SIZES.map((sz) => (
          <TouchableOpacity key={sz} style={[styles.chip, form.size === sz && styles.chipSelected]} onPress={() => updateField('size', sz)} testID={`size-${sz}`}>
            <Text style={[styles.chipText, form.size === sz && styles.chipTextSelected]}>{sz}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.noticeBox} testID="restricted-items-notice">
        <Text style={styles.noticeTitle}>Restricted Items Notice</Text>
        <Text style={styles.noticeText}>Do not send prohibited items including weapons, illegal substances, flammable materials, or any items restricted by local law.</Text>
      </View>
    </View>
  );
}

function StepPickupMethod({ form, updateField }: StepProps) {
  return (
    <View>
      <Text style={styles.stepTitle}>Pickup Method</Text>
      <Text style={styles.stepDescription}>How should the parcel be collected from you?</Text>
      {(['DIRECT', 'VIA_PICKUP_AGENT'] as const).map((method) => (
        <TouchableOpacity key={method} style={[styles.radioOption, form.pickupMethod === method && styles.radioOptionSelected]} onPress={() => updateField('pickupMethod', method)} testID={`pickup-${method}`}>
          <View style={[styles.radioCircle, form.pickupMethod === method && styles.radioCircleSelected]} />
          <View style={styles.radioContent}>
            <Text style={styles.radioTitle}>{method === 'DIRECT' ? 'Direct' : 'Via Pickup Agent'}</Text>
            <Text style={styles.radioSubtitle}>{method === 'DIRECT' ? 'Traveller picks up directly from you' : 'Drop off at a local pickup agent'}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function StepDeliveryMethod({ form, updateField }: StepProps) {
  return (
    <View>
      <Text style={styles.stepTitle}>Delivery Method</Text>
      <Text style={styles.stepDescription}>How should the parcel be delivered to the recipient?</Text>
      {(['DIRECT', 'VIA_DROP_AGENT'] as const).map((method) => (
        <TouchableOpacity key={method} style={[styles.radioOption, form.deliveryMethod === method && styles.radioOptionSelected]} onPress={() => updateField('deliveryMethod', method)} testID={`delivery-${method}`}>
          <View style={[styles.radioCircle, form.deliveryMethod === method && styles.radioCircleSelected]} />
          <View style={styles.radioContent}>
            <Text style={styles.radioTitle}>{method === 'DIRECT' ? 'Direct' : 'Via Drop Agent'}</Text>
            <Text style={styles.radioSubtitle}>{method === 'DIRECT' ? 'Traveller delivers directly to recipient' : 'Parcel left at a local drop agent for collection'}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function StepDatePrice({ form, updateField, verificationStatus }: StepProps & { verificationStatus: VerificationStatus }) {
  const isVerified = verificationStatus === VerificationStatus.VERIFIED;
  return (
    <View>
      <Text style={styles.stepTitle}>Date & Price</Text>
      {!isVerified && (
        <View style={styles.warningBox} testID="verification-warning">
          <Text style={styles.warningText}>Your account must be verified before you can submit a parcel.</Text>
        </View>
      )}
      <Text style={styles.label}>Preferred Delivery Date</Text>
      <TextInput style={styles.input} value={form.preferredDeliveryDate} onChangeText={(v) => updateField('preferredDeliveryDate', v)} placeholder="YYYY-MM-DD" placeholderTextColor={colours.textDisabled} testID="input-preferredDeliveryDate" />
      <Text style={styles.label}>Offered Price</Text>
      <TextInput style={styles.input} value={form.offeredPrice} onChangeText={(v) => updateField('offeredPrice', v)} placeholder="e.g. 5000" placeholderTextColor={colours.textDisabled} keyboardType="decimal-pad" testID="input-offeredPrice" />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colours.background },
  header: { paddingTop: spacing[10], paddingHorizontal: spacing[4], paddingBottom: spacing[4], backgroundColor: colours.surface, borderBottomWidth: 1, borderBottomColor: colours.border },
  title: { color: colours.text, fontSize: typography.sizes['2xl'], fontWeight: typography.weights.bold, marginBottom: spacing[3] },
  stepLabel: { color: colours.textSecondary, fontSize: typography.sizes.sm, marginTop: spacing[2] },
  body: { flex: 1 },
  bodyContent: { padding: spacing[4], paddingBottom: spacing[8] },
  stepTitle: { color: colours.text, fontSize: typography.sizes.xl, fontWeight: typography.weights.semibold, marginBottom: spacing[4] },
  stepDescription: { color: colours.textSecondary, fontSize: typography.sizes.md, marginBottom: spacing[4] },
  label: { color: colours.textSecondary, fontSize: typography.sizes.sm, marginBottom: spacing[1], marginTop: spacing[3] },
  input: { backgroundColor: colours.surfaceElevated, color: colours.text, borderWidth: 1, borderColor: colours.border, borderRadius: 8, paddingHorizontal: spacing[3], paddingVertical: spacing[3], fontSize: typography.sizes.md },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], marginTop: spacing[1] },
  chip: { paddingHorizontal: spacing[3], paddingVertical: spacing[2], borderRadius: 20, borderWidth: 1, borderColor: colours.border, backgroundColor: colours.surfaceElevated },
  chipSelected: { borderColor: colours.primary, backgroundColor: colours.primary + '22' },
  chipText: { color: colours.textSecondary, fontSize: typography.sizes.sm },
  chipTextSelected: { color: colours.primary, fontWeight: typography.weights.medium },
  noticeBox: { marginTop: spacing[5], padding: spacing[4], backgroundColor: colours.warning + '18', borderRadius: 8, borderLeftWidth: 3, borderLeftColor: colours.warning },
  noticeTitle: { color: colours.warning, fontSize: typography.sizes.sm, fontWeight: typography.weights.semibold, marginBottom: spacing[1] },
  noticeText: { color: colours.textSecondary, fontSize: typography.sizes.sm },
  radioOption: { flexDirection: 'row', alignItems: 'center', padding: spacing[4], marginBottom: spacing[3], backgroundColor: colours.surfaceElevated, borderRadius: 10, borderWidth: 1, borderColor: colours.border },
  radioOptionSelected: { borderColor: colours.primary, backgroundColor: colours.primary + '12' },
  radioCircle: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colours.textDisabled, marginRight: spacing[3] },
  radioCircleSelected: { borderColor: colours.primary, backgroundColor: colours.primary },
  radioContent: { flex: 1 },
  radioTitle: { color: colours.text, fontSize: typography.sizes.md, fontWeight: typography.weights.medium },
  radioSubtitle: { color: colours.textSecondary, fontSize: typography.sizes.sm, marginTop: 2 },
  warningBox: { padding: spacing[3], backgroundColor: colours.error + '18', borderRadius: 8, borderLeftWidth: 3, borderLeftColor: colours.error, marginBottom: spacing[4] },
  warningText: { color: colours.error, fontSize: typography.sizes.sm },
  errorText: { color: colours.error, fontSize: typography.sizes.sm, marginTop: spacing[4], textAlign: 'center' },
  footer: { flexDirection: 'row', padding: spacing[4], gap: spacing[3], backgroundColor: colours.surface, borderTopWidth: 1, borderTopColor: colours.border },
  backButton: { flex: 1, paddingVertical: spacing[4], borderRadius: 10, borderWidth: 1, borderColor: colours.border, alignItems: 'center' },
  backButtonText: { color: colours.textSecondary, fontSize: typography.sizes.md, fontWeight: typography.weights.medium },
  nextButton: { flex: 2, paddingVertical: spacing[4], borderRadius: 10, backgroundColor: colours.primary, alignItems: 'center' },
  buttonDisabled: { opacity: 0.4 },
  nextButtonText: { color: colours.text, fontSize: typography.sizes.md, fontWeight: typography.weights.semibold },
});
