/**
 * Unit tests for CreateParcelScreen
 * Requirements: 7.8, 7.9, 7.11
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { VerificationStatus } from '../../../types';

jest.mock('../../../stores/authStore', () => ({ useAuthStore: jest.fn() }));
jest.mock('../../../services/ParcelService', () => ({ ParcelService: { createParcel: jest.fn() } }));
jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ navigate: jest.fn() }) }));
jest.mock('../../../components/StepIndicator', () => ({ StepIndicator: () => null }));

import { useAuthStore } from '../../../stores/authStore';
import { ParcelService } from '../../../services/ParcelService';
import { CreateParcelScreen } from '../CreateParcelScreen';

const mockUseAuthStore = useAuthStore as jest.MockedFunction<typeof useAuthStore>;
const mockCreateParcel = ParcelService.createParcel as jest.MockedFunction<typeof ParcelService.createParcel>;

function setupAuth(verificationStatus: VerificationStatus) {
  (mockUseAuthStore as any).mockReturnValue({ user: { id: 'user-1' }, verificationStatus });
}

async function fillAllStepsAndReachStep5(getByTestId: ReturnType<typeof render>['getByTestId']) {
  fireEvent.changeText(getByTestId('input-originCity'), 'Lagos');
  fireEvent.changeText(getByTestId('input-destinationCity'), 'Abuja');
  fireEvent.press(getByTestId('next-button'));
  fireEvent.press(getByTestId('category-Documents'));
  fireEvent.changeText(getByTestId('input-weightKg'), '2.5');
  fireEvent.press(getByTestId('size-Small'));
  fireEvent.press(getByTestId('next-button'));
  fireEvent.press(getByTestId('pickup-DIRECT'));
  fireEvent.press(getByTestId('next-button'));
  fireEvent.press(getByTestId('delivery-DIRECT'));
  fireEvent.press(getByTestId('next-button'));
  fireEvent.changeText(getByTestId('input-preferredDeliveryDate'), '2025-12-01');
  fireEvent.changeText(getByTestId('input-offeredPrice'), '5000');
}

describe('CreateParcelScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setupAuth(VerificationStatus.VERIFIED);
  });

  it('Submit button is disabled when verificationStatus is NOT_VERIFIED', async () => {
    setupAuth(VerificationStatus.NOT_VERIFIED);
    const { getByTestId } = render(<CreateParcelScreen />);
    await fillAllStepsAndReachStep5(getByTestId);
    const btn = getByTestId('submit-button');
    expect(btn.props.disabled ?? btn.props.accessibilityState?.disabled).toBe(true);
  });

  it('Submit button is disabled when verificationStatus is PENDING', async () => {
    setupAuth(VerificationStatus.PENDING);
    const { getByTestId } = render(<CreateParcelScreen />);
    await fillAllStepsAndReachStep5(getByTestId);
    const btn = getByTestId('submit-button');
    expect(btn.props.disabled ?? btn.props.accessibilityState?.disabled).toBe(true);
  });

  it('Submit button is enabled when all fields filled and VERIFIED', async () => {
    setupAuth(VerificationStatus.VERIFIED);
    const { getByTestId } = render(<CreateParcelScreen />);
    await fillAllStepsAndReachStep5(getByTestId);
    const btn = getByTestId('submit-button');
    const isDisabled = btn.props.disabled ?? btn.props.accessibilityState?.disabled ?? false;
    expect(isDisabled).toBe(false);
  });

  it('Shows error message when ParcelService.createParcel rejects', async () => {
    mockCreateParcel.mockRejectedValueOnce(new Error('Network error'));
    const { getByTestId } = render(<CreateParcelScreen />);
    await fillAllStepsAndReachStep5(getByTestId);
    fireEvent.press(getByTestId('submit-button'));
    await waitFor(() => expect(getByTestId('submit-error')).toBeTruthy());
  });

  it('Retains form data after submission failure', async () => {
    mockCreateParcel.mockRejectedValueOnce(new Error('Network error'));
    const { getByTestId } = render(<CreateParcelScreen />);
    await fillAllStepsAndReachStep5(getByTestId);
    fireEvent.press(getByTestId('submit-button'));
    await waitFor(() => expect(getByTestId('submit-error')).toBeTruthy());
    expect(getByTestId('input-preferredDeliveryDate').props.value).toBe('2025-12-01');
    expect(getByTestId('input-offeredPrice').props.value).toBe('5000');
  });

  it('Next button advances to step 2', () => {
    const { getByTestId, getByText } = render(<CreateParcelScreen />);
    fireEvent.changeText(getByTestId('input-originCity'), 'Lagos');
    fireEvent.changeText(getByTestId('input-destinationCity'), 'Abuja');
    fireEvent.press(getByTestId('next-button'));
    expect(getByText('Parcel Details')).toBeTruthy();
  });

  it('Back button returns to previous step', () => {
    const { getByTestId, getByText } = render(<CreateParcelScreen />);
    fireEvent.changeText(getByTestId('input-originCity'), 'Lagos');
    fireEvent.changeText(getByTestId('input-destinationCity'), 'Abuja');
    fireEvent.press(getByTestId('next-button'));
    expect(getByText('Parcel Details')).toBeTruthy();
    fireEvent.press(getByTestId('back-button'));
    expect(getByText('Route')).toBeTruthy();
  });
});
