/**
 * Unit tests for DeliveryConfirmationScreen
 * Requirements: 12.5, 12.6
 */

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
  useRoute: () => ({ params: { parcelId: 'parcel-1' } }),
}));

jest.mock('../../../services/ParcelService', () => ({
  ParcelService: {
    getParcel: jest.fn(),
    updateStatus: jest.fn(),
  },
}));

import { ParcelService } from '../../../services/ParcelService';
import { DeliveryConfirmationScreen } from '../DeliveryConfirmationScreen';
import { ParcelStatus } from '../../../types';

const mockGetParcel = ParcelService.getParcel as jest.MockedFunction<typeof ParcelService.getParcel>;
const mockUpdateStatus = ParcelService.updateStatus as jest.MockedFunction<typeof ParcelService.updateStatus>;

const parcelFixture = {
  id: 'parcel-1',
  senderId: 'sender-1',
  originCity: 'Lagos',
  destinationCity: 'Abuja',
  category: 'Documents',
  weightKg: 1,
  size: 'SMALL',
  pickupMethod: 'DIRECT' as const,
  deliveryMethod: 'DIRECT' as const,
  preferredDeliveryDate: '2024-02-01',
  offeredPrice: 2000,
  status: ParcelStatus.AT_DROP_AGENT,
  otp: '5678',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

async function renderScreen() {
  const utils = render(<DeliveryConfirmationScreen />);
  await waitFor(() => utils.getByTestId('confirm-button'), { timeout: 10000 });
  return utils;
}

describe('DeliveryConfirmationScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetParcel.mockResolvedValue(parcelFixture);
    mockUpdateStatus.mockResolvedValue(undefined);
  });

  describe('Confirm button disabled state (Requirement 12.5)', () => {
    it('is disabled when OTP is empty', async () => {
      const { getByTestId } = await renderScreen();
      const button = getByTestId('confirm-button');
      expect(button.props.accessibilityState?.disabled).toBe(true);
    }, 15000);
  });

  describe('OTP error display (Requirement 12.6)', () => {
    it('shows otp-error when updateStatus throws an error containing "OTP"', async () => {
      mockUpdateStatus.mockRejectedValue(new Error('Invalid OTP provided'));

      const { getByTestId, getAllByLabelText } = await renderScreen();

      const digitInputs = getAllByLabelText(/OTP digit/);
      fireEvent.changeText(digitInputs[0], '9');
      fireEvent.changeText(digitInputs[1], '9');
      fireEvent.changeText(digitInputs[2], '9');
      fireEvent.changeText(digitInputs[3], '9');

      await act(async () => {
        fireEvent.press(getByTestId('confirm-button'));
      });

      await waitFor(() => {
        expect(getByTestId('otp-error')).toBeTruthy();
      });
    });
  });

  describe('Successful submission (Requirement 12.5, 12.6)', () => {
    it('calls ParcelService.updateStatus with DELIVERED when OTP is filled and button is pressed', async () => {
      const { getByTestId, getAllByLabelText } = await renderScreen();

      const digitInputs = getAllByLabelText(/OTP digit/);
      fireEvent.changeText(digitInputs[0], '5');
      fireEvent.changeText(digitInputs[1], '6');
      fireEvent.changeText(digitInputs[2], '7');
      fireEvent.changeText(digitInputs[3], '8');

      await act(async () => {
        fireEvent.press(getByTestId('confirm-button'));
      });

      await waitFor(() => {
        expect(mockUpdateStatus).toHaveBeenCalledWith(
          'parcel-1',
          ParcelStatus.DELIVERED,
          expect.anything(),
        );
      });
    });

    it('navigates to DeliverySuccess on successful submit', async () => {
      const { getByTestId, getAllByLabelText } = await renderScreen();

      const digitInputs = getAllByLabelText(/OTP digit/);
      fireEvent.changeText(digitInputs[0], '5');
      fireEvent.changeText(digitInputs[1], '6');
      fireEvent.changeText(digitInputs[2], '7');
      fireEvent.changeText(digitInputs[3], '8');

      await act(async () => {
        fireEvent.press(getByTestId('confirm-button'));
      });

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('DeliverySuccess', expect.objectContaining({ parcelId: 'parcel-1' }));
      });
    });
  });
});
